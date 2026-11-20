import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkBundlingThreshold, suggestAlternativeSlot } from "@/lib/bundling";
import { PickupStatus } from "@prisma/client";

/**
 * GET /api/bundling/[zoneId]
 * Returns current bundling progress for a zone (or specific slot date & slotId).
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ zoneId: string }> }
) {
  try {
    const { zoneId } = await params;
    const { searchParams } = new URL(req.url);
    const dateStr = searchParams.get("date");
    const slotId = searchParams.get("slotId") || "morning";

    const zone = await prisma.zone.findUnique({ where: { id: zoneId } });
    if (!zone) return NextResponse.json({ error: "Zone not found" }, { status: 404 });

    const targetDate = dateStr ? new Date(dateStr) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Bookings in this slot
    const slotBookings = await prisma.pickupRequest.findMany({
      where: {
        zoneId,
        slotId,
        slotDate: { gte: startOfDay, lte: endOfDay },
        status: { in: [PickupStatus.WAITING_NEIGHBORS, PickupStatus.CONFIRMED] },
      },
    });

    const currentStops = slotBookings.length;
    const currentKg = slotBookings.reduce((sum, b) => sum + (b.estimatedKg || 0), 0);

    const bundlingStatus = checkBundlingThreshold(
      currentStops,
      currentKg,
      zone.minStops,
      zone.minKg
    );

    // Also fetch all 3 slots of the day to suggest alternatives
    const allSlots = ["morning", "midday", "afternoon"];
    const allSlotProgresses = await Promise.all(
      allSlots.map(async (sId) => {
        const bookings = await prisma.pickupRequest.findMany({
          where: {
            zoneId,
            slotId: sId,
            slotDate: { gte: startOfDay, lte: endOfDay },
            status: { in: [PickupStatus.WAITING_NEIGHBORS, PickupStatus.CONFIRMED] },
          },
        });
        return {
          slotId: sId,
          slotDate: targetDate.toISOString().slice(0, 10),
          currentStops: bookings.length,
          currentKg: bookings.reduce((sum, b) => sum + (b.estimatedKg || 0), 0),
        };
      })
    );

    const suggestedAlternative = suggestAlternativeSlot(
      allSlotProgresses.filter((s) => s.slotId !== slotId),
      zone.minStops
    );

    return NextResponse.json({
      zone,
      slotId,
      date: targetDate.toISOString().slice(0, 10),
      bundling: bundlingStatus,
      allSlots: allSlotProgresses,
      suggestedAlternative,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
