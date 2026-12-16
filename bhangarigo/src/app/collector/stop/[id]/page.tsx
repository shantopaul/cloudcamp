"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import ReceiptView from "@/components/ReceiptView";
import StatusBadge from "@/components/StatusBadge";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore } from "@/lib/store";
import {
  KeyRound,
  Scale,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  DollarSign,
  ShieldCheck,
  Check,
  Ban,
  Clock,
  Phone,
  MapPin,
} from "lucide-react";

function CollectorStopContent() {
  const params = useParams();
  const router = useRouter();
  const { lang } = useTranslation();
  const { userId } = useAppStore();

  const stopId = params.id as string;
  const [pickup, setPickup] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Doorstep verification code input
  const [codeInput, setCodeInput] = useState("");
  const [codeVerified, setCodeVerified] = useState(false);
  const [codeError, setCodeError] = useState("");

  // Scale weights state: item id -> scale weight
  const [scaleWeights, setScaleWeights] = useState<Record<string, number>>({});
  const [rejectedItems, setRejectedItems] = useState<Record<string, { rejected: boolean; reason: string }>>({});

  // Submitting
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [collectedSuccess, setCollectedSuccess] = useState(false);

  useEffect(() => {
    fetch(`/api/pickups/${stopId}`, {
      headers: { "x-user-id": userId },
    })
      .then((res) => res.json())
      .then((data) => {
        setPickup(data);
        if (data.codeVerified || data.status === "COLLECTED" || data.status === "PAID") {
          setCodeVerified(true);
        }

        // Initialize scale weights with estimated kg
        const initialWeights: Record<string, number> = {};
        data.items?.forEach((it: any) => {
          initialWeights[it.id] = it.finalKg ?? it.estimatedKg ?? 5;
        });
        setScaleWeights(initialWeights);

        if (data.status === "COLLECTED" || data.status === "PAID") {
          setCollectedSuccess(true);
        }

        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [stopId, userId]);

  // Code verification handler
  const handleVerifyCode = () => {
    setCodeError("");
    if (!codeInput) {
      setCodeError(lang === "bn" ? "অনুগ্রহ করে গৃহস্থের ৬-ডিজিটের কোড লিখুন" : "Enter 6-digit code");
      return;
    }

    if (codeInput.trim() === pickup.verificationCode) {
      setCodeVerified(true);
    } else {
      setCodeError(lang === "bn" ? "ভুল কোড! গৃহস্থের স্ক্রিন থেকে কোডটি মেলান" : "Invalid code. Match with household screen.");
    }
  };

  // Compute live read-only total
  const computeLiveTotal = () => {
    if (!pickup?.items) return 0;
    let total = 0;
    for (const item of pickup.items) {
      if (rejectedItems[item.id]?.rejected || item.isDonation) continue;
      const weight = Number(scaleWeights[item.id]) || 0;
      const rate = item.estimatedRate || 20;
      total += weight * rate;
    }
    return Math.round(total * 10) / 10;
  };

  // Submit weights and complete collection
  const handleSubmitWeighing = async () => {
    setIsSubmitting(true);
    try {
      const itemsPayload = pickup.items.map((it: any) => ({
        itemId: it.id,
        finalKg: Number(scaleWeights[it.id]) || 0,
        rejected: rejectedItems[it.id]?.rejected || false,
        rejectReason: rejectedItems[it.id]?.reason || null,
      }));

      const res = await fetch(`/api/pickups/${stopId}/collect`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId,
        },
        body: JSON.stringify({
          verificationCode: pickup.verificationCode,
          items: itemsPayload,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setCollectedSuccess(true);
        setPickup(data.pickup);
      } else {
        alert(data.error || "Weighing submission failed");
      }
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <div className="p-12 text-center text-xs text-slate-400">লোড হচ্ছে...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/collector"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === "bn" ? "আজকের রুটে ফিরে যান" : "Back to Route"}</span>
          </Link>

          <StatusBadge status={pickup.status} />
        </div>

        {/* Stop Header Information */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              {pickup.user?.name || "Household Customer"}
            </h1>
            <span className="font-mono text-xs text-slate-400 font-bold">
              #{pickup.id.slice(-6).toUpperCase()}
            </span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center space-x-1.5">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{pickup.addressText}</span>
          </p>

          <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center space-x-1.5">
            <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{pickup.user?.phone}</span>
          </p>
        </div>

        {/* STEP 1: DOORSTEP VERIFICATION CODE */}
        {!codeVerified ? (
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-emerald-500 shadow-md space-y-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 rounded-xl">
                <KeyRound className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  {lang === "bn" ? "১. দোরগোড়ায় ওটিপি যাচাই (ম্যান্ডেটরি)" : "1. Doorstep Verification OTP"}
                </h3>
                <p className="text-xs text-slate-500">
                  {lang === "bn"
                    ? "গৃহস্থের মোবাইল স্ক্রিন থেকে ৬-সংখ্যার কোডটি প্রবেশ করিয়ে ওজন শুরু করুন।"
                    : "Enter the 6-digit code shown on the household customer's screen to unlock scale weighing."}
                </p>
              </div>
            </div>

            <div className="max-w-xs space-y-2">
              <input
                type="text"
                maxLength={6}
                placeholder="6-digit code (e.g. 719342)"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                className="w-full text-center text-2xl font-mono font-bold tracking-widest p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />

              {codeError && (
                <p className="text-xs text-rose-500 font-medium text-center">{codeError}</p>
              )}

              <button
                type="button"
                onClick={handleVerifyCode}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center space-x-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{lang === "bn" ? "কোড যাচাই করুন ও ওজন আনলক করুন" : "Verify Code & Unlock Scale"}</span>
              </button>
            </div>
          </div>
        ) : !collectedSuccess ? (
          /* STEP 2: DIGITAL SCALE WEIGHING */
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 rounded-xl">
                    <Scale className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">
                      {lang === "bn" ? "২. ডিজিটাল স্কেলের পাঠ অনুযায়ী ওজন এন্ট্রি" : "2. Digital Scale Measurements"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {lang === "bn"
                        ? "দর অপরিবর্তনশীল ও লক করা। আপনি শুধুমাত্র স্কেলের প্রকৃত ওজন প্রবেশ করাবেন।"
                        : "Rates are strictly locked and read-only. Enter measured scale weights."}
                    </p>
                  </div>
                </div>

                <div className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg">
                  {lang === "bn" ? "✓ ওটিপি যাচাইকৃত" : "✓ OTP Verified"}
                </div>
              </div>

              {/* Items Weighing Inputs */}
              <div className="space-y-3.5">
                {pickup.items?.map((item: any) => {
                  const isRejected = rejectedItems[item.id]?.rejected;
                  const rate = item.estimatedRate || 20;
                  const weight = Number(scaleWeights[item.id]) || 0;
                  const itemTotal = isRejected || item.isDonation ? 0 : Math.round(weight * rate * 10) / 10;

                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-xl border transition-all ${
                        isRejected
                          ? "bg-rose-50/60 dark:bg-rose-950/30 border-rose-200 opacity-75"
                          : "bg-slate-50/50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center space-x-2.5">
                          <span className="text-2xl">{item.category.icon}</span>
                          <div>
                            <div className="font-bold text-xs text-slate-800 dark:text-slate-200 flex items-center space-x-2">
                              <span>{lang === "bn" ? item.category.nameBn : item.category.nameEn}</span>
                              <span className="text-[10px] font-semibold bg-slate-200 dark:bg-slate-700 text-slate-600 px-1.5 py-0.2 rounded">
                                {lang === "bn" ? "গ্রেড " : "Grade "}{item.qualityGrade}
                              </span>
                              {item.isDonation && (
                                <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded">
                                  {lang === "bn" ? "দান" : "DONATION"}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-500">
                              {lang === "bn"
                                ? `লকড রেট: ৳${rate}/কেজি • আনুমানিক ছিল: ~${item.estimatedKg} কেজি`
                                : `Locked rate: ৳${rate}/kg • Estimated: ~${item.estimatedKg} kg`}
                            </span>
                          </div>
                        </div>

                        {/* Digital scale weight input */}
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center space-x-1.5">
                            <span className="text-xs text-slate-500 font-medium">{lang === "bn" ? "স্কেল পাঠ:" : "Scale reading:"}</span>
                            <input
                              type="number"
                              step="0.1"
                              min="0"
                              disabled={isRejected}
                              value={scaleWeights[item.id] ?? ""}
                              onChange={(e) =>
                                setScaleWeights((prev) => ({
                                  ...prev,
                                  [item.id]: Number(e.target.value),
                                }))
                              }
                              className="w-20 text-center font-bold font-mono text-sm p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                            />
                            <span className="text-xs text-slate-400">{lang === "bn" ? "কেজি" : "kg"}</span>
                          </div>

                          <div className="w-24 text-right">
                            <span className="text-xs text-slate-400 block">{lang === "bn" ? "হিসাবকৃত:" : "Amount:"}</span>
                            <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                              {item.isDonation ? (lang === "bn" ? "৳০ (দান)" : "৳0 (Donated)") : `৳${itemTotal}`}
                            </span>
                          </div>

                          {/* Reject Item button */}
                          <button
                            type="button"
                            onClick={() =>
                              setRejectedItems((prev) => ({
                                ...prev,
                                [item.id]: {
                                  rejected: !prev[item.id]?.rejected,
                                  reason: prev[item.id]?.rejected ? "" : "বিপজ্জনক বা অনুপযুক্ত কোয়ালিটি",
                                },
                              }))
                            }
                            className={`p-2 rounded-lg text-xs font-semibold transition-colors ${
                              isRejected
                                ? "bg-rose-600 text-white"
                                : "text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            }`}
                            title="Reject item if hazardous or unrecyclable"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {isRejected && (
                        <div className="mt-2 text-[11px] text-rose-600 font-medium">
                          ⚠️ আইটেমটি প্রত্যাখ্যান করা হয়েছে (কারণ: বিপজ্জনক বা অনুপযুক্ত অবস্থা)
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Live Read-Only Price Footer */}
              <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 block">
                    {lang === "bn" ? "মোট প্রদেয় মূল্য (স্বয়ংক্রিয়ভাবে হিসাবকৃত, অপরিবর্তনশীল)" : "Total Calculated Amount (Immutable):"}
                  </span>
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                    ৳{computeLiveTotal().toLocaleString()}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmitWeighing}
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-1.5 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubmitting ? (lang === "bn" ? "সংরক্ষণ হচ্ছে..." : "Saving...") : (lang === "bn" ? "ওজন নিশ্চিত ও নগদ পরিশোধ" : "Confirm Weights & Cash Paid")}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* STEP 3: DIGITAL RECEIPT */
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 text-xs text-emerald-800 dark:text-emerald-300 flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span className="font-semibold">
                {lang === "bn"
                  ? "পিকআপ সফলভাবে সম্পন্ন হয়েছে ও নগদ টাকা পরিশোধ হিসেবে রেকর্ড হয়েছে!"
                  : "Pickup successfully weighed and recorded as paid!"}
              </span>
            </div>

            <ReceiptView
              pickupId={pickup.id}
              date={pickup.slotDate}
              householdName={pickup.user?.name || "Customer"}
              address={pickup.addressText}
              collectorName="Karim Mia"
              collectorCompanyId="BG-COL-001"
              rateVersionNumber={pickup.rateVersion?.version || 1}
              items={pickup.items.map((it: any) => ({
                categoryNameEn: it.category.nameEn,
                categoryNameBn: it.category.nameBn,
                icon: it.category.icon,
                qualityGrade: it.qualityGrade,
                finalKg: it.finalKg ?? scaleWeights[it.id],
                estimatedKg: it.estimatedKg,
                finalRate: it.finalRate ?? it.estimatedRate,
                estimatedRate: it.estimatedRate,
                finalAmount: it.finalAmount,
                isDonation: it.isDonation,
              }))}
              totalAmount={pickup.finalAmount || computeLiveTotal()}
              paidAt={new Date().toISOString()}
            />

            <div className="text-center">
              <Link
                href="/collector"
                className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-xl bg-slate-800 text-white text-xs font-bold hover:bg-slate-900 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{lang === "bn" ? "পরবর্তী স্টপে যান" : "Proceed to Next Stop"}</span>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function CollectorStopPage() {
  return (
    <AuthGuard allowedRoles={["COLLECTOR", "ADMIN"]} titleEn="Doorstep Weighing" titleBn="দোরগোড়ায় ওজন">
      <Suspense fallback={<div className="p-12 text-center text-xs text-slate-400">লোড হচ্ছে...</div>}>
        <CollectorStopContent />
      </Suspense>
    </AuthGuard>
  );
}
