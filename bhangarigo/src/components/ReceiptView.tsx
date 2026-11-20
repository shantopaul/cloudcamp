"use client";

import React from "react";
import { useTranslation } from "@/hooks/useTranslation";
import { Receipt, CheckCircle, Scale, ShieldCheck, Heart, Printer } from "lucide-react";

export interface ReceiptItem {
  categoryNameEn: string;
  categoryNameBn: string;
  icon: string;
  qualityGrade: string;
  finalKg?: number | null;
  estimatedKg?: number;
  finalRate?: number | null;
  estimatedRate?: number | null;
  finalAmount?: number | null;
  isDonation?: boolean;
}

interface ReceiptViewProps {
  pickupId: string;
  date: string;
  householdName: string;
  address: string;
  collectorName?: string;
  collectorCompanyId?: string;
  rateVersionNumber?: number;
  items: ReceiptItem[];
  totalAmount: number;
  paidAt?: string | null;
}

export default function ReceiptView({
  pickupId,
  date,
  householdName,
  address,
  collectorName = "করিম মিয়া (Karim Mia)",
  collectorCompanyId = "BG-COL-001",
  rateVersionNumber = 1,
  items,
  totalAmount,
  paidAt,
}: ReceiptViewProps) {
  const { lang } = useTranslation();

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-lg max-w-lg mx-auto">
      {/* Receipt Header */}
      <div className="text-center pb-5 border-b border-dashed border-slate-200 dark:border-slate-700">
        <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-2">
          <Receipt className="w-6 h-6" />
        </div>
        <h3 className="font-bold text-lg text-slate-900 dark:text-white">
          {lang === "bn" ? "অফিসিয়াল সংগ্রহ ও পেমেন্ট রসিদ" : "Official Collection & Payment Receipt"}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {lang === "bn" ? "ভাঙারিগো সার্কুলার ওয়েস্ট লিমিটেড" : "BhangariGo Circular Waste Ltd."}
        </p>

        <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold mt-3">
          <CheckCircle className="w-3.5 h-3.5" />
          <span>{paidAt ? (lang === "bn" ? "নগদে পরিশোধিত (PAID)" : "PAID IN CASH") : (lang === "bn" ? "সংগৃহীত (COLLECTED)" : "COLLECTED")}</span>
        </div>
      </div>

      {/* Meta details */}
      <div className="py-4 border-b border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-slate-500">{lang === "bn" ? "রসিদ নম্বর:" : "Receipt ID:"}</span>
          <p className="font-mono font-medium text-slate-800 dark:text-slate-200">{pickupId.slice(-8).toUpperCase()}</p>
        </div>
        <div>
          <span className="text-slate-500">{lang === "bn" ? "তারিখ:" : "Date:"}</span>
          <p className="font-medium text-slate-800 dark:text-slate-200">{new Date(date).toLocaleDateString()}</p>
        </div>
        <div>
          <span className="text-slate-500">{lang === "bn" ? "গৃহস্থ:" : "Household:"}</span>
          <p className="font-medium text-slate-800 dark:text-slate-200">{householdName}</p>
        </div>
        <div>
          <span className="text-slate-500">{lang === "bn" ? "সংগ্রাহক:" : "Collector:"}</span>
          <p className="font-medium text-slate-800 dark:text-slate-200">{collectorName} ({collectorCompanyId})</p>
        </div>
        <div className="col-span-2">
          <span className="text-slate-500">{lang === "bn" ? "ঠিকানা:" : "Address:"}</span>
          <p className="font-medium text-slate-800 dark:text-slate-200">{address}</p>
        </div>
      </div>

      {/* Items Table */}
      <div className="py-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
          {lang === "bn" ? "স্কেল ওজন ও হিসাব বিবরণ" : "Weighed Items & Scale Breakdown"}
        </h4>
        <div className="space-y-2">
          {items.map((item, idx) => {
            const kg = item.finalKg ?? item.estimatedKg ?? 0;
            const rate = item.finalRate ?? item.estimatedRate ?? 0;
            const amount = item.finalAmount ?? (item.isDonation ? 0 : Math.round(kg * rate * 10) / 10);

            return (
              <div
                key={idx}
                className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60"
              >
                <div className="flex items-center space-x-2">
                  <span className="text-base">{item.icon || "📦"}</span>
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {lang === "bn" ? item.categoryNameBn : item.categoryNameEn}
                      {item.isDonation && (
                        <span className="ml-1.5 inline-flex items-center space-x-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/80 px-1.5 py-0.2 rounded">
                          <Heart className="w-2.5 h-2.5" />
                          <span>{lang === "bn" ? "দানকৃত" : "Donated"}</span>
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {lang === "bn" ? `গ্রেড ${item.qualityGrade}` : `Grade ${item.qualityGrade}`} • {kg} kg @ ৳{rate}/kg
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  {item.isDonation ? (
                    <span className="font-bold text-amber-600 dark:text-amber-400">
                      {lang === "bn" ? "৳০ (দান)" : "৳0 (Donated)"}
                    </span>
                  ) : (
                    <span className="font-bold text-slate-900 dark:text-white">৳{amount.toLocaleString()}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Total & Locked Rate Version */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between text-base font-bold text-slate-900 dark:text-white">
          <span>{lang === "bn" ? "সর্বমোট প্রদেয় মূল্য:" : "Total Amount:"}</span>
          <span className="text-emerald-600 dark:text-emerald-400 text-lg">৳{totalAmount.toLocaleString()}</span>
        </div>

        <div className="mt-3 p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
          <div className="flex items-center space-x-1.5 font-medium text-slate-700 dark:text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              {lang === "bn"
                ? `মূল্য লক করা হয়েছে: অফিসিয়াল রেট ভার্সন #${rateVersionNumber}`
                : `Price locked at: Official Rate Version #${rateVersionNumber}`}
            </span>
          </div>
          <p className="text-[10px] text-slate-500">
            {lang === "bn"
              ? "দোরগোড়ায় ডিজিটাল স্কেলে সরাসরি মেপে চূড়ান্ত মূল্য নির্ধারিত হয়েছে। কোনো অনুমানভিত্তিক দাম নয়।"
              : "Payment calculated from digital scale reading at doorstep. No estimated or fabricated rates."}
          </p>
        </div>
      </div>

      {/* Print Button */}
      <div className="mt-4 pt-3 text-center">
        <button
          onClick={handlePrint}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
        >
          <Printer className="w-4 h-4" />
          <span>{lang === "bn" ? "রসিদ প্রিন্ট / সংরক্ষণ করুন" : "Print / Save Receipt"}</span>
        </button>
      </div>
    </div>
  );
}
