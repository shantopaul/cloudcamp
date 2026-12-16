import React from "react";
import { prisma } from "@/lib/db";
import { RateStatus } from "@prisma/client";
import LandingClient from "@/components/LandingClient";

export const revalidate = 60;

export default async function LandingPage() {
  let initialRates: any = null;
  let initialImpact: any = null;

  try {
    const [publishedVersion, impact] = await Promise.all([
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
      prisma.impactSummary.findFirst({
        orderBy: { date: "desc" },
      }),
    ]);

    if (publishedVersion) {
      initialRates = {
        published: {
          ...publishedVersion,
          publishedAt: publishedVersion.publishedAt?.toISOString() || null,
          createdAt: publishedVersion.createdAt.toISOString(),
          items: publishedVersion.items.map((it) => ({
            ...it,
            category: {
              ...it.category,
              createdAt: it.category.createdAt.toISOString(),
            },
          })),
        },
      };
    }

    if (impact) {
      initialImpact = {
        totalKg: impact.totalKg,
        totalPickups: impact.totalPickups,
        totalHouseholds: impact.totalHouseholds,
        totalDonatedKg: impact.totalDonatedKg,
        co2eSavedKg: impact.co2eSavedKg,
      };
    }
  } catch {
    // Graceful fallback if DB is cold/unavailable during static build
  }

  return (
    <LandingClient
      initialRates={initialRates}
      initialImpact={initialImpact}
    />
  );
}
