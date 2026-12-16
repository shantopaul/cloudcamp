"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import UniformBadgePreview from "@/components/UniformBadgePreview";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore } from "@/lib/store";
import { getUniformMeta, deriveUniformCode } from "@/lib/uniform";
import { QRCodeSVG } from "qrcode.react";
import {
  ShieldCheck,
  Printer,
  Recycle,
  ExternalLink,
  Shirt,
  CheckCircle2,
} from "lucide-react";

export default function CollectorIdCardPage() {
  const { lang } = useTranslation();
  const { userId, authenticated } = useAppStore();

  const [collector, setCollector] = useState<any>(null);

  useEffect(() => {
    if (!authenticated) return;
    fetch("/api/collector/route")
      .then((res) => res.json())
      .then((data) => {
        if (data.collector) setCollector(data.collector);
      })
      .catch(() => {});
  }, [userId, authenticated]);

  const handlePrint = () => {
    if (typeof window !== "undefined") window.print();
  };

  const companyId = collector?.companyIdNumber || "BG-COL-001";
  const uniformCode = deriveUniformCode(companyId, collector?.uniformCode);
  const uniformColor = collector?.uniformColor || "emerald";
  const uniformIssued = collector?.uniformIssued ?? true;
  const meta = getUniformMeta(uniformColor);
  const collectorName = collector?.user?.name || "Karim Mia (করিম মিয়া)";

  const verifyUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/verify/${uniformCode}`
      : `https://bhangari.shantopaul.com/verify/${uniformCode}`;

  return (
    <AuthGuard allowedRoles={["COLLECTOR", "ADMIN"]} titleEn="Collector Uniform & ID" titleBn="সংগ্রাহক ইউনিফর্ম ও আইডি">
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 space-y-6">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold border border-emerald-200 dark:border-emerald-800">
            <Shirt className="w-3.5 h-3.5" />
            <span>
              {lang === "bn"
                ? "ব্র্যান্ড ইউনিফর্ম ও ইউনিক কোড যাচাইকরণ"
                : "Brand-Colored Uniform & Unique Code Verification"}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {lang === "bn"
              ? "অফিসিয়াল ব্র্যান্ড ইউনিফর্ম ও ডিজিটাল পরিচয়পত্র"
              : "Official Brand Uniform & Digital ID Card"}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === "bn"
              ? "দোরগোড়ায় গৃহস্থ ও নিরাপত্তা প্রহরীকে ব্র্যান্ড রঙের পোশাক, ইউনিক কোড ও কিউআর প্রদর্শন করুন"
              : "Show brand-colored uniform dress, printed unique code, and scannable QR to households & building guards"}
          </p>
        </div>

        {/* Interactive Brand-Colored Dress / Uniform Preview with Printed Unique Code */}
        <UniformBadgePreview
          companyIdNumber={companyId}
          uniformCode={uniformCode}
          uniformColor={uniformColor}
          collectorName={collectorName}
          uniformIssued={uniformIssued}
          lang={lang}
        />

        {/* Printable Official ID Card matched to Brand Uniform Color */}
        <div
          className={`max-w-md mx-auto bg-white text-slate-900 border-2 ${meta.borderClass} rounded-3xl overflow-hidden shadow-2xl transition-all`}
        >
          {/* Card Top Brand Ribbon */}
          <div
            className={`p-4 bg-gradient-to-r ${meta.gradientClass} text-white flex items-center justify-between`}
          >
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                <Recycle className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-black text-sm tracking-tight text-white block">
                  {lang === "bn" ? "ভাঙারি" : "Bhangari"}
                </span>
                <span className="text-[9px] text-white/85 uppercase tracking-wider block -mt-0.5">
                  Circular Waste Ltd.
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[9px] bg-black/25 px-2 py-0.5 rounded font-mono font-bold block">
                UNIFORM: {uniformCode}
              </span>
              <span className="text-[10px] text-white/90 font-mono mt-0.5 block">
                ID: {companyId}
              </span>
            </div>
          </div>

          {/* Photo & Details */}
          <div className="p-6 text-center space-y-4">
            <div className="relative inline-block mx-auto">
              <img
                src={
                  collector?.photoUrl ||
                  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200"
                }
                alt="Collector portrait"
                className={`w-24 h-24 rounded-2xl object-cover border-4 ${meta.borderClass} shadow-md mx-auto`}
              />
              <div
                className="absolute -bottom-2 -right-2 text-white rounded-full p-1 shadow-md"
                style={{ backgroundColor: meta.primaryHex }}
              >
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">{collectorName}</h2>
              <span className="inline-flex items-center space-x-1 mt-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {lang === "bn"
                    ? "সনদপ্রাপ্ত অফিসিয়াল সংগ্রাহক"
                    : "Authenticated Official Collector"}
                </span>
              </span>
            </div>

            {/* Prominent Brand Uniform Strip inside ID Card */}
            <div className="p-3 rounded-xl bg-slate-900 text-white flex items-center justify-between text-left">
              <div className="flex items-center space-x-2.5">
                <span
                  className="w-8 h-8 rounded-lg border-2 border-white/80 shrink-0 shadow-sm"
                  style={{ backgroundColor: meta.primaryHex }}
                />
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 block">
                    {lang === "bn" ? "নির্ধারিত ব্র্যান্ড পোশাক" : "Assigned Brand Dress"}
                  </span>
                  <span className="text-xs font-bold text-white">
                    {lang === "bn" ? meta.nameBn : meta.nameEn}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[9px] uppercase tracking-wider text-slate-400 block">
                  {lang === "bn" ? "ইউনিক কোড" : "Unique Code"}
                </span>
                <span className="font-mono font-black text-sm text-lime-300 tracking-wider">
                  {uniformCode}
                </span>
              </div>
            </div>

            {/* Quick Metadata */}
            <div className="grid grid-cols-2 gap-2 text-left text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div>
                <span className="text-slate-400 text-[10px] block">
                  {lang === "bn" ? "কোম্পানি আইডি:" : "Company ID:"}
                </span>
                <span className="font-mono font-bold text-slate-800">{companyId}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">
                  {lang === "bn" ? "রেটিং ও বিশ্বাসযোগ্যতা:" : "Rating:"}
                </span>
                <span className="font-bold text-amber-600">
                  ⭐ {collector?.ratingAvg || 4.8} / 5.0
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">
                  {lang === "bn" ? "নিযুক্ত যান:" : "Vehicle:"}
                </span>
                <span className="font-medium text-slate-800">
                  {collector?.vehicle?.nameEn || "Eco Rickshaw Van"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">
                  {lang === "bn" ? "ইউনিফর্ম স্ট্যাটাস:" : "Uniform Status:"}
                </span>
                <span className="font-bold text-emerald-700">
                  {uniformIssued
                    ? lang === "bn"
                      ? "ইস্যুকৃত ও সক্রিয়"
                      : "Issued & Active"
                    : lang === "bn"
                    ? "অপেক্ষমাণ"
                    : "Pending"}
                </span>
              </div>
            </div>

            {/* Verification QR Code Box */}
            <div className="pt-2 border-t border-dashed border-slate-200 text-center space-y-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                {lang === "bn"
                  ? "ক্যামেরা দিয়ে স্ক্যান করে পোশাক ও কোড যাচাই করুন"
                  : "Scan to Verify Uniform & Unique Code"}
              </span>

              <div className="p-3 bg-white rounded-xl border border-slate-200 inline-block mx-auto shadow-inner">
                <QRCodeSVG value={verifyUrl} size={130} />
              </div>

              <p className="text-[10px] text-slate-400 max-w-xs mx-auto">
                {lang === "bn"
                  ? "যেকোনো স্মার্টফোন ক্যামেরায় স্ক্যান করে সংগ্রাহকের ছবি, ব্র্যান্ড পোশাকের রঙ ও ইউনিক কোড যাচাই করা যাবে।"
                  : "Anyone can scan this QR without logging in to verify collector photo, brand uniform color, and printed unique code."}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
          <button
            onClick={handlePrint}
            className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition-colors shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>
              {lang === "bn" ? "ইউনিফর্ম ও আইডি প্রিন্ট করুন" : "Print Uniform & ID Card"}
            </span>
          </button>

          <Link
            href={`/verify/${uniformCode}`}
            target="_blank"
            className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-sm"
          >
            <ExternalLink className="w-4 h-4" />
            <span>
              {lang === "bn" ? "পাবলিক যাচাই পেজ দেখুন" : "Open Public Verify Page"}
            </span>
          </Link>
        </div>
      </main>
    </div>
    </AuthGuard>
  );
}
