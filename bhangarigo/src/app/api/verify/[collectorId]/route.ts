import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

/**
 * GET /api/verify/[collectorId]
 * Public endpoint for QR-code ID card verification.
 * Requires NO login or authentication. Anyone scanning the collector's badge can verify legitimacy.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ collectorId: string }> }
) {
  try {
    const { collectorId } = await params;

    const collector = await prisma.collector.findFirst({
      where: {
        OR: [
          { id: collectorId },
          { companyIdNumber: collectorId },
          { uniformCode: collectorId },
        ],
      },
      include: {
        user: {
          select: {
            name: true,
            avatarUrl: true,
            createdAt: true,
          },
        },
        vehicle: true,
      },
    });

    if (!collector) {
      return NextResponse.json(
        {
          valid: false,
          errorEn: "Collector ID card not found or invalid",
          errorBn: "সংগ্রাহকের পরিচয়পত্রটি পাওয়া যায়নি বা অবৈধ",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      valid: true,
      collector: {
        id: collector.id,
        companyIdNumber: collector.companyIdNumber,
        uniformCode: collector.uniformCode || collector.companyIdNumber.replace("-COL-", "-UNI-"),
        uniformColor: collector.uniformColor || "emerald",
        uniformIssued: collector.uniformIssued,
        name: collector.user.name,
        photoUrl: collector.photoUrl || collector.user.avatarUrl,
        verified: collector.verified,
        active: collector.active,
        statusLabelEn: collector.active ? "Official & Active Field Collector" : "Card Revoked / Suspended",
        statusLabelBn: collector.active ? "অনুমোদিত ও সক্রিয় মাঠকর্মী" : "পরিচয়পত্র স্থগিত বা বাতিল",
        ratingAvg: collector.ratingAvg,
        ratingCount: collector.ratingCount,
        totalPickups: collector.totalPickups,
        joinedDate: collector.createdAt.toISOString().slice(0, 10),
        vehicleTypeEn: collector.vehicle?.nameEn || "Assigned by Fleet",
        vehicleTypeBn: collector.vehicle?.nameBn || "কোম্পানি যানবাহন",
        companyNameEn: "BhangariGo Circular Waste Ltd. (DEMO)",
        companyNameBn: "ভাঙারিগো সার্কুলার ওয়েস্ট লিঃ (ডেমো)",
      },
      trustNoticeEn: "This collector is an authenticated employee of BhangariGo. Digital scale weighing is mandatory at your doorstep.",
      trustNoticeBn: "এই সংগ্রাহক ভাঙারিগো-র একজন সনদপ্রাপ্ত মাঠকর্মী। আপনার দোরগোড়ায় ডিজিটাল স্কেলের মাধ্যমে সরাসরি ওজন নিশ্চিত করা বাধ্যতামূলক।",
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
