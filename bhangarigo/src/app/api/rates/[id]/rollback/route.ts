import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden } from "@/app/api/_helpers";
import { RateStatus } from "@prisma/client";

/**
 * POST /api/rates/[id]/rollback
 * (ADMIN ONLY) One-click rollback to a previous published version.
 * Clones the historical version as a new published version, preserving full audit continuity.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();
    if (user.role !== "ADMIN") return forbidden();

    const { id } = await params;
    const targetVersion = await prisma.rateVersion.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!targetVersion) {
      return NextResponse.json({ error: "Target rate version not found" }, { status: 404 });
    }

    const latest = await prisma.rateVersion.findFirst({
      orderBy: { version: "desc" },
    });

    const nextVer = (latest?.version ?? 0) + 1;

    // Create new published version containing target's rates
    const rolledBack = await prisma.rateVersion.create({
      data: {
        version: nextVer,
        status: RateStatus.PUBLISHED,
        publishedAt: new Date(),
        createdBy: `${user.name} (${user.role})`,
        reason: `Rollback to Version ${targetVersion.version} (originally published at ${targetVersion.publishedAt?.toLocaleDateString() ?? 'N/A'})`,
        items: {
          create: targetVersion.items.map((item) => ({
            categoryId: item.categoryId,
            gradeA: item.gradeA,
            gradeB: item.gradeB,
            gradeC: item.gradeC,
          })),
        },
      },
      include: { items: { include: { category: true } } },
    });

    // Audit log
    await prisma.rateAuditLog.create({
      data: {
        rateVersionId: rolledBack.id,
        categorySlug: "ALL",
        grade: "A/B/C",
        oldValue: targetVersion.version,
        newValue: nextVer,
        changedBy: `${user.name} (${user.role})`,
        reason: `One-click rollback to Version ${targetVersion.version}`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Successfully rolled back to rates from Version ${targetVersion.version}. Live as Version ${nextVer}.`,
      rateVersion: rolledBack,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
