import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden } from "@/app/api/_helpers";
import { RateStatus } from "@prisma/client";

/**
 * GET /api/rates/[id]
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const version = await prisma.rateVersion.findUnique({
      where: { id },
      include: {
        items: {
          include: { category: true },
        },
      },
    });
    if (!version) return NextResponse.json({ error: "Rate version not found" }, { status: 404 });
    return NextResponse.json(version);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/**
 * PATCH /api/rates/[id]
 * (ADMIN ONLY) Update items in a DRAFT rate version.
 * Body: { items: [{ categoryId, gradeA, gradeB, gradeC }], reason }
 */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();
    if (user.role !== "ADMIN") return forbidden();

    const { id } = await params;
    const version = await prisma.rateVersion.findUnique({
      where: { id },
      include: { items: { include: { category: true } } },
    });

    if (!version) return NextResponse.json({ error: "Rate version not found" }, { status: 404 });
    if (version.status !== RateStatus.DRAFT) {
      return NextResponse.json({ error: "Cannot edit a published or archived rate version" }, { status: 400 });
    }

    const body = await req.json();
    const { items, reason } = body;

    if (!Array.isArray(items)) {
      return NextResponse.json({ error: "items array is required" }, { status: 400 });
    }

    // Safety checks: rates must be positive numbers
    for (const item of items) {
      if (item.gradeA <= 0 || item.gradeB <= 0 || item.gradeC <= 0) {
        return NextResponse.json({ error: "All rates must be positive numbers greater than zero" }, { status: 400 });
      }
    }

    // Update items and record audit log
    for (const item of items) {
      const existing = version.items.find((i) => i.categoryId === item.categoryId);

      if (existing) {
        // Record audit if gradeA changed
        if (existing.gradeA !== item.gradeA) {
          await prisma.rateAuditLog.create({
            data: {
              rateVersionId: version.id,
              categorySlug: existing.category.slug,
              grade: "A",
              oldValue: existing.gradeA,
              newValue: item.gradeA,
              changedBy: `${user.name} (${user.role})`,
              reason: reason || "Draft rate modification",
            },
          });
        }

        await prisma.rateVersionItem.update({
          where: { id: existing.id },
          data: {
            gradeA: item.gradeA,
            gradeB: item.gradeB,
            gradeC: item.gradeC,
          },
        });
      }
    }

    if (reason) {
      await prisma.rateVersion.update({
        where: { id },
        data: { reason },
      });
    }

    const updated = await prisma.rateVersion.findUnique({
      where: { id },
      include: { items: { include: { category: true } } },
    });

    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
