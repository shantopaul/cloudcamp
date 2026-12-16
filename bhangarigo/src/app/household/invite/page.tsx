"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import { useTranslation } from "@/hooks/useTranslation";
import { QRCodeSVG } from "qrcode.react";
import {
  Users,
  Share2,
  Copy,
  Check,
  QrCode,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
} from "lucide-react";

export default function NeighborInvitePage() {
  const { lang } = useTranslation();
  const [copied, setCopied] = useState(false);

  const inviteLink = typeof window !== "undefined"
    ? `${window.location.origin}/household/new-pickup?zone=dhanmondi&ref=neighbor`
    : "https://bhangari.shantopaul.com/household/new-pickup?zone=dhanmondi";

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <AuthGuard allowedRoles={["HOUSEHOLD", "ADMIN"]} titleEn="Neighbor Bundling" titleBn="প্রতিবেশী বান্ডিলিং">
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 rounded-full flex items-center justify-center mx-auto mb-2">
            <Users className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {lang === "bn" ? "প্রতিবেশী বান্ডিলিং ও যৌথ ডিসপ্যাচ" : "Neighbor Bundling & Collective Dispatch"}
          </h1>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {lang === "bn"
              ? "অল্প ভাঙারির জন্য একা গাড়ি আসে না। পাশের বাড়ির প্রতিবেশীকে সাথে নিয়ে ৩টি পরিবার বা ৫০ কেজি পূর্ণ করলেই পিকআপ কনফার্ম!"
              : "Help your neighborhood reach the collection threshold (3 homes or 50 kg) to dispatch an authenticated vehicle."}
          </p>
        </div>

        {/* Live Threshold Progress Card */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-700 to-indigo-800 text-white shadow-xl space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              {lang === "bn" ? "ধানমন্ডি ও লালমাটিয়া জোন" : "Dhanmondi Zone Status"}
            </span>
            <span className="font-semibold text-purple-200">
              {lang === "bn" ? "শুক্রবার সকাল ৯-১১" : "Friday 9-11 AM"}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black">
                {lang === "bn" ? "২ / ৩ বাড়ি বুকড" : "2 / 3 Homes Booked"}
              </span>
              <span className="text-xs text-purple-200">
                {lang === "bn" ? "৬৭% সম্পন্ন (আর ১টি বুকিং প্রয়োজন)" : "67% Ready (1 more booking needed)"}
              </span>
            </div>
            <div className="w-full bg-white/25 h-3 rounded-full overflow-hidden">
              <div className="bg-emerald-400 h-full rounded-full transition-all" style={{ width: "67%" }} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-purple-100 border-t border-white/15">
            <div className="flex items-center space-x-1.5">
              <Truck className="w-4 h-4 text-emerald-300" />
              <span>{lang === "bn" ? "ডিসপ্যাচ যান: রিকশা ভ্যান" : "Vehicle: Rickshaw Van"}</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>{lang === "bn" ? "অফিসিয়াল রেট লকড" : "Guaranteed Rate"}</span>
            </div>
          </div>
        </div>

        {/* Shareable QR Code & Link Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5 text-center">
          <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
            {lang === "bn" ? "বিল্ডিংয়ের হোয়াটসঅ্যাপ বা প্রতিবেশীকে কিউআর কোড দিন" : "Share QR Code or Link with Neighbors"}
          </h3>

          <div className="p-4 bg-white rounded-2xl shadow-inner border border-slate-200 inline-block mx-auto">
            <QRCodeSVG value={inviteLink} size={180} />
          </div>

          <div className="flex items-center space-x-2 max-w-md mx-auto">
            <input
              type="text"
              readOnly
              value={inviteLink}
              className="flex-1 text-xs font-mono p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 truncate"
            />
            <button
              onClick={handleCopy}
              className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs flex items-center space-x-1.5 transition-all shrink-0"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? (lang === "bn" ? "কপি হয়েছে!" : "Copied!") : (lang === "bn" ? "লিংক কপি" : "Copy Link")}</span>
            </button>
          </div>
        </div>
      </main>
    </div>
    </AuthGuard>
  );
}
