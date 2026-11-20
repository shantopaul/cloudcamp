"use client";

import React from "react";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";
import { getUniformMeta, deriveUniformCode } from "@/lib/uniform";
import { ShieldCheck, Star, Truck, QrCode, Shirt } from "lucide-react";

interface CollectorCardProps {
  id: string;
  name: string;
  companyIdNumber: string;
  uniformCode?: string | null;
  uniformColor?: string | null;
  photoUrl?: string | null;
  ratingAvg?: number;
  ratingCount?: number;
  totalPickups?: number;
  vehicleName?: string;
  verified?: boolean;
}

export default function CollectorCard({
  id,
  name,
  companyIdNumber,
  uniformCode,
  uniformColor = "emerald",
  photoUrl,
  ratingAvg = 4.8,
  ratingCount = 38,
  totalPickups = 124,
  vehicleName = "Eco Rickshaw Van",
  verified = true,
}: CollectorCardProps) {
  const { lang } = useTranslation();
  const meta = getUniformMeta(uniformColor);
  const resolvedUniformCode = deriveUniformCode(companyIdNumber, uniformCode);

  return (
    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-start space-x-3.5">
      <div className="relative shrink-0">
        <img
          src={photoUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"}
          alt={name}
          className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500 shadow-sm"
        />
        {verified && (
          <div className="absolute -bottom-1 -right-1 bg-emerald-600 text-white rounded-full p-0.5 shadow-sm" title="Verified by BhangariGo">
            <ShieldCheck className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-1.5">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">{name}</h4>
          <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded font-mono font-medium">
            {companyIdNumber}
          </span>
        </div>

        <div className="flex items-center space-x-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center space-x-1 text-amber-500 font-semibold">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>{ratingAvg.toFixed(1)}</span>
            <span className="text-slate-400 font-normal">({ratingCount})</span>
          </div>
          <span>•</span>
          <span>{totalPickups} {lang === "bn" ? "পিকআপ সম্পন্ন" : "pickups"}</span>
        </div>

        {/* Brand-Colored Dress & Unique Code Verification Strip */}
        <div className={`mt-2 px-2.5 py-1.5 rounded-lg border border-slate-200/80 dark:border-slate-700/80 ${meta.badgeBgClass} flex flex-wrap items-center justify-between gap-2 text-[11px]`}>
          <div className="flex items-center space-x-1.5">
            <span
              className="w-3 h-3 rounded-full border border-white shadow-xs shrink-0"
              style={{ backgroundColor: meta.primaryHex }}
            />
            <Shirt className="w-3 h-3 opacity-80" />
            <span className={`font-semibold ${meta.badgeTextClass}`}>
              {lang === "bn" ? `পোশাক: ${meta.nameBn}` : `Dress: ${meta.nameEn}`}
            </span>
          </div>
          <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-slate-900 text-lime-300 text-[10px]">
            {resolvedUniformCode}
          </span>
        </div>

        <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex items-center space-x-1 text-slate-600 dark:text-slate-400 text-[11px]">
            <Truck className="w-3 h-3 text-emerald-600" />
            <span>{vehicleName}</span>
          </div>

          <Link
            href={`/verify/${resolvedUniformCode}`}
            className="inline-flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 font-medium hover:underline text-[11px]"
          >
            <QrCode className="w-3 h-3" />
            <span>{lang === "bn" ? "পোশাক ও আইডি যাচাই" : "Verify Dress & ID"}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
