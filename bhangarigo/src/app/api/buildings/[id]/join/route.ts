import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized } from "@/app/api/_helpers";

/**
 * POST /api/buildings/[id]/join
 * Join a building group using joinCode.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();

    const { id } = await params;
    const body = await req.json();
    const { joinCode, flatNumber } = body;

    const building = await prisma.buildingGroup.findUnique({
      where: { id },
    });

    if (!building) {
      return NextResponse.json({ error: "Building group not found" }, { status: 404 });
    }

    if (building.joinCode.toLowerCase() !== (joinCode || "").toLowerCase().trim()) {
      return NextResponse.json({ error: "Invalid join code for this building" }, { status: 400 });
    }

    const member = await prisma.buildingMember.upsert({
      where: {
        buildingGroupId_userId: {
          buildingGroupId: building.id,
          userId: user.id,
        },
      },
      update: { flatNumber: flatNumber || null },
      create: {
        buildingGroupId: building.id,
        userId: user.id,
        flatNumber: flatNumber || null,
        isCoordinator: false,
      },
    });

    return NextResponse.json({ success: true, building, member });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
