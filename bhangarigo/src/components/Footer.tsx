"use client";

import React from "react";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore } from "@/lib/store";
import {
  Recycle,
  ShieldCheck,
  Scale,
  Leaf,
  MapPin,
  Phone,
  Mail,
  QrCode,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

export default function Footer() {
  const { lang } = useTranslation();
  const { setRole, setUserId } = useAppStore();

  const activateRole = (role: "HOUSEHOLD" | "COLLECTOR" | "ADMIN") => {
    setRole(role);
    if (role === "ADMIN") setUserId("demo-admin-id");
    else if (role === "COLLECTOR") setUserId("demo-collector-id");
    else setUserId("demo-household-id");
  };

  return (
    <footer className="relative mt-auto border-t border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 print:hidden">
      {/* Subtle Top Brand Accent Line */}
      <div className="h-0.5 w-full bg-gradient-to-r from-emerald-500/0 via-emerald-500/70 to-teal-500/0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        {/* Main Multi-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-slate-200/80 dark:border-slate-800/80">
          {/* Column 1: Brand, Mission & Trust Pillars */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center space-x-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
                <Recycle className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="font-extrabold text-xl text-slate-900 dark:text-white tracking-tight">
                    {lang === "bn" ? "ভাঙারি" : "Bhangari"}
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {lang === "bn" ? "গো" : "Go"}
                    </span>
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/90 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                    Circular AI
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 -mt-0.5">
                  {lang === "bn"
                    ? "ন্যায্য দামে নির্ভরযোগ্য ভাঙারি সংগ্রহ"
                    : "Fair Doorstep Scrap Recycling Platform"}
                </p>
              </div>
            </Link>

            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 max-w-sm">
              {lang === "bn"
                ? "বাংলাদেশের শহুরে পরিবারগুলোকে সনদপ্রাপ্ত, ইউনিফর্মধারী মাঠকর্মীদের সাথে যুক্ত করে — নির্ধারিত অফিসিয়াল রেট, ডিজিটাল স্কেল ওজন এবং US EPA WARM কার্বন হিসাবের নিশ্চয়তায়।"
                : "Connecting urban households across Bangladesh with verified, uniformed field collectors through locked published rates, doorstep digital scale weighing, and transparent US EPA WARM carbon accounting."}
            </p>

            {/* Trust Pillar Chips */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>{lang === "bn" ? "ইউনিফর্ম ও QR যাচাই" : "Uniform & QR Verified"}</span>
              </span>
              <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                <Scale className="w-3.5 h-3.5 text-teal-500" />
                <span>{lang === "bn" ? "ডিজিটাল স্কেল ওজন" : "Digital Scale Only"}</span>
              </span>
              <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                <Leaf className="w-3.5 h-3.5 text-emerald-500" />
                <span>EPA WARM CO₂e</span>
              </span>
            </div>
          </div>

          {/* Column 2: Household Services */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              {lang === "bn" ? "গৃহস্থ সেবা" : "For Households"}
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link
                  href="/household/new-pickup"
                  onClick={() => activateRole("HOUSEHOLD")}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  {lang === "bn" ? "ফ্রি পিকআপ বুকিং" : "Book Free Pickup"}
                </Link>
              </li>
              <li>
                <Link
                  href="/household/bookings"
                  onClick={() => activateRole("HOUSEHOLD")}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  {lang === "bn" ? "আমার বুকিং ও রসিদ" : "Bookings & Receipts"}
                </Link>
              </li>
              <li>
                <Link
                  href="/household/invite"
                  onClick={() => activateRole("HOUSEHOLD")}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  {lang === "bn" ? "প্রতিবেশী বান্ডিল" : "Neighbor Bundling"}
                </Link>
              </li>
              <li>
                <Link
                  href="/household/building"
                  onClick={() => activateRole("HOUSEHOLD")}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  {lang === "bn" ? "অ্যাপার্টমেন্ট গ্রুপ" : "Building Groups"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Field Ops & Admin */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              {lang === "bn" ? "সংগ্রাহক ও অপারেশনস" : "Field Ops & Admin"}
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link
                  href="/collector"
                  onClick={() => activateRole("COLLECTOR")}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  {lang === "bn" ? "মাঠকর্মী রুট প্যানেল" : "Collector Route Panel"}
                </Link>
              </li>
              <li>
                <Link
                  href="/collector/id-card"
                  onClick={() => activateRole("COLLECTOR")}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  {lang === "bn" ? "ব্র্যান্ড ইউনিফর্ম ও আইডি কার্ড" : "Brand Uniform & ID Card"}
                </Link>
              </li>
              <li>
                <Link
                  href="/verify/BG-UNI-001"
                  className="inline-flex items-center space-x-1 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  <QrCode className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{lang === "bn" ? "পাবলিক কোড যাচাই (BG-UNI-001)" : "Verify Collector Code"}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-60" />
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/prices"
                  onClick={() => activateRole("ADMIN")}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  {lang === "bn" ? "অফিসিয়াল রেট ব্যবস্থাপনা" : "Admin Rate Governance"}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/dispatch"
                  onClick={() => activateRole("ADMIN")}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  {lang === "bn" ? "ফ্লিট সাইজিং ও ডিসপ্যাচ" : "Fleet Sizing & Dispatch"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Coverage, Transparency & Contact */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              {lang === "bn" ? "স্বচ্ছতা ও সেবা এলাকা" : "Transparency & Coverage"}
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-start space-x-2">
                <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  {lang === "bn"
                    ? "ঢাকা পাইলট জোন: ধানমন্ডি, মিরপুর, উত্তরা"
                    : "Dhaka Pilot Zones: Dhanmondi, Mirpur, Uttara"}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="font-mono">+880 1800-000000 (Demo Support)</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>ops@bhangarigo.bd</span>
              </div>
            </div>

            {/* Hackathon Track Badge */}
            <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center space-x-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>ClimateSphere AI → Circular Future</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                {lang === "bn"
                  ? "সকল রেট, ওজন এবং কার্বন সাশ্রয় উৎস যাচাইকৃত ও স্বচ্ছ।"
                  : "Zero AI price/weight fabrication. Deterministic admin rates & documented lifecycle factors."}
              </p>
              <Link
                href="/about"
                className="inline-flex items-center space-x-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline pt-0.5"
              >
                <span>{lang === "bn" ? "পদ্ধতি, ডেটা উৎস ও সীমাবদ্ধতা" : "Methodology, Data Sources & Limits"}</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Status Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              © {new Date().getFullYear()} {lang === "bn" ? "ভাঙারিগো সার্কুলার ওয়েস্ট লিঃ" : "BhangariGo Circular Waste Ltd."}
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
            <span>{lang === "bn" ? "সর্বস্বত্ব সংরক্ষিত" : "All rights reserved"}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/about"
              className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              {lang === "bn" ? "উৎস ও শর্তাবলী" : "Data Sources & Limitations"}
            </Link>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <Link
              href="/collector/id-card"
              onClick={() => activateRole("COLLECTOR")}
              className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              {lang === "bn" ? "নিরাপত্তা নীতিমালা" : "Safety & Uniform Policy"}
            </Link>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-bold tracking-wide text-[10px]">
              DEMO DATA FOR HACKATHON
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
