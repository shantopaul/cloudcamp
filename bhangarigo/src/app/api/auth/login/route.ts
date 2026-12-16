import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { badRequest } from "../../_helpers";
import { Role } from "@prisma/client";
import {
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  signSessionToken,
} from "@/lib/session";

/**
 * POST /api/auth/login
 * Supports:
 * 1) Phone + OTP ("1234" demo OTP) -> finds existing user or registers a new HOUSEHOLD user.
 * 2) Demo quick sign-in ({ demoRole: "HOUSEHOLD" | "COLLECTOR" | "ADMIN" }) -> signs in as seeded demo account.
 * Issues a signed httpOnly session cookie (bhangari_session).
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phone, name, otp, demoRole } = body as {
      phone?: string;
      name?: string;
      otp?: string;
      demoRole?: "HOUSEHOLD" | "COLLECTOR" | "ADMIN";
    };

    let user = null;

    if (demoRole && ["HOUSEHOLD", "COLLECTOR", "ADMIN"].includes(demoRole)) {
      user = await prisma.user.findFirst({
        where: { role: demoRole as Role },
        orderBy: { createdAt: "asc" },
      });
      if (!user) {
        return badRequest(`Demo account for ${demoRole} not found.`);
      }
    } else {
      const cleanPhone = (phone || "").trim();
      if (!cleanPhone || cleanPhone.length < 6) {
        return badRequest("Valid phone number is required");
      }
      if (!otp || otp.trim() !== "1234") {
        return badRequest("Invalid OTP. Use demo OTP 1234.");
      }

      user = await prisma.user.findUnique({ where: { phone: cleanPhone } });

      if (!user) {
        // Public registration always creates a HOUSEHOLD account (never ADMIN or COLLECTOR)
        user = await prisma.user.create({
          data: {
            phone: cleanPhone,
            name: (name || "").trim() || `User-${cleanPhone.slice(-4)}`,
            role: Role.HOUSEHOLD,
          },
        });
      }
    }

    const token = signSessionToken(
      user.id,
      user.role as "HOUSEHOLD" | "COLLECTOR" | "ADMIN"
    );

    const res = NextResponse.json({
      authenticated: true,
      message: "Signed in successfully",
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        role: user.role,
        lang: user.lang,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return res;
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Sign-in failed" },
      { status: 500 }
    );
  }
}
