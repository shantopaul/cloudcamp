"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import StatusBadge from "@/components/StatusBadge";
import ReceiptView from "@/components/ReceiptView";
import CollectorCard from "@/components/CollectorCard";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore } from "@/lib/store";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  Scale,
  CheckCircle2,
  AlertCircle,
  Truck,
  Users,
  RefreshCw,
} from "lucide-react";

function BookingDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { lang } = useTranslation();
  const { userId } = useAppStore();

  const [pickup, setPickup] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const pickupId = params.id as string;

  useEffect(() => {
    fetch(`/api/pickups/${pickupId}`, {
      headers: { "x-user-id": userId },
    })
      .then((res) => res.json())
      .then((data) => {
        setPickup(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [pickupId, userId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <div className="p-12 text-center text-xs text-slate-400">
          {lang === "bn" ? "লোড হচ্ছে..." : "Loading booking details..."}
        </div>
      </div>
    );
  }

  if (!pickup || pickup.error) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <div className="max-w-md mx-auto my-12 p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-2" />
          <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
            {lang === "bn" ? "বুকিং পাওয়া যায়নি" : "Booking Not Found"}
          </h3>
          <Link
            href="/household/bookings"
            className="inline-block mt-4 text-xs font-semibold text-emerald-600 hover:underline"
          >
            {lang === "bn" ? "বুকিং তালিকায় ফিরে যান" : "Return to Bookings List"}
          </Link>
        </div>
      </div>
    );
  }

  // Lifecycle timeline steps
  const steps = [
    { key: "REQUESTED", labelBn: "অনুরোধ", labelEn: "Requested" },
    { key: "WAITING_NEIGHBORS", labelBn: "প্রতিবেশী অপেক্ষা", labelEn: "Waiting" },
    { key: "CONFIRMED", labelBn: "নিশ্চিত", labelEn: "Confirmed" },
    { key: "COLLECTED", labelBn: "স্কেলে ওজন", labelEn: "Weighed" },
    { key: "PAID", labelBn: "পরিশোধিত", labelEn: "Paid" },
  ];

  const currentIdx = steps.findIndex((s) => s.key === pickup.status);
  const activeStepIdx = currentIdx !== -1 ? currentIdx : 2;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/household/bookings"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === "bn" ? "আমার সকল বুকিং" : "All Bookings"}</span>
          </Link>

          <span className="font-mono text-xs text-slate-400 font-semibold">
            ID: #{pickup.id.slice(-8).toUpperCase()}
          </span>
        </div>

        {/* Status Card & Timeline */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center space-x-2">
                <StatusBadge status={pickup.status} />
                <span className="text-xs text-slate-400 font-medium">
                  {new Date(pickup.createdAt).toLocaleString()}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1.5">
                {lang === "bn" ? "ভাঙারি সংগ্রহ অগ্রগতি" : "Scrap Collection Lifecycle"}
              </h2>
            </div>

            {/* OTP Code Card for doorstep handover */}
            {pickup.verificationCode && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl text-center sm:text-right">
                <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase block">
                  {lang === "bn" ? "দোরগোড়ার ভেরিফিকেশন ওটিপি" : "Doorstep Verification OTP"}
                </span>
                <span className="text-2xl font-mono font-black text-emerald-700 dark:text-emerald-400 tracking-wider">
                  {pickup.verificationCode}
                </span>
              </div>
            )}
          </div>

          {/* Stepper Timeline */}
          <div className="pt-2">
            <div className="grid grid-cols-5 gap-1 text-center">
              {steps.map((st, idx) => {
                const isPassed = idx <= activeStepIdx;
                const isCurrent = idx === activeStepIdx;

                return (
                  <div key={st.key} className="space-y-1.5">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        isPassed
                          ? "bg-emerald-600 dark:bg-emerald-400"
                          : "bg-slate-200 dark:bg-slate-800"
                      } ${isCurrent ? "ring-2 ring-emerald-500/30" : ""}`}
                    />
                    <span
                      className={`text-[10px] sm:text-xs block font-medium truncate ${
                        isPassed
                          ? "text-emerald-700 dark:text-emerald-300 font-bold"
                          : "text-slate-400"
                      }`}
                    >
                      {lang === "bn" ? st.labelBn : st.labelEn}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Assigned Collector Profile (if assigned) */}
        {pickup.collector && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {lang === "bn" ? "নিযুক্ত সনদপ্রাপ্ত মাঠকর্মী (ফেরিওয়ালা)" : "Assigned Field Collector"}
            </h3>
            <CollectorCard
              id={pickup.collector.id}
              name={pickup.collector.user?.name || "করিম মিয়া"}
              companyIdNumber={pickup.collector.companyIdNumber || "BG-COL-001"}
              uniformCode={pickup.collector.uniformCode}
              uniformColor={pickup.collector.uniformColor}
              photoUrl={pickup.collector.photoUrl || pickup.collector.user?.avatarUrl}
              ratingAvg={pickup.collector.ratingAvg || 4.8}
              ratingCount={pickup.collector.ratingCount || 38}
              totalPickups={pickup.collector.totalPickups || 124}
              verified={pickup.collector.verified}
            />
          </div>
        )}

        {/* Digital Receipt (if collected or paid) OR Estimated Items Table */}
        {pickup.status === "COLLECTED" || pickup.status === "PAID" ? (
          <div className="space-y-3">
            <ReceiptView
              pickupId={pickup.id}
              date={pickup.slotDate}
              householdName={pickup.user?.name || "Sadia Begum"}
              address={pickup.addressText}
              collectorName={pickup.collector?.user?.name || "Karim Mia"}
              collectorCompanyId={pickup.collector?.companyIdNumber || "BG-COL-001"}
              rateVersionNumber={pickup.rateVersion?.version || 1}
              items={pickup.items.map((it: any) => ({
                categoryNameEn: it.category.nameEn,
                categoryNameBn: it.category.nameBn,
                icon: it.category.icon,
                qualityGrade: it.qualityGrade,
                finalKg: it.finalKg,
                estimatedKg: it.estimatedKg,
                finalRate: it.finalRate,
                estimatedRate: it.estimatedRate,
                finalAmount: it.finalAmount,
                isDonation: it.isDonation,
              }))}
              totalAmount={pickup.finalAmount || 585.5}
              paidAt={pickup.paidAt}
            />
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {lang === "bn" ? "বুকিংকৃত স্ক্র্যাপ ও সম্ভাব্য হিসাব" : "Requested Scrap & Estimates"}
              </h3>
              <span className="text-xs text-slate-500">
                {lang === "bn" ? `রেট ভার্সন #${pickup.rateVersion?.version || 1}` : `Rate Version #${pickup.rateVersion?.version || 1}`}
              </span>
            </div>

            <div className="space-y-2">
              {pickup.items?.map((it: any) => (
                <div
                  key={it.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs"
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">{it.category.icon}</span>
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {lang === "bn" ? it.category.nameBn : it.category.nameEn}
                        {it.isDonation && (
                          <span className="ml-1.5 text-[10px] text-amber-600 bg-amber-50 px-1 rounded font-bold">
                            {lang === "bn" ? "দান" : "DONATION"}
                          </span>
                        )}
                      </div>
                      <span className="text-slate-500 text-[11px]">
                        ~{it.estimatedKg} {lang === "bn" ? "কেজি" : "kg"} • {lang === "bn" ? "গ্রেড " : "Grade "}{it.qualityGrade}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {it.isDonation ? (lang === "bn" ? "৳০ (দান)" : "৳0 (Donation)") : `~৳${Math.round(it.estimatedKg * (it.estimatedRate || 20))}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500">{lang === "bn" ? "মোট আনুমানিক মূল্য সীমা:" : "Total Expected Range:"}</span>
              <span className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
                ~৳{pickup.estimatedAmount || 0}
              </span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function BookingDetailPage() {
  return (
    <AuthGuard allowedRoles={["HOUSEHOLD", "ADMIN"]} titleEn="Booking & Receipt" titleBn="বুকিং ও রসিদ">
      <Suspense fallback={<div className="p-12 text-center text-xs text-slate-400">Loading booking...</div>}>
        <BookingDetailContent />
      </Suspense>
    </AuthGuard>
  );
}
