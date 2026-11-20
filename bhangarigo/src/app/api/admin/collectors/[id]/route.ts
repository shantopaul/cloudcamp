import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden } from "@/app/api/_helpers";

/**
 * PATCH /api/admin/collectors/[id]
 * (ADMIN ONLY) Update collector status (active/suspended), verification, or vehicle assignment.
 */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();
    if (user.role !== "ADMIN") return forbidden();

    const { id } = await params;
    const body = await req.json();
    const { active, verified, vehicleId, uniformColor, uniformCode, uniformIssued } = body;

    const updated = await prisma.collector.update({
      where: { id },
      data: {
        ...(typeof active === "boolean" ? { active } : {}),
        ...(typeof verified === "boolean" ? { verified } : {}),
        ...(vehicleId !== undefined ? { vehicleId } : {}),
        ...(typeof uniformColor === "string" && ["emerald", "teal", "amber"].includes(uniformColor)
          ? { uniformColor }
          : {}),
        ...(typeof uniformCode === "string" && uniformCode.trim()
          ? { uniformCode: uniformCode.trim() }
          : {}),
        ...(typeof uniformIssued === "boolean" ? { uniformIssued } : {}),
      },
      include: { user: true, vehicle: true },
    });

    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
