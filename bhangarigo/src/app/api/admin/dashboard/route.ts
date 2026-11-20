import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden } from "@/app/api/_helpers";
import { PickupStatus } from "@prisma/client";

/**
 * GET /api/admin/dashboard
 * Aggregates live demand across zones, slots, vehicle assignments, and active collectors.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();
    if (user.role !== "ADMIN") return forbidden();

    // Counts by status
    const [
      totalRequested,
      totalWaitingNeighbors,
      totalConfirmed,
      totalCollected,
      totalPaid,
    ] = await Promise.all([
      prisma.pickupRequest.count({ where: { status: PickupStatus.REQUESTED } }),
      prisma.pickupRequest.count({ where: { status: PickupStatus.WAITING_NEIGHBORS } }),
      prisma.pickupRequest.count({ where: { status: PickupStatus.CONFIRMED } }),
      prisma.pickupRequest.count({ where: { status: PickupStatus.COLLECTED } }),
      prisma.pickupRequest.count({ where: { status: PickupStatus.PAID } }),
    ]);

    // Active collectors
    const collectors = await prisma.collector.findMany({
      where: { active: true },
      include: {
        user: true,
        vehicle: true,
        assignments: {
          where: {
            status: { in: [PickupStatus.CONFIRMED, PickupStatus.COLLECTOR_EN_ROUTE] },
          },
        },
      },
    });

    // Recent dispatches
    const dispatches = await prisma.dispatch.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        zone: true,
        vehicle: true,
        collector: { include: { user: true } },
      },
    });

    // Zones with pending booking breakdown
    const zones = await prisma.zone.findMany({
      include: {
        _count: {
          select: { addresses: true },
        },
      },
    });

    // Today's impact snapshot
    const impact = await prisma.impactSummary.findFirst({
      orderBy: { date: "desc" },
    });

    return NextResponse.json({
      metrics: {
        totalRequested,
        totalWaitingNeighbors,
        totalConfirmed,
        totalCollected,
        totalPaid,
        activeCollectorsCount: collectors.length,
      },
      collectors,
      dispatches,
      zones,
      impact,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
