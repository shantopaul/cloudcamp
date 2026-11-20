import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden, notFound, badRequest, ok } from "../../_helpers";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * GET /api/pickups/[id]
 */
export async function GET(req: NextRequest, ctx: RouteContext) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();

  const { id } = await ctx.params;
  const pickup = await prisma.pickupRequest.findUnique({
    where: { id },
    include: {
      items: { include: { category: true } },
      user: true,
      collector: { include: { user: true } },
      rateVersion: { include: { items: true } },
      photos: true,
      ratings: true,
    },
  });

  if (!pickup) return notFound("Pickup");

  // Role-based visibility
  if (user.role === "HOUSEHOLD" && pickup.userId !== user.id) return forbidden();
  if (user.role === "COLLECTOR") {
    const collector = await prisma.collector.findUnique({ where: { userId: user.id } });
    if (!collector || pickup.collectorId !== collector.id) return forbidden();
  }

  return ok(pickup);
}

/**
 * PATCH /api/pickups/[id]
 * Update status (with role checks).
 * Body: { status?, collectorId? }
 */
export async function PATCH(req: NextRequest, ctx: RouteContext) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();

  const { id } = await ctx.params;
  const body = await req.json();

  const pickup = await prisma.pickupRequest.findUnique({ where: { id } });
  if (!pickup) return notFound("Pickup");

  const data: Record<string, unknown> = {};

  // Status transition checks
  if (body.status) {
    const newStatus = body.status;

    if (newStatus === "COLLECTED" && user.role !== "COLLECTOR") {
      return forbidden();
    }

    if (newStatus === "CONFIRMED" && user.role !== "ADMIN") {
      return forbidden();
    }

    if (newStatus === "CANCELLED") {
      if (user.role === "HOUSEHOLD" && pickup.userId !== user.id) return forbidden();
      data.cancelledAt = new Date();
    }

    if (newStatus === "COLLECTOR_EN_ROUTE") {
      if (user.role !== "COLLECTOR") return forbidden();
    }

    data.status = newStatus;
    if (newStatus === "CONFIRMED") data.confirmedAt = new Date();
    if (newStatus === "COLLECTED") data.collectedAt = new Date();
  }

  // Only admin can reassign collector
  if (body.collectorId !== undefined) {
    if (user.role !== "ADMIN") return forbidden();
    data.collectorId = body.collectorId;
  }

  if (Object.keys(data).length === 0) {
    return badRequest("No valid fields to update");
  }

  const updated = await prisma.pickupRequest.update({
    where: { id },
    data,
    include: { items: { include: { category: true } } },
  });

  return ok(updated);
}
