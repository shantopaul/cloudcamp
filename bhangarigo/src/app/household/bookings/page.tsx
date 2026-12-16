"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import StatusBadge from "@/components/StatusBadge";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore } from "@/lib/store";
import { Clock, PlusCircle, ArrowRight, Calendar, Package } from "lucide-react";

export default function BookingsListPage() {
  const { lang } = useTranslation();
  const { userId, authenticated } = useAppStore();
  const [pickups, setPickups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authenticated) return;
    fetch("/api/pickups")
      .then((res) => res.json())
      .then((data) => {
        setPickups(data.pickups || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [userId, authenticated]);

  return (
    <AuthGuard allowedRoles={["HOUSEHOLD", "ADMIN"]} titleEn="My Pickup Bookings" titleBn="আমার বুকিং">
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {lang === "bn" ? "আমার সকল পিকআপ বুকিং" : "My Pickup Bookings"}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {lang === "bn" ? "সংগ্রহের অগ্রগতি ও ডিজিটাল রসিদ দেখুন" : "Track collection progress and digital receipts"}
            </p>
          </div>

          <Link
            href="/household/new-pickup"
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{lang === "bn" ? "নতুন বুকিং" : "New Booking"}</span>
          </Link>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">
            {lang === "bn" ? "লোড হচ্ছে..." : "Loading bookings..."}
          </div>
        ) : pickups.length === 0 ? (
          <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900">
            <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300">
              {lang === "bn" ? "কোনো বুকিং খুঁজে পাওয়া যায়নি" : "No bookings found"}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {lang === "bn" ? "আপনার বাসার পুরাতন ভাঙারি বিক্রি করতে এখনই একটি ফ্রি পিকআপ বুক করুন।" : "Book a doorstep pickup to recycle your household scrap."}
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {pickups.map((p) => (
              <Link
                key={p.id}
                href={`/household/bookings/${p.id}`}
                className="block p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500 hover:shadow-md transition-all group"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <StatusBadge status={p.status} />
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        #{p.id.slice(-6).toUpperCase()}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{new Date(p.slotDate).toLocaleDateString()}</span>
                      <span>•</span>
                      <span className="text-slate-600 dark:text-slate-400">
                        {lang === "bn"
                          ? (p.slotId === "morning" ? "সকাল ৯-১১" : p.slotId === "midday" ? "সকাল ১১-১" : "বিকাল ৩-৫")
                          : (p.slotId === "morning" ? "9:00 - 11:00 AM" : p.slotId === "midday" ? "11:00 AM - 1:00 PM" : "3:00 - 5:00 PM")}
                      </span>
                    </div>

                    <div className="text-xs text-slate-500">
                      {p.items?.map((it: any) => `${lang === "bn" ? (it.category?.nameBn || it.category?.nameEn) : (it.category?.nameEn || it.category?.nameBn)} (~${it.estimatedKg}kg)`).join(", ")}
                    </div>
                  </div>

                  <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100 dark:border-slate-800">
                    <div>
                      {p.finalAmount ? (
                        <div>
                          <span className="text-[10px] text-slate-400 block">{lang === "bn" ? "পরিশোধিত মূল্য:" : "Paid:"}</span>
                          <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                            ৳{p.finalAmount}
                          </span>
                        </div>
                      ) : (
                        <div>
                          <span className="text-[10px] text-slate-400 block">{lang === "bn" ? "সম্ভাব্য মূল্য:" : "Est. Range:"}</span>
                          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                            ৳{p.estimatedAmount || 0}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform flex items-center space-x-1 mt-1">
                      <span>{lang === "bn" ? "বিস্তারিত দেখুন" : "View Details"}</span>
                      <ArrowRight className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
    </AuthGuard>
  );
}
