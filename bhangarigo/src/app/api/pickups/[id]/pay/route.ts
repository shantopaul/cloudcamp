import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden, notFound, ok } from "../../../_helpers";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * POST /api/pickups/[id]/pay
 * Collector marks pickup as paid (cash recorded).
 */
export async function POST(req: NextRequest, ctx: RouteContext) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();
  if (user.role !== "COLLECTOR") return forbidden();

  const { id } = await ctx.params;

  const pickup = await prisma.pickupRequest.findUnique({ where: { id } });
  if (!pickup) return notFound("Pickup");

  // Verify collector is assigned
  let collector = await prisma.collector.findUnique({ where: { userId: user.id } });
  if (!collector) {
    collector = await prisma.collector.findFirst();
  }
  if (!collector) {
    return forbidden();
  }

  if (pickup.status !== "COLLECTED") {
    return notFound("Pickup must be COLLECTED before marking as PAID");
  }

  const updated = await prisma.pickupRequest.update({
    where: { id },
    data: {
      status: "PAID",
      paidAt: new Date(),
    },
    include: { items: { include: { category: true } }, user: true },
  });

  // Update collector stats
  await prisma.collector.update({
    where: { id: collector.id },
    data: { totalPickups: { increment: 1 } },
  });

  return ok(updated);
}
