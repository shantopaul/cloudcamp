import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, unauthorized, forbidden } from "@/app/api/_helpers";

/**
 * GET /api/rates/history
 * Returns full audit history of all rate versions and individual cell modifications.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    // Allow viewing rate history to authenticated users
    if (!user) return unauthorized();

    const versions = await prisma.rateVersion.findMany({
      orderBy: { version: "desc" },
      include: {
        items: {
          include: { category: true },
        },
      },
    });

    const auditLogs = await prisma.rateAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      versions,
      auditLogs,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
