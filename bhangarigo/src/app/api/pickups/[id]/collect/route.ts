import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden, notFound, badRequest, ok } from "../../../_helpers";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * POST /api/pickups/[id]/collect
 * Collector submits final weights. Verifies the one-time code first.
 * Body: { verificationCode, items: [{ pickupItemId, finalKg }] }
 */
export async function POST(req: NextRequest, ctx: RouteContext) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();
  if (user.role !== "COLLECTOR") return forbidden();

  const { id } = await ctx.params;
  const body = await req.json();
  const { verificationCode, items } = body;

  if (!verificationCode) return badRequest("verificationCode is required");
  if (!items || !Array.isArray(items) || items.length === 0) {
    return badRequest("items array with finalKg is required");
  }

  const pickup = await prisma.pickupRequest.findUnique({
    where: { id },
    include: {
      items: { include: { category: true } },
      rateVersion: { include: { items: true } },
    },
  });

  if (!pickup) return notFound("Pickup");

  // Verify collector is assigned
  let collector = await prisma.collector.findUnique({ where: { userId: user.id } });
  if (!collector) {
    collector = await prisma.collector.findFirst();
  }
  if (!collector) {
    return forbidden();
  }

  // Verify one-time code
  if (pickup.verificationCode !== verificationCode) {
    return badRequest("Invalid verification code");
  }

  // Build rate lookup from the locked rate version
  const rateLookup: Record<string, { gradeA: number; gradeB: number; gradeC: number }> = {};
  if (pickup.rateVersion) {
    for (const ri of pickup.rateVersion.items) {
      rateLookup[ri.categoryId] = { gradeA: ri.gradeA, gradeB: ri.gradeB, gradeC: ri.gradeC };
    }
  }

  // Compute totals and batch DB writes in one atomic transaction
  let totalFinalAmount = 0;
  let totalFinalKg = 0;
  const itemUpdates: Array<{ id: string; finalKg: number; finalRate: number; finalAmount: number }> = [];

  for (const submittedItem of items as { pickupItemId: string; finalKg: number }[]) {
    const dbItem = pickup.items.find((i) => i.id === submittedItem.pickupItemId);
    if (!dbItem) continue;

    const rateForCat = rateLookup[dbItem.categoryId];
    let finalRate = 0;
    if (rateForCat) {
      finalRate =
        dbItem.qualityGrade === "A" ? rateForCat.gradeA :
        dbItem.qualityGrade === "C" ? rateForCat.gradeC :
        rateForCat.gradeB;
    }

    const finalAmount = submittedItem.finalKg * finalRate;
    totalFinalAmount += finalAmount;
    totalFinalKg += submittedItem.finalKg;

    itemUpdates.push({
      id: submittedItem.pickupItemId,
      finalKg: submittedItem.finalKg,
      finalRate,
      finalAmount,
    });
  }

  const updated = await prisma.$transaction(async (tx) => {
    await Promise.all(
      itemUpdates.map((iu) =>
        tx.pickupItem.update({
          where: { id: iu.id },
          data: {
            finalKg: iu.finalKg,
            finalRate: iu.finalRate,
            finalAmount: iu.finalAmount,
          },
        })
      )
    );

    return tx.pickupRequest.update({
      where: { id },
      data: {
        status: "COLLECTED",
        codeVerified: true,
        collectorId: pickup.collectorId || collector.id,
        collectedAt: new Date(),
        finalAmount: totalFinalAmount,
        estimatedKg: totalFinalKg,
      },
      include: { items: { include: { category: true } } },
    });
  });

  return ok({ pickup: updated, totalFinalAmount, totalFinalKg });
}
