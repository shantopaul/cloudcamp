import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import {
  getCurrentUser,
  unauthorized,
  badRequest,
  ok,
  generateVerificationCode,
} from "../_helpers";

/**
 * GET /api/pickups
 * List pickups for the current user based on role.
 */
export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 20)));
  const skip = (page - 1) * limit;

  let where: Record<string, unknown> = {};

  if (user.role === "HOUSEHOLD") {
    where = { userId: user.id };
  } else if (user.role === "COLLECTOR") {
    const collector = await prisma.collector.findUnique({ where: { userId: user.id } });
    if (collector) {
      where = { collectorId: collector.id };
    } else {
      where = { id: "none" }; // no results
    }
  }
  // ADMIN sees all – where stays {}

  const [pickups, total] = await Promise.all([
    prisma.pickupRequest.findMany({
      where,
      include: { items: { include: { category: true } }, user: true },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.pickupRequest.count({ where }),
  ]);

  return ok({ pickups, total, page, limit });
}

/**
 * POST /api/pickups
 * Create new pickup request with items.
 * Body: { addressText, lat, lng, zoneId?, slotDate, slotId, buildingGroupId?, items: [{ categoryId, qualityGrade?, sizeBand?, estimatedKg, isDonation? }] }
 */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();

  const body = await req.json();
  const {
    addressText,
    lat,
    lng,
    zoneId,
    slotDate,
    slotId,
    buildingGroupId,
    items,
  } = body;

  if (!addressText || lat == null || lng == null || !slotDate || !slotId) {
    return badRequest("addressText, lat, lng, slotDate, slotId are required");
  }
  if (!items || !Array.isArray(items) || items.length === 0) {
    return badRequest("At least one item is required");
  }

  // Get current published rate version
  const publishedRate = await prisma.rateVersion.findFirst({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    include: { items: true },
  });

  // Build rate lookup: categoryId -> { gradeA, gradeB, gradeC }
  const rateLookup: Record<string, { gradeA: number; gradeB: number; gradeC: number }> = {};
  if (publishedRate) {
    for (const ri of publishedRate.items) {
      rateLookup[ri.categoryId] = { gradeA: ri.gradeA, gradeB: ri.gradeB, gradeC: ri.gradeC };
    }
  }

  // Calculate estimate for each item
  let totalEstimatedKg = 0;
  let totalEstimatedAmount = 0;

  const itemsData = items.map((item: { categoryId: string; qualityGrade?: string; sizeBand?: string; estimatedKg: number; isDonation?: boolean }) => {
    const grade = item.qualityGrade || "B";
    const rateForCategory = rateLookup[item.categoryId];
    let estimatedRate = 0;
    if (rateForCategory) {
      estimatedRate =
        grade === "A" ? rateForCategory.gradeA :
        grade === "C" ? rateForCategory.gradeC :
        rateForCategory.gradeB;
    }
    totalEstimatedKg += item.estimatedKg;
    totalEstimatedAmount += item.estimatedKg * estimatedRate;
    return {
      categoryId: item.categoryId,
      qualityGrade: grade,
      sizeBand: item.sizeBand || null,
      estimatedKg: item.estimatedKg,
      estimatedRate,
      isDonation: item.isDonation || false,
    };
  });

  // Check zone bundling threshold
  let resolvedZoneId = zoneId;
  let status: "REQUESTED" | "WAITING_NEIGHBORS" = "REQUESTED";
  let zone = zoneId ? await prisma.zone.findUnique({ where: { id: zoneId } }) : null;
  if (!zone) {
    zone = await prisma.zone.findFirst();
  }
  if (zone) {
    resolvedZoneId = zone.id;
    // Count existing pickups in this zone/date/slot that are still pending
    const dateObj = new Date(slotDate);
    const startOfDay = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 86400000);

    const existingInZone = await prisma.pickupRequest.count({
      where: {
        zoneId: resolvedZoneId,
        slotDate: { gte: startOfDay, lt: endOfDay },
        slotId,
        status: { in: ["REQUESTED", "WAITING_NEIGHBORS"] },
      },
    });

    // If below minimum stops, set to WAITING_NEIGHBORS
    if (existingInZone + 1 < zone.minStops) {
      status = "WAITING_NEIGHBORS";
    }
  }

  const verificationCode = generateVerificationCode();

  const pickup = await prisma.pickupRequest.create({
    data: {
      userId: user.id,
      status,
      addressText,
      lat,
      lng,
      zoneId: resolvedZoneId || null,
      slotDate: new Date(slotDate),
      slotId,
      estimatedKg: totalEstimatedKg,
      estimatedAmount: totalEstimatedAmount,
      rateVersionId: publishedRate?.id || null,
      verificationCode,
      buildingGroupId: buildingGroupId || null,
      items: { create: itemsData },
    },
    include: { items: { include: { category: true } } },
  });

  return ok({ pickup, verificationCode, estimatedAmount: totalEstimatedAmount });
}
