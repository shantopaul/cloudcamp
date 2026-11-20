import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { ok, badRequest } from "../../_helpers";

/**
 * POST /api/auth/login
 * Body: { phone, name?, role?, otp }
 * Demo OTP is always "1234".
 */
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { phone, name, role, otp } = body;

  if (!phone) return badRequest("phone is required");
  if (!otp || otp !== "1234") return badRequest("Invalid OTP. Demo OTP is 1234.");

  // Find or create user
  let user = await prisma.user.findUnique({ where: { phone } });

  if (!user) {
    user = await prisma.user.create({
      data: {
        phone,
        name: name || `User-${phone.slice(-4)}`,
        role: role === "ADMIN" ? "ADMIN" : role === "COLLECTOR" ? "COLLECTOR" : "HOUSEHOLD",
      },
    });
  }

  // Return user; the client should store the id and pass it as x-user-id header
  return ok({
    message: "Login successful (demo)",
    user: {
      id: user.id,
      phone: user.phone,
      name: user.name,
      role: user.role,
      lang: user.lang,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
    },
    // In a real app this would be a JWT / session cookie
    token: `demo-token-${user.id}`,
  });
}
