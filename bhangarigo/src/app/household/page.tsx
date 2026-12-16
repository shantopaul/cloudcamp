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
  Recycle,
  PlusCircle,
  Clock,
  ArrowRight,
  Users,
  Building,
  Receipt,
  Sparkles,
  MapPin,
} from "lucide-react";

export default function HouseholdDashboard() {
  const { lang } = useTranslation();
  const { userId, authenticated, user } = useAppStore();

  const [pickups, setPickups] = useState<any[]>([]);
  const [personalImpact, setPersonalImpact] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authenticated) return;
    // Fetch personal impact
    fetch("/api/impact?scope=personal")
      .then((res) => res.json())
      .then((data) => setPersonalImpact(data))
      .catch(() => {});

    // Fetch user pickups
    fetch("/api/pickups")
      .then((res) => res.json())
      .then((data) => {
        setPickups(data.pickups || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [userId, authenticated]);

  return (
    <AuthGuard allowedRoles={["HOUSEHOLD", "ADMIN"]} titleEn="Household Portal" titleBn="গৃহস্থ প্যানেল">
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded">
              {lang === "bn" ? "গৃহস্থ ড্যাশবোর্ড" : "Household Dashboard"}
            </span>
            <h1 className="text-xl sm:text-2xl font-bold mt-1 text-white">
              {lang === "bn" ? `স্বাগতম, ${user?.name || "সাদিয়া বেগম"}!` : `Welcome back, ${user?.name || "Household User"}!`}
            </h1>
            <p className="text-xs text-emerald-100 mt-0.5 flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>House 42, Road 9/A, Dhanmondi, Dhaka</span>
            </p>
          </div>

          <Link
            href="/household/new-pickup"
            className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-white text-emerald-700 hover:bg-emerald-50 font-bold text-xs shadow-md transition-all shrink-0 hover:scale-102"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{lang === "bn" ? "নতুন ভাঙারি পিকআপ বুক করুন" : "Book Scrap Pickup"}</span>
          </Link>
        </div>

        {/* Personal Impact Snapshot */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-3">
            {lang === "bn" ? "আপনার ব্যক্তিগত পুনর্ব্যবহার ও কার্বন সাশ্রয়" : "Your Lifetime Recycling & Carbon Savings"}
          </h3>
          <ImpactCounter
            compact
            totalKg={personalImpact?.totalKg || 18.5}
            co2eSavedKg={personalImpact?.co2eSavedKg || 48.2}
          />
        </div>

        {/* Quick Action Navigation Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/household/new-pickup"
            className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 hover:border-emerald-400 transition-all flex items-center space-x-3"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Recycle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                {lang === "bn" ? "পিকআপ বুকিং" : "Book Pickup"}
              </h4>
              <p className="text-[11px] text-slate-500">
                {lang === "bn" ? "ছবি দিয়ে এআই ভিশন বিশ্লেষণ" : "Photo AI scrap inspection"}
              </p>
            </div>
          </Link>

          <Link
            href="/household/invite"
            className="p-4 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/30 hover:border-purple-400 transition-all flex items-center space-x-3"
          >
            <div className="w-10 h-10 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                {lang === "bn" ? "প্রতিবেশী বান্ডিল" : "Neighbor Bundle"}
              </h4>
              <p className="text-[11px] text-slate-500">
                {lang === "bn" ? "একসাথে বুকিং করে গাড়ি ডাকুন" : "Reach threshold together"}
              </p>
            </div>
          </Link>

          <Link
            href="/household/building"
            className="p-4 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/30 hover:border-blue-400 transition-all flex items-center space-x-3"
          >
            <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                {lang === "bn" ? "অ্যাপার্টমেন্ট গ্রুপ" : "Building Group"}
              </h4>
              <p className="text-[11px] text-slate-500">
                {lang === "bn" ? "গ্রিন হাইটস অ্যাপার্টমেন্ট" : "Green Heights Group"}
              </p>
            </div>
          </Link>
        </div>

        {/* Active & Recent Bookings List */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center space-x-2">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>{lang === "bn" ? "আমার বুকিং ইতিহাস ও স্ট্যাটাস" : "My Bookings & Collection Status"}</span>
            </h3>

            <Link
              href="/household/bookings"
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center space-x-1"
            >
              <span>{lang === "bn" ? "সবগুলো দেখুন" : "View All"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400 text-xs">{lang === "bn" ? "লোড হচ্ছে..." : "Loading bookings..."}</div>
          ) : pickups.length === 0 ? (
            <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <Recycle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">{lang === "bn" ? "এখনো কোনো বুকিং নেই।" : "No pickups booked yet."}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pickups.slice(0, 4).map((p) => (
                <Link
                  key={p.id}
                  href={`/household/bookings/${p.id}`}
                  className="block p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-400 bg-slate-50/50 dark:bg-slate-800/40 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <StatusBadge status={p.status} />
                        <span className="text-xs font-mono font-medium text-slate-500">
                          #{p.id.slice(-6).toUpperCase()}
                        </span>
                      </div>

                      <div className="mt-2 text-xs text-slate-700 dark:text-slate-300 font-medium">
                        {new Date(p.slotDate).toLocaleDateString()} • {p.slotId === "morning" ? (lang === "bn" ? "সকাল ৯-১১" : "Morning 9-11 AM") : p.slotId === "midday" ? (lang === "bn" ? "সকাল ১১-১" : "Midday 11 AM - 1 PM") : (lang === "bn" ? "বিকাল ৩-৫" : "Afternoon 3-5 PM")}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {p.items?.map((it: any) => lang === "bn" ? (it.category?.nameBn || it.category?.nameEn) : (it.category?.nameEn || it.category?.nameBn)).join(", ")}
                      </div>
                    </div>

                    <div className="sm:text-right">
                      {p.finalAmount ? (
                        <div>
                          <span className="text-[11px] text-slate-400 block">{lang === "bn" ? "চূড়ান্ত মূল্য:" : "Final Paid:"}</span>
                          <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                            ৳{p.finalAmount}
                          </span>
                        </div>
                      ) : (
                        <div>
                          <span className="text-[11px] text-slate-400 block">{lang === "bn" ? "সম্ভাব্য মূল্য:" : "Est. Range:"}</span>
                          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                            ৳{p.estimatedAmount || 0}
                          </span>
                        </div>
                      )}

                      {p.verificationCode && (
                        <span className="inline-block mt-1 text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded font-mono">
                          OTP: {p.verificationCode}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
    </AuthGuard>
  );
}
