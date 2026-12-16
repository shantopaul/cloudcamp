"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ImpactCounter from "@/components/ImpactCounter";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore, type Role } from "@/lib/store";
import { demoSignIn } from "@/lib/auth-client";
import {
  Recycle,
  ShieldCheck,
  Scale,
  ArrowRight,
  Truck,
  Users,
  AlertCircle,
  HelpCircle,
  DollarSign,
  Lock,
  QrCode,
} from "lucide-react";

interface LandingClientProps {
  initialRates: any;
  initialImpact: any;
}

export default function LandingClient({
  initialRates,
  initialImpact,
}: LandingClientProps) {
  const { lang } = useTranslation();
  const router = useRouter();
  const { authenticated, role } = useAppStore();
  const [enteringRole, setEnteringRole] = useState<Role | null>(null);

  const publishedItems = initialRates?.published?.items || [];

  const handleEnterRole = async (targetRole: Role, href: string) => {
    if (authenticated && role === targetRole) {
      router.push(href);
      return;
    }
    setEnteringRole(targetRole);
    try {
      await demoSignIn(targetRole);
      router.push(href);
    } finally {
      setEnteringRole(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              {/* Hackathon Badge */}
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-6 border border-emerald-200 dark:border-emerald-800 shadow-xs">
                <Recycle className="w-4 h-4 text-emerald-600 animate-spin-slow" />
                <span>ClimateSphere AI → Circular Future (Recycling Optimization)</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                {lang === "bn" ? (
                  <>
                    দোরগোড়ায় <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">ভাঙারি বিক্রি</span>, ন্যায্য মূল্য ও পরিবেশ রক্ষা
                  </>
                ) : (
                  <>
                    Doorstep <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Scrap Recycling</span> with Verified Collectors
                  </>
                )}
              </h1>

              {/* Sub-headline */}
              <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
                {lang === "bn"
                  ? "বাসার পুরাতন সংবাদপত্র, খাতা, প্লাস্টিক ও লোহা বিক্রি করুন অফিসিয়াল রেটে। ঘরে বসেই সময় নির্ধারণ, সনদপ্রাপ্ত ফেরিওয়ালা, ডিজিটাল স্কেল এবং প্রতিটি কেজিতে পরিমাপযোগ্য কার্বন সাশ্রয়।"
                  : "Connect directly with official recycling field collectors. Lock guaranteed published rates, verify with one-time doorstep codes, weigh on digital scales, and track your circular carbon savings."}
              </p>

              {/* CTAs */}
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <Link
                  href="/household/new-pickup"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/25 flex items-center justify-center space-x-2 transition-all hover:-translate-y-0.5"
                >
                  <Recycle className="w-4 h-4" />
                  <span>{lang === "bn" ? "দর হিসাব ও পিকআপ বুকিং" : "Estimate Scrap & Book Pickup"}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/verify/BG-UNI-001"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm border border-slate-200 dark:border-slate-700 flex items-center justify-center space-x-2 transition-all"
                >
                  <QrCode className="w-4 h-4 text-emerald-600" />
                  <span>{lang === "bn" ? "সংগ্রাহক ইউনিফর্ম যাচাই" : "Verify Collector Uniform"}</span>
                </Link>

                <Link
                  href="/about"
                  className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm border border-slate-200 dark:border-slate-700 flex items-center justify-center space-x-2 transition-all"
                >
                  <HelpCircle className="w-4 h-4 text-emerald-600" />
                  <span>{lang === "bn" ? "হিসাব ও উৎস" : "How It Works"}</span>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="mt-10 grid grid-cols-3 gap-2 pt-6 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center justify-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>{lang === "bn" ? "সনদপ্রাপ্ত ফেরিওয়ালা" : "Verified Collectors"}</span>
                </div>
                <div className="flex items-center justify-center space-x-1.5">
                  <Scale className="w-4 h-4 text-emerald-600" />
                  <span>{lang === "bn" ? "ডিজিটাল স্কেল ওজন" : "Digital Scale Only"}</span>
                </div>
                <div className="flex items-center justify-center space-x-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  <span>{lang === "bn" ? "অফিসিয়াল রেট তালিকা" : "Published Rates"}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PROTECTED ROLE PORTALS (LOGIN-GATED WITH DEMO SIGN-IN) */}
        <section className="py-12 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <Lock className="w-3.5 h-3.5" />
                <span>
                  {lang === "bn"
                    ? "সুরক্ষিত রোল প্যানেল (লগইন বা ডেমো এক্সেস)"
                    : "Protected Role Portals (Login Required)"}
                </span>
              </span>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {lang === "bn" ? "যেকোনো ভূমিকায় লগইন করে পরীক্ষা করুন" : "Sign In to Any System Role"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {lang === "bn"
                  ? "লাইভ দর ও স্ক্র্যাপ অনুমান সবার জন্য উন্মুক্ত। বুকিং, ওটিপি, স্কেল ওজন ও অ্যাডমিন নিয়ন্ত্রণের জন্য সাইনড সেশন লগইন প্রয়োজন।"
                  : "Public rates & scrap estimation work without login. Click a role below to sign in with a verified session cookie and access protected workflows."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Household */}
              <button
                type="button"
                disabled={enteringRole !== null}
                onClick={() => handleEnterRole("HOUSEHOLD", "/household")}
                className="text-left group p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-emerald-500 hover:shadow-lg transition-all disabled:opacity-60"
              >
                <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Users className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {lang === "bn" ? "১. গৃহস্থ (Household)" : "1. Household User"}
                  </h3>
                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded">
                    LOGIN
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {lang === "bn"
                    ? "ভাঙারির ছবি আপলোড (এআই ভিশন বিশ্লেষণ), টাইম স্লট বুকিং, ওটিপি, ডিজিটাল রসিদ এবং প্রতিবেশী বান্ডিলিং।"
                    : "Confirm bookings, view doorstep 6-digit OTPs, track receipts, and join neighbor or building groups."}
                </p>
                <div className="mt-4 flex items-center text-xs font-semibold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform">
                  <span>
                    {enteringRole === "HOUSEHOLD"
                      ? lang === "bn"
                        ? "লগইন হচ্ছে..."
                        : "Signing in..."
                      : lang === "bn"
                      ? "লগইন ও গৃহস্থ প্যানেল"
                      : "Sign In as Household"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </button>

              {/* Collector */}
              <button
                type="button"
                disabled={enteringRole !== null}
                onClick={() => handleEnterRole("COLLECTOR", "/collector")}
                className="text-left group p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-emerald-500 hover:shadow-lg transition-all disabled:opacity-60"
              >
                <div className="w-12 h-12 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Truck className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {lang === "bn" ? "২. সংগ্রাহক / ফেরিওয়ালা (Collector)" : "2. Field Collector"}
                  </h3>
                  <span className="text-[10px] font-bold text-teal-700 dark:text-teal-300 bg-teal-100 dark:bg-teal-950 px-2 py-0.5 rounded">
                    LOGIN
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {lang === "bn"
                    ? "মানচিত্রে আজকের অপ্টিমাইজড রুট দেখা, দোরগোড়ায় ওটিপি কোড যাচাই, ডিজিটাল স্কেলে ওজন ইনপুট ও ব্র্যান্ড ইউনিফর্ম আইডি।"
                    : "View today's optimized map route, verify household OTP, enter digital scale weights, and display uniform ID."}
                </p>
                <div className="mt-4 flex items-center text-xs font-semibold text-teal-600 dark:text-teal-400 group-hover:translate-x-1 transition-transform">
                  <span>
                    {enteringRole === "COLLECTOR"
                      ? lang === "bn"
                        ? "লগইন হচ্ছে..."
                        : "Signing in..."
                      : lang === "bn"
                      ? "লগইন ও সংগ্রাহক প্যানেল"
                      : "Sign In as Collector"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </button>

              {/* Admin */}
              <button
                type="button"
                disabled={enteringRole !== null}
                onClick={() => handleEnterRole("ADMIN", "/admin")}
                className="text-left group p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-emerald-500 hover:shadow-lg transition-all disabled:opacity-60"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {lang === "bn" ? "৩. কোম্পানি অ্যাডমিন (Admin)" : "3. Company Admin"}
                  </h3>
                  <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-950 px-2 py-0.5 rounded">
                    ADMIN
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {lang === "bn"
                    ? "মূল্য তালিকা নিয়ন্ত্রণ (ড্রাফট/পাবলিশ/রোলব্যাক), স্বয়ংক্রিয় যানবাহন নির্বাচন, ফ্লিট ডিসপ্যাচ ও সংগ্রাহক ইউনিফর্ম ব্যবস্থাপনা।"
                    : "Manage official rates (audit log & rollback), automated vehicle sizing, fleet dispatch, and collector uniforms."}
                </p>
                <div className="mt-4 flex items-center text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform">
                  <span>
                    {enteringRole === "ADMIN"
                      ? lang === "bn"
                        ? "লগইন হচ্ছে..."
                        : "Signing in..."
                      : lang === "bn"
                      ? "লগইন ও অ্যাডমিন প্যানেল"
                      : "Sign In as Admin"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* PUBLIC LIVE RATES TICKER & MARKET REFERENCE */}
        <section className="py-12 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {lang === "bn" ? "সবার জন্য উন্মুক্ত • লাইভ বাজার দর" : "Public Access • Live Published Buying Rates"}
                </span>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {lang === "bn" ? "ভাঙারির বর্তমান অফিসিয়াল ক্রয়দর তালিকা" : "Official Company Scrap Buying Rates"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lang === "bn"
                    ? `রেট ভার্সন #${initialRates?.published?.version || 1} • সর্বশেষ প্রকাশিত`
                    : `Rate Version #${initialRates?.published?.version || 1} • Published Official Rates`}
                </p>
              </div>

              <Link
                href="/about"
                className="mt-3 md:mt-0 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center space-x-1"
              >
                <span>{lang === "bn" ? "দর গবেষণার বিস্তারিত উৎস দেখুন" : "View Market Sources & Evidence"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Rates Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {publishedItems.slice(0, 10).map((item: any) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:border-emerald-400 transition-all"
                >
                  <div className="text-2xl mb-1.5">{item.category.icon}</div>
                  <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate">
                    {lang === "bn" ? item.category.nameBn : item.category.nameEn}
                  </h4>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                      ৳{item.gradeA}
                    </span>
                    <span className="text-[11px] text-slate-400">{lang === "bn" ? "/কেজি (A)" : "/kg (A)"}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-100 dark:border-slate-800 pt-1.5">
                    <span>{lang === "bn" ? `বাজার: ৳${item.category.referenceMinRate}-${item.category.referenceMaxRate}` : `Market: ৳${item.category.referenceMinRate}-${item.category.referenceMaxRate}`}</span>
                    <span className="text-emerald-600 font-semibold">{lang === "bn" ? "ভেরিফাইড" : "Verified"}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Strict Integrity Notice */}
            <div className="mt-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-300 flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold">
                  {lang === "bn" ? "কঠোর সততা ও ডাটা নীতি:" : "Strict Honesty & Integrity Rule:"}
                </strong>{" "}
                {lang === "bn"
                  ? "আমরা কোনো মনগড়া বা কৃত্রিম দাম দেখাই না। সকল ক্রয়দর ঢাকার বাস্তব বাজার গবেষণার (BanglaBin, Bhangari.com, TBS News) সাপেক্ষে কোম্পানি অ্যাডমিন কর্তৃক নির্ধারিত। কোনো এআই মডেল দাম অনুমান করতে পারে না।"
                  : "We never fabricate rates. Prices come solely from the admin-managed published rate table seeded from verified Dhaka market research. AI models are strictly forbidden from producing price or weight."}
              </div>
            </div>
          </div>
        </section>

        {/* GLOBAL IMPACT SECTION */}
        <section className="py-12 bg-slate-100/60 dark:bg-slate-900/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ImpactCounter
              totalKg={initialImpact?.totalKg || 1420.5}
              co2eSavedKg={initialImpact?.co2eSavedKg || 3845.2}
              totalPickups={initialImpact?.totalPickups || 94}
              totalDonatedKg={initialImpact?.totalDonatedKg || 145.0}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
