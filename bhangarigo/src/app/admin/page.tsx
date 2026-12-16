"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import ImpactCounter from "@/components/ImpactCounter";
import StatusBadge from "@/components/StatusBadge";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore } from "@/lib/store";
import {
  ShieldCheck,
  TrendingUp,
  DollarSign,
  Truck,
  Users,
  Calendar,
  ArrowRight,
  PackageCheck,
  AlertCircle,
  Clock,
} from "lucide-react";

export default function AdminDashboardPage() {
  const { lang } = useTranslation();
  const { userId, authenticated } = useAppStore();

  const [dashData, setDashData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authenticated) return;
    fetch("/api/admin/dashboard")
      .then((res) => res.json())
      .then((data) => {
        setDashData(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [userId, authenticated]);

  if (loading) {
    return (
      <AuthGuard allowedRoles={["ADMIN"]} titleEn="Admin Dashboard" titleBn="অ্যাডমিন ড্যাশবোর্ড">
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <div className="p-12 text-center text-xs text-slate-400">
          {lang === "bn" ? "ড্যাশবোর্ড লোড হচ্ছে..." : "Loading admin dashboard..."}
        </div>
      </div>
      </AuthGuard>
    );
  }

  const metrics = dashData?.metrics || {};

  return (
    <AuthGuard allowedRoles={["ADMIN"]} titleEn="Admin Dashboard" titleBn="অ্যাডমিন ড্যাশবোর্ড">
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Admin Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 text-white shadow-xl">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded">
              {lang === "bn" ? "অফিসিয়াল কোম্পানি অ্যাডমিন প্যানেল" : "Official Company Admin Panel"}
            </span>
            <h1 className="text-xl sm:text-2xl font-bold mt-1 text-white">
              {lang === "bn" ? "ভাঙারি অপারেশনাল ও ফ্লিট ড্যাশবোর্ড" : "Bhangari Operations & Fleet Control"}
            </h1>
            <p className="text-xs text-blue-100 mt-0.5">
              {lang === "bn" ? "চাহিদা, ফ্লিট ডিসপ্যাচ, মূল্য নিয়ন্ত্রণ ও সার্কুলার কার্বন হিসাব" : "Realtime Demand, Fleet Dispatch, Pricing Governance & Carbon Accounting"}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <Link
              href="/admin/prices"
              className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-white text-blue-800 hover:bg-blue-50 text-xs font-bold shadow-md transition-all shrink-0"
            >
              <DollarSign className="w-4 h-4 text-emerald-600" />
              <span>{lang === "bn" ? "মূল্য ব্যবস্থাপনা" : "Manage Rates"}</span>
            </Link>

            <Link
              href="/admin/dispatch"
              className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-500 text-xs font-bold shadow-md transition-all shrink-0"
            >
              <Truck className="w-4 h-4" />
              <span>{lang === "bn" ? "ডিসপ্যাচ ও যান" : "Fleet Dispatch"}</span>
            </Link>
          </div>
        </div>

        {/* Demand & Booking Counts */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-[11px] text-slate-400 block">{lang === "bn" ? "নতুন অনুরোধ" : "Requested"}</span>
            <span className="text-2xl font-black text-blue-600 mt-1 block">{metrics.totalRequested || 0}</span>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-[11px] text-slate-400 block">{lang === "bn" ? "প্রতিবেশী অপেক্ষা" : "Waiting Bundle"}</span>
            <span className="text-2xl font-black text-purple-600 mt-1 block">{metrics.totalWaitingNeighbors || 2}</span>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-[11px] text-slate-400 block">{lang === "bn" ? "নিশ্চিত শিডিউল" : "Confirmed"}</span>
            <span className="text-2xl font-black text-emerald-600 mt-1 block">{metrics.totalConfirmed || 2}</span>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-[11px] text-slate-400 block">{lang === "bn" ? "ওজন সম্পন্ন" : "Collected"}</span>
            <span className="text-2xl font-black text-teal-600 mt-1 block">{metrics.totalCollected || 1}</span>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-[11px] text-slate-400 block">{lang === "bn" ? "পরিশোধিত ও সমাপ্ত" : "Paid"}</span>
            <span className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-1 block">{metrics.totalPaid || 1}</span>
          </div>
        </div>

        {/* Global Impact Counter */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {lang === "bn" ? "কোম্পানির সামগ্রিক সার্কুলার অর্থনীতি প্রভাব" : "Company Circular Economy Impact"}
          </h3>
          <ImpactCounter
            totalKg={dashData?.impact?.totalKg || 1420.5}
            co2eSavedKg={dashData?.impact?.co2eSavedKg || 3845.2}
            totalPickups={dashData?.impact?.totalPickups || 94}
            totalDonatedKg={dashData?.impact?.totalDonatedKg || 145.0}
          />
        </div>

        {/* Active Dispatches and Collectors Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Active Dispatches */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
                <Truck className="w-4 h-4 text-emerald-600" />
                <span>{lang === "bn" ? "চলতি ফ্লিট ডিসপ্যাচ ও যান নির্বাচন" : "Active Fleet Dispatches"}</span>
              </h3>
              <Link href="/admin/dispatch" className="text-xs font-semibold text-emerald-600 hover:underline">
                {lang === "bn" ? "সবগুলো দেখুন" : "View All"}
              </Link>
            </div>

            <div className="space-y-3">
              {dashData?.dispatches?.map((d: any) => (
                <div key={d.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {lang === "bn" ? (d.zone?.nameBn || d.zone?.nameEn) : (d.zone?.nameEn || d.zone?.nameBn)}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      {d.status}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    {d.vehicleReason || (lang === "bn" ? "২টি স্টপ, ~৩৭ কেজি → ইকো রিকশা ভ্যান ১" : "2 stops, ~37 kg → Eco Rickshaw Van 1")}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-700">
                    <span>{lang === "bn" ? "সংগ্রাহক: " : "Collector: "}{d.collector?.user?.name || "Karim Mia"}</span>
                    <span>{new Date(d.slotDate).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Field Collectors */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{lang === "bn" ? "সনদপ্রাপ্ত মাঠকর্মী ও রেটিং" : "Field Collectors & Ratings"}</span>
              </h3>
              <Link href="/admin/collectors" className="text-xs font-semibold text-emerald-600 hover:underline">
                {lang === "bn" ? "সংগ্রাহক ব্যবস্থাপনা" : "Manage Collectors"}
              </Link>
            </div>

            <div className="space-y-3">
              {dashData?.collectors?.map((col: any) => (
                <div key={col.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs">
                  <div className="flex items-center space-x-2.5">
                    <img
                      src={col.photoUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100"}
                      alt=""
                      className="w-9 h-9 rounded-full object-cover border border-emerald-500"
                    />
                    <div>
                      <h5 className="font-bold text-slate-800 dark:text-slate-200">{col.user?.name}</h5>
                      <span className="text-[10px] text-slate-400 font-mono">{col.companyIdNumber} • {col.vehicle?.nameEn || "Van"}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-bold text-amber-500">⭐ {col.ratingAvg}</span>
                    <span className="text-[10px] text-slate-400 block">{col.totalPickups} {lang === "bn" ? "টি পিকআপ" : "pickups"}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
    </AuthGuard>
  );
}
