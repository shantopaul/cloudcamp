import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized } from "@/app/api/_helpers";

/**
 * GET /api/buildings - List building groups
 * POST /api/buildings - Create a building group
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();

    const buildings = await prisma.buildingGroup.findMany({
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
        },
        _count: { select: { pickupRequests: true } },
      },
    });

    const sanitized = buildings.map((b) => {
      const isMember = b.members.some((m) => m.userId === user.id);
      return {
        ...b,
        joinCode: isMember || user.role === "ADMIN" ? b.joinCode : null,
      };
    });

    return NextResponse.json(sanitized);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();

    const body = await req.json();
    const { nameEn, nameBn, address, flatsCount, monthlyPickupDay, lat, lng } = body;

    if (!nameEn || !nameBn) {
      return NextResponse.json({ error: "nameEn and nameBn are required" }, { status: 400 });
    }

    // Generate unique 6-character join code e.g. BG-DH-82
    const randomNum = Math.floor(10 + Math.random() * 90);
    const joinCode = `BG-${nameEn.slice(0, 2).toUpperCase()}-${randomNum}`;

    const building = await prisma.buildingGroup.create({
      data: {
        nameEn,
        nameBn,
        joinCode,
        flatsCount: Number(flatsCount) || 12,
        monthlyPickupDay: Number(monthlyPickupDay) || 1,
        address: address || "",
        lat: lat ? Number(lat) : 23.75,
        lng: lng ? Number(lng) : 90.38,
        members: {
          create: {
            userId: user.id,
            isCoordinator: true,
          },
        },
      },
      include: { members: true },
    });

    return NextResponse.json(building, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
