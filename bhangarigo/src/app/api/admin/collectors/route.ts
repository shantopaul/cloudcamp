import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden } from "@/app/api/_helpers";
import { Role } from "@prisma/client";

/**
 * GET /api/admin/collectors
 * (ADMIN ONLY) List all field collectors with status, rating, and vehicle.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();
    if (user.role !== "ADMIN") return forbidden();

    const collectors = await prisma.collector.findMany({
      include: {
        user: true,
        vehicle: true,
        assignments: {
          select: { id: true, status: true },
        },
      },
    });

    return NextResponse.json(collectors);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/**
 * POST /api/admin/collectors
 * (ADMIN ONLY) Onboard a new field collector.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();
    if (user.role !== "ADMIN") return forbidden();

    const body = await req.json();
    const { name, phone, companyIdNumber, uniformCode, uniformColor, photoUrl, vehicleId } = body;

    if (!name || !phone || !companyIdNumber) {
      return NextResponse.json({ error: "name, phone, and companyIdNumber are required" }, { status: 400 });
    }

    const resolvedUniformCode =
      (uniformCode && uniformCode.trim()) ||
      (companyIdNumber.includes("-COL-")
        ? companyIdNumber.replace("-COL-", "-UNI-")
        : `BG-UNI-${companyIdNumber.slice(-3).toUpperCase()}`);
    const resolvedUniformColor = ["emerald", "teal", "amber"].includes(uniformColor)
      ? uniformColor
      : "emerald";

    // Create or find collector user
    let colUser = await prisma.user.findUnique({ where: { phone } });
    if (!colUser) {
      colUser = await prisma.user.create({
        data: {
          phone,
          name,
          role: Role.COLLECTOR,
          lang: "bn",
          avatarUrl: photoUrl || null,
        },
      });
    }

    const collector = await prisma.collector.create({
      data: {
        userId: colUser.id,
        companyIdNumber,
        uniformCode: resolvedUniformCode,
        uniformColor: resolvedUniformColor,
        uniformIssued: true,
        photoUrl: photoUrl || null,
        verified: true,
        active: true,
        vehicleId: vehicleId || null,
      },
      include: { user: true, vehicle: true },
    });

    return NextResponse.json(collector, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
