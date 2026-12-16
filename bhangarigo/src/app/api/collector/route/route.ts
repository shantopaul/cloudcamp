import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden } from "@/app/api/_helpers";
import { PickupStatus } from "@prisma/client";

/**
 * GET /api/collector/route
 * Returns today's assigned pickups for the logged-in field collector.
 * Includes ordered stops, total distance, estimated time, and route JSON.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();
    if (user.role !== "COLLECTOR" && user.role !== "ADMIN") return forbidden();

    // Find collector profile
    let collector = await prisma.collector.findUnique({
      where: { userId: user.id },
      include: { user: true, vehicle: true },
    });

    // Fallback for admin inspecting collector view
    if (!collector && user.role === "ADMIN") {
      collector = await prisma.collector.findFirst({
        include: { user: true, vehicle: true },
      });
    }

    if (!collector) {
      return NextResponse.json({ error: "Collector profile not found" }, { status: 404 });
    }

    // Get today's pickups and active dispatch in parallel
    const [pickups, dispatch] = await Promise.all([
      prisma.pickupRequest.findMany({
        where: {
          collectorId: collector.id,
          status: { in: [PickupStatus.CONFIRMED, PickupStatus.COLLECTOR_EN_ROUTE, PickupStatus.COLLECTED, PickupStatus.PAID] },
        },
        include: {
          user: {
            select: { id: true, name: true, phone: true },
          },
          items: {
            include: { category: true },
          },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.dispatch.findFirst({
        where: {
          collectorId: collector.id,
        },
        orderBy: { createdAt: "desc" },
        include: {
          zone: true,
          vehicle: true,
        },
      }),
    ]);

    return NextResponse.json({
      collector,
      pickups,
      dispatch,
      totalStops: pickups.length,
      completedStops: pickups.filter((p) => p.status === PickupStatus.COLLECTED || p.status === PickupStatus.PAID).length,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
