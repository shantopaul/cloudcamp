import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden } from "@/app/api/_helpers";
import { RateStatus } from "@prisma/client";

/**
 * POST /api/rates/[id]/publish
 * (ADMIN ONLY) Publishes a draft rate version.
 * Performs rigorous safety checks:
 * 1. Rates must all be positive.
 * 2. Compares against latest published rates for >30% change.
 * 3. Compares against market reference ranges.
 * 4. Marks draft as PUBLISHED, updates publishedAt.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();
    if (user.role !== "ADMIN") return forbidden();

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const { confirmedLargeChanges, reason } = body;

    const draft = await prisma.rateVersion.findUnique({
      where: { id },
      include: { items: { include: { category: true } } },
    });

    if (!draft) return NextResponse.json({ error: "Draft rate version not found" }, { status: 404 });
    if (draft.status !== RateStatus.DRAFT) {
      return NextResponse.json({ error: "Only draft versions can be published" }, { status: 400 });
    }

    // Previous published version for comparison
    const previous = await prisma.rateVersion.findFirst({
      where: { status: RateStatus.PUBLISHED },
      orderBy: { version: "desc" },
      include: { items: { include: { category: true } } },
    });

    const warnings: string[] = [];

    for (const item of draft.items) {
      if (item.gradeA <= 0 || item.gradeB <= 0 || item.gradeC <= 0) {
        return NextResponse.json(
          { error: `Cannot publish: ${item.category.nameEn} has rate <= 0.` },
          { status: 400 }
        );
      }

      // Check against market reference range
      const minRef = item.category.referenceMinRate;
      const maxRef = item.category.referenceMaxRate;
      if (minRef !== null && maxRef !== null) {
        if (item.gradeA < minRef || item.gradeA > maxRef) {
          warnings.push(
            `${item.category.nameEn} Grade A rate (৳${item.gradeA}/kg) is outside market reference range (৳${minRef}-৳${maxRef}/kg)`
          );
        }
      }

      // Check against previous published version for >30% change
      if (previous) {
        const prevItem = previous.items.find((p) => p.categoryId === item.categoryId);
        if (prevItem && prevItem.gradeA > 0) {
          const changePct = Math.abs(((item.gradeA - prevItem.gradeA) / prevItem.gradeA) * 100);
          if (changePct > 30) {
            warnings.push(
              `${item.category.nameEn} rate changed by ${changePct.toFixed(1)}% (from ৳${prevItem.gradeA} to ৳${item.gradeA}), exceeding 30% safety threshold.`
            );
          }
        }
      }
    }

    // If warnings exist and admin has not explicitly confirmed:
    if (warnings.length > 0 && !confirmedLargeChanges) {
      return NextResponse.json(
        {
          warning: "Safety checks require confirmation before publishing",
          warnings,
          requiresConfirmation: true,
        },
        { status: 409 }
      );
    }

    // Publish!
    const published = await prisma.rateVersion.update({
      where: { id },
      data: {
        status: RateStatus.PUBLISHED,
        publishedAt: new Date(),
        reason: reason || draft.reason || "Published by admin",
        createdBy: `${user.name} (${user.role})`,
      },
      include: { items: { include: { category: true } } },
    });

    return NextResponse.json({
      success: true,
      message: `Rate Version ${published.version} is now live and published!`,
      published,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
