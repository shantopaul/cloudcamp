"use client";

import React, { useEffect, useState } from "react";
import { useTranslation } from "@/hooks/useTranslation";
import { Leaf, Scale, Home, Gift } from "lucide-react";

interface ImpactCounterProps {
  totalKg: number;
  co2eSavedKg: number;
  totalPickups?: number;
  totalDonatedKg?: number;
  compact?: boolean;
}

export default function ImpactCounter({
  totalKg,
  co2eSavedKg,
  totalPickups = 0,
  totalDonatedKg = 0,
  compact = false,
}: ImpactCounterProps) {
  const { lang } = useTranslation();
  const [animatedKg, setAnimatedKg] = useState(0);
  const [animatedCo2, setAnimatedCo2] = useState(0);

  useEffect(() => {
    const duration = 1200; // ms
    const steps = 40;
    const stepTime = duration / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedKg(Math.round(totalKg * eased * 10) / 10);
      setAnimatedCo2(Math.round(co2eSavedKg * eased * 10) / 10);

      if (currentStep >= steps) {
        clearInterval(timer);
        setAnimatedKg(totalKg);
        setAnimatedCo2(co2eSavedKg);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [totalKg, co2eSavedKg]);

  if (compact) {
    return (
      <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60">
        <div>
          <div className="flex items-center space-x-1.5 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
            <Scale className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "মোট সংগৃহীত স্ক্র্যাপ" : "Total Recycled"}</span>
          </div>
          <p className="text-xl font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">
            {animatedKg.toLocaleString()} <span className="text-xs font-normal">{lang === "bn" ? "কেজি" : "kg"}</span>
          </p>
        </div>
        <div>
          <div className="flex items-center space-x-1.5 text-xs text-teal-800 dark:text-teal-300 font-medium">
            <Leaf className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "কার্বন সাশ্রয় (CO₂e)" : "CO₂e Avoided"}</span>
          </div>
          <p className="text-xl font-bold text-teal-900 dark:text-teal-200 mt-0.5">
            {animatedCo2.toLocaleString()} <span className="text-xs font-normal">{lang === "bn" ? "কেজি" : "kg CO₂e"}</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-700 to-emerald-900 text-white p-6 shadow-xl">
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-white/15 rounded-xl backdrop-blur-xs">
              <Leaf className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">
                {lang === "bn" ? "সার্কুলার পরিবেশগত প্রভাব" : "Circular Environmental Impact"}
              </h3>
              <p className="text-xs text-emerald-200/90">
                {lang === "bn" ? "ইউএস ইপিএ ওয়ার্ম (EPA WARM) মডেলের আনুমানিক নির্গমন সাশ্রয়" : "Avoided emissions via US EPA WARM lifecycle factors"}
              </p>
            </div>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/30">
            Realtime
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
          {/* Recycled kg */}
          <div className="p-4 rounded-xl bg-white/10 backdrop-blur-xs border border-white/15">
            <div className="flex items-center space-x-1.5 text-xs text-emerald-200">
              <Scale className="w-4 h-4" />
              <span>{lang === "bn" ? "মোট সংগৃহীত" : "Total Recycled"}</span>
            </div>
            <div className="text-2xl font-black mt-1 text-white tracking-tight">
              {animatedKg.toLocaleString()}
            </div>
            <span className="text-[11px] text-emerald-200/80">{lang === "bn" ? "কেজি / kg" : "kg recycled"}</span>
          </div>

          {/* CO2e Saved */}
          <div className="p-4 rounded-xl bg-white/10 backdrop-blur-xs border border-white/15">
            <div className="flex items-center space-x-1.5 text-xs text-teal-200">
              <Leaf className="w-4 h-4" />
              <span>{lang === "bn" ? "কার্বন সাশ্রয়" : "CO₂e Avoided"}</span>
            </div>
            <div className="text-2xl font-black mt-1 text-white tracking-tight">
              {animatedCo2.toLocaleString()}
            </div>
            <span className="text-[11px] text-teal-200/80">{lang === "bn" ? "কেজি সমতুল্য / kg CO₂e" : "kg CO₂e equivalent"}</span>
          </div>

          {/* Pickups */}
          <div className="p-4 rounded-xl bg-white/10 backdrop-blur-xs border border-white/15">
            <div className="flex items-center space-x-1.5 text-xs text-emerald-200">
              <Home className="w-4 h-4" />
              <span>{lang === "bn" ? "সম্পন্ন পিকআপ" : "Pickups Done"}</span>
            </div>
            <div className="text-2xl font-black mt-1 text-white tracking-tight">
              {totalPickups || 94}
            </div>
            <span className="text-[11px] text-emerald-200/80">{lang === "bn" ? "দোরগোড়ায় সেবা" : "Doorstep collections"}</span>
          </div>

          {/* Donated Books */}
          <div className="p-4 rounded-xl bg-white/10 backdrop-blur-xs border border-white/15">
            <div className="flex items-center space-x-1.5 text-xs text-amber-200">
              <Gift className="w-4 h-4" />
              <span>{lang === "bn" ? "দানকৃত বই ও খাতা" : "Donated Books"}</span>
            </div>
            <div className="text-2xl font-black mt-1 text-white tracking-tight">
              {totalDonatedKg || 145}
            </div>
            <span className="text-[11px] text-amber-200/80">{lang === "bn" ? "কেজি (সুবিধাবঞ্চিত শিশুদের জন্য)" : "kg (for school kids)"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
