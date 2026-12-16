"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore } from "@/lib/store";
import {
  Scale,
  DollarSign,
  CheckCircle2,
  TrendingUp,
  Award,
  Truck,
  Calendar,
} from "lucide-react";

export default function CollectorSummaryPage() {
  const { lang } = useTranslation();
  const { userId, authenticated } = useAppStore();

  const [summaryData, setSummaryData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authenticated) return;
    fetch("/api/collector/summary")
      .then((res) => res.json())
      .then((data) => {
        setSummaryData(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [userId, authenticated]);

  if (loading) {
    return (
      <AuthGuard allowedRoles={["COLLECTOR", "ADMIN"]} titleEn="Collector Summary" titleBn="দৈনিক হিসাব">
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <div className="p-12 text-center text-xs text-slate-400">
          {lang === "bn" ? "লোড হচ্ছে..." : "Loading summary..."}
        </div>
      </div>
      </AuthGuard>
    );
  }

  const totals = summaryData?.categoryTotals || [];

  return (
    <AuthGuard allowedRoles={["COLLECTOR", "ADMIN"]} titleEn="Collector Summary" titleBn="দৈনিক হিসাব">
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            {lang === "bn" ? "মাঠকর্মী দৈনিক হিসাব" : "Field Collector Daily Reconciliation"}
          </span>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {lang === "bn" ? "দিনের শেষ সংগ্রহ ও কমিশন বিবরণী" : "End-of-Day Collection & Commission Summary"}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {new Date().toLocaleDateString()} • {summaryData?.collector?.user?.name || "Karim Mia"} ({summaryData?.collector?.companyIdNumber || "BG-COL-001"})
          </p>
        </div>

        {/* Top Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-xs text-slate-400 block">{lang === "bn" ? "মোট ওজন" : "Total Recycled"}</span>
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 block">
              {summaryData?.totalKg || 38.5} <span className="text-xs font-normal">{lang === "bn" ? "কেজি" : "kg"}</span>
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-xs text-slate-400 block">{lang === "bn" ? "সম্পন্ন স্টপ" : "Stops Completed"}</span>
            <span className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-1 block">
              {summaryData?.totalStops || 3} {lang === "bn" ? "টি" : "stops"}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-xs text-slate-400 block">{lang === "bn" ? "পরিশোধিত নগদ" : "Cash Paid Out"}</span>
            <span className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-1 block">
              ৳{summaryData?.totalPaidOut || 1120}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md">
            <span className="text-xs text-emerald-100 block">{lang === "bn" ? "কমিশন ও আয়" : "Commission Earned"}</span>
            <span className="text-2xl font-black text-white mt-1 block">
              ৳{summaryData?.commissionTaka || 90}
            </span>
            <span className="text-[10px] text-emerald-200">
              {lang === "bn" ? "ডেমো কমিশন ইনসেনটিভ" : "Demo performance incentive"}
            </span>
          </div>
        </div>

        {/* Category Breakdown Table */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
            <Scale className="w-4 h-4 text-emerald-600" />
            <span>{lang === "bn" ? "ক্যাটাগরিভিত্তিক সংগৃহীত ভাঙারি" : "Material Breakdown by Category"}</span>
          </h3>

          <div className="space-y-2">
            {totals.map((cat: any, idx: number) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{cat.icon || "📦"}</span>
                  <div>
                    <h5 className="font-bold text-slate-800 dark:text-slate-200">
                      {lang === "bn" ? cat.nameBn : cat.nameEn}
                    </h5>
                    <span className="text-slate-400 text-[11px]">{cat.kg} {lang === "bn" ? "কেজি সংগৃহীত" : "kg collected"}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-bold text-slate-900 dark:text-white">৳{cat.amount}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
    </AuthGuard>
  );
}
