import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden } from "@/app/api/_helpers";
import { RateStatus } from "@prisma/client";

/**
 * GET /api/rates
 * Returns current published rate version with all category items and market reference comparison.
 * Public for published rates; draft rates are returned only for authenticated ADMIN users.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    const isAdmin = user?.role === "ADMIN";

    const [publishedVersion, draftVersion] = await Promise.all([
      prisma.rateVersion.findFirst({
        where: { status: RateStatus.PUBLISHED },
        orderBy: { version: "desc" },
        include: {
          items: {
            include: {
              category: true,
            },
          },
        },
      }),
      isAdmin
        ? prisma.rateVersion.findFirst({
            where: { status: RateStatus.DRAFT },
            orderBy: { version: "desc" },
            include: {
              items: {
                include: {
                  category: true,
                },
              },
            },
          })
        : Promise.resolve(null),
    ]);

    if (!publishedVersion) {
      return NextResponse.json({ error: "No published rate version found" }, { status: 404 });
    }

    return NextResponse.json({
      published: publishedVersion,
      draft: draftVersion,
      serverTime: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/**
 * POST /api/rates
 * (ADMIN ONLY) Creates a new draft rate version by cloning the latest published rates.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return unauthorized();
    if (user.role !== "ADMIN") return forbidden();

    const body = await req.json();
    const { reason } = body;

    // Check if there is already an active draft
    const existingDraft = await prisma.rateVersion.findFirst({
      where: { status: RateStatus.DRAFT },
    });
    if (existingDraft) {
      return NextResponse.json(
        { error: "An active draft rate version already exists. Edit or publish it first.", draft: existingDraft },
        { status: 400 }
      );
    }

    // Find latest version number
    const latest = await prisma.rateVersion.findFirst({
      orderBy: { version: "desc" },
      include: { items: true },
    });

    const nextVersionNumber = (latest?.version ?? 0) + 1;

    const newDraft = await prisma.rateVersion.create({
      data: {
        version: nextVersionNumber,
        status: RateStatus.DRAFT,
        createdBy: `${user.name} (${user.role})`,
        reason: reason || "Draft rate revision",
        items: {
          create: (latest?.items ?? []).map((item) => ({
            categoryId: item.categoryId,
            gradeA: item.gradeA,
            gradeB: item.gradeB,
            gradeC: item.gradeC,
          })),
        },
      },
      include: { items: { include: { category: true } } },
    });

    return NextResponse.json(newDraft, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
