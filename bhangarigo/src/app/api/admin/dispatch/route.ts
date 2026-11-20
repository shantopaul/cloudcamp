import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden } from "@/app/api/_helpers";
import { selectVehicle } from "@/lib/vehicle";
import { nearestNeighborOrder, twoOptImprove } from "@/lib/routing";
import { PickupStatus, DispatchStatus } from "@prisma/client";

/**
 * GET /api/admin/dispatch
 * Lists all dispatches or dispatches for a specific date.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();
    if (user.role !== "ADMIN") return forbidden();

    const dispatches = await prisma.dispatch.findMany({
      orderBy: { slotDate: "desc" },
      include: {
        zone: true,
        vehicle: true,
        collector: { include: { user: true } },
        pickupRequests: {
          include: {
            user: true,
            items: { include: { category: true } },
          },
        },
      },
    });

    // Also get all available vehicles and collectors for assignment UI
    const [vehicles, collectors, zones] = await Promise.all([
      prisma.vehicle.findMany({ where: { active: true } }),
      prisma.collector.findMany({ where: { active: true }, include: { user: true, vehicle: true } }),
      prisma.zone.findMany(),
    ]);

    return NextResponse.json({ dispatches, vehicles, collectors, zones });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/**
 * POST /api/admin/dispatch
 * Auto-plans or creates a dispatch for a given zone, date, and slot.
 * Performs vehicle sizing based on total estimated kg and stop count.
 * Optimizes pickup route using Nearest Neighbor + 2-opt.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();
    if (user.role !== "ADMIN") return forbidden();

    const body = await req.json();
    const { zoneId, slotDate, slotId, collectorId, vehicleIdOverride } = body;

    if (!zoneId || !slotDate || !slotId) {
      return NextResponse.json({ error: "zoneId, slotDate, and slotId are required" }, { status: 400 });
    }

    const targetDate = new Date(slotDate);
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Find confirmed or waiting bookings for this zone and slot
    const bookings = await prisma.pickupRequest.findMany({
      where: {
        zoneId,
        slotId,
        slotDate: { gte: startOfDay, lte: endOfDay },
        status: { in: [PickupStatus.CONFIRMED, PickupStatus.WAITING_NEIGHBORS, PickupStatus.REQUESTED] },
      },
      include: {
        user: true,
        items: { include: { category: true } },
      },
    });

    if (bookings.length === 0) {
      return NextResponse.json({ error: "No bookings found in this zone and slot" }, { status: 400 });
    }

    const totalEstKg = bookings.reduce((sum, b) => sum + (b.estimatedKg || 0), 0);
    const totalStops = bookings.length;

    // Fetch vehicles from database
    const availableVehicles = await prisma.vehicle.findMany({ where: { active: true } });
    if (availableVehicles.length === 0) {
      return NextResponse.json({ error: "No active vehicles configured" }, { status: 400 });
    }

    // Run Vehicle Selection Engine
    const vehicleDecision = selectVehicle(
      totalEstKg,
      totalStops,
      availableVehicles.map((v) => ({
        id: v.id,
        nameEn: v.nameEn,
        nameBn: v.nameBn,
        capacityKg: v.capacityKg,
        maxStops: v.maxStops,
        icon: v.icon,
      }))
    );

    const chosenVehicleId = vehicleIdOverride || vehicleDecision.vehicle.id;

    // Optimize Route
    const stopsForRouting = bookings.map((b) => ({
      id: b.id,
      lat: b.lat,
      lng: b.lng,
      address: b.addressText,
      householdName: b.user.name,
      phone: b.user.phone,
      estimatedKg: b.estimatedKg,
      categories: b.items.map((i) => i.category.slug),
    }));

    const initialRoute = nearestNeighborOrder(stopsForRouting);
    const optimizedRoute = twoOptImprove(initialRoute);

    // Create Dispatch record
    const dispatch = await prisma.dispatch.create({
      data: {
        zoneId,
        slotDate: targetDate,
        slotId,
        vehicleId: chosenVehicleId,
        collectorId: collectorId || null,
        totalEstKg,
        totalStops,
        status: collectorId ? DispatchStatus.DISPATCHED : DispatchStatus.PLANNED,
        vehicleReason: vehicleDecision.reasonBn,
        routeJson: JSON.stringify(optimizedRoute),
      },
    });

    // Link bookings to dispatch and mark CONFIRMED
    for (const b of bookings) {
      await prisma.pickupRequest.update({
        where: { id: b.id },
        data: {
          dispatchId: dispatch.id,
          collectorId: collectorId || null,
          status: PickupStatus.CONFIRMED,
          confirmedAt: b.confirmedAt || new Date(),
        },
      });
    }

    const fullDispatch = await prisma.dispatch.findUnique({
      where: { id: dispatch.id },
      include: {
        zone: true,
        vehicle: true,
        collector: { include: { user: true } },
        pickupRequests: { include: { user: true, items: true } },
      },
    });

    return NextResponse.json({
      success: true,
      dispatch: fullDispatch,
      decision: vehicleDecision,
      stops: optimizedRoute,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
