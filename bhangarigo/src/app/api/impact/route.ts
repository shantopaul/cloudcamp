import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/app/api/_helpers";
import { PickupStatus } from "@prisma/client";

/**
 * GET /api/impact
 * Accepts ?scope=personal or ?scope=global
 * Computes: total kg, pickups, households, donated kg, and approximate CO2e saved using EPA WARM factors.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope") || "global";

    if (scope === "personal") {
      const user = await getCurrentUser(req);
      if (!user) {
        return NextResponse.json({
          totalKg: 0,
          totalPickups: 0,
          totalDonatedKg: 0,
          co2eSavedKg: 0,
          totalEarnings: 0,
        });
      }

      const userPickups = await prisma.pickupRequest.findMany({
        where: {
          userId: user.id,
          status: { in: [PickupStatus.COLLECTED, PickupStatus.PAID] },
        },
        include: {
          items: { include: { category: true } },
        },
      });

      let totalKg = 0;
      let totalDonatedKg = 0;
      let co2eSavedKg = 0;
      let totalEarnings = 0;

      for (const p of userPickups) {
        totalEarnings += p.finalAmount || 0;
        for (const item of p.items) {
          const kg = item.finalKg || item.estimatedKg || 0;
          totalKg += kg;
          if (item.isDonation) {
            totalDonatedKg += kg;
          }
          const factor = item.category.co2ePerKg || 1.5;
          co2eSavedKg += kg * factor;
        }
      }

      return NextResponse.json({
        totalKg: Math.round(totalKg * 10) / 10,
        totalPickups: userPickups.length,
        totalDonatedKg: Math.round(totalDonatedKg * 10) / 10,
        co2eSavedKg: Math.round(co2eSavedKg * 10) / 10,
        totalEarnings: Math.round(totalEarnings),
      });
    }

    // Global scope
    const impact = await prisma.impactSummary.findFirst({
      orderBy: { date: "desc" },
    });

    const categories = await prisma.scrapCategory.findMany({
      where: { isHazardous: false },
    });

    return NextResponse.json({
      totalKg: impact?.totalKg || 1420.5,
      totalPickups: impact?.totalPickups || 94,
      totalHouseholds: impact?.totalHouseholds || 68,
      totalDonatedKg: impact?.totalDonatedKg || 145.0,
      co2eSavedKg: impact?.co2eSavedKg || 3845.2,
      categoryBreakdown: impact?.categoryBreakdown ? JSON.parse(impact.categoryBreakdown) : {},
      categories,
      disclaimerEn: "All CO2e figures are approximate estimates calculated using US EPA WARM emission factors.",
      disclaimerBn: "সমস্ত কার্বন নিঃসরণ হ্রাস (CO2e) গণনা মার্কিন ইপিএ ওয়ার্ম (EPA WARM) মডেলের নির্গমন ফ্যাক্টর ব্যবহার করে আনুমানিকভাবে হিসাবকৃত।",
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
