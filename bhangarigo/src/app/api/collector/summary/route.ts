import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden } from "@/app/api/_helpers";
import { PickupStatus } from "@prisma/client";

/**
 * GET /api/collector/summary
 * End-of-day summary: total kg collected by category, stops completed, earnings placeholder.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();
    if (user.role !== "COLLECTOR" && user.role !== "ADMIN") return forbidden();

    let collector = await prisma.collector.findUnique({ where: { userId: user.id } });
    if (!collector && user.role === "ADMIN") {
      collector = await prisma.collector.findFirst();
    }

    if (!collector) {
      return NextResponse.json({ error: "Collector profile not found" }, { status: 404 });
    }

    // Get all collected items for this collector
    const collectedPickups = await prisma.pickupRequest.findMany({
      where: {
        collectorId: collector.id,
        status: { in: [PickupStatus.COLLECTED, PickupStatus.PAID] },
      },
      include: {
        items: { include: { category: true } },
      },
    });

    let totalKg = 0;
    let totalPaidOut = 0;
    const categoryTotals: Record<string, { nameEn: string; nameBn: string; kg: number; amount: number; icon: string }> = {};

    for (const p of collectedPickups) {
      totalPaidOut += p.finalAmount || 0;
      for (const item of p.items) {
        const kg = item.finalKg || item.estimatedKg || 0;
        totalKg += kg;
        const slug = item.category.slug;
        if (!categoryTotals[slug]) {
          categoryTotals[slug] = {
            nameEn: item.category.nameEn,
            nameBn: item.category.nameBn,
            kg: 0,
            amount: 0,
            icon: item.category.icon,
          };
        }
        categoryTotals[slug].kg += kg;
        categoryTotals[slug].amount += item.finalAmount || 0;
      }
    }

    // Estimated commission placeholder (e.g. 5% of turnover or fixed per stop)
    const commissionTaka = Math.round(totalPaidOut * 0.08 * 10) / 10;

    return NextResponse.json({
      collector,
      totalStops: collectedPickups.length,
      totalKg: Math.round(totalKg * 10) / 10,
      totalPaidOut: Math.round(totalPaidOut * 10) / 10,
      commissionTaka,
      categoryTotals: Object.values(categoryTotals),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
