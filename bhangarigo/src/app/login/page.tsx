"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore, type Role } from "@/lib/store";
import { demoSignIn, phoneOtpSignIn, syncAuthSession } from "@/lib/auth-client";
import {
  Lock,
  Phone,
  KeyRound,
  User,
  Truck,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

function safeRedirectPath(raw: string | null, fallbackRole: Role): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  if (fallbackRole === "ADMIN") return "/admin";
  if (fallbackRole === "COLLECTOR") return "/collector";
  return "/household";
}

function LoginPageContent() {
  const { lang } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const { authenticated, user } = useAppStore();

  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("1234");
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState<Role | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    syncAuthSession();
  }, []);

  const handleOtpLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const loggedUser = await phoneOtpSignIn({ phone, otp, name });
      router.push(safeRedirectPath(redirectParam, loggedUser.role));
    } catch (err: any) {
      setError(err.message || "Sign-in failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoRole = async (role: Role) => {
    setError("");
    setDemoLoading(role);
    try {
      const loggedUser = await demoSignIn(role);
      router.push(safeRedirectPath(redirectParam, loggedUser.role));
    } catch (err: any) {
      setError(err.message || "Demo sign-in failed");
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-10 space-y-8">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-xs font-bold">
            <Lock className="w-3.5 h-3.5" />
            <span>
              {lang === "bn"
                ? "নিরাপদ সেশন ও রোল-ভিত্তিক প্রবেশাধিকার"
                : "Signed Session & Role-Based Access"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {lang === "bn" ? "ভাঙারি অ্যাকাউন্টে লগইন করুন" : "Sign In to Bhangari"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {lang === "bn"
              ? "লাইভ ক্রয়দর, মূল্য ক্যালকুলেটর ও সংগ্রাহক যাচাই সবার জন্য উন্মুক্ত। বুকিং, ওটিপি, রসিদ ও ড্যাশবোর্ড ব্যবহারের জন্য লগইন করুন।"
              : "Live rates, scrap estimator, and QR collector verification are public. Sign in to confirm bookings, view doorstep OTPs, receipts, and manage operations."}
          </p>
        </div>

        {authenticated && user && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2.5 text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {lang === "bn"
                  ? `আপনি বর্তমানে ${user.name} (${user.role}) হিসেবে লগইন আছেন।`
                  : `Currently signed in as ${user.name} (${user.role}).`}
              </span>
            </div>
            <Link
              href={safeRedirectPath(redirectParam, user.role)}
              className="inline-flex items-center space-x-1 font-bold text-emerald-700 dark:text-emerald-300 hover:underline shrink-0"
            >
              <span>{lang === "bn" ? "ড্যাশবোর্ডে যান" : "Go to Dashboard"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Phone + OTP Login Card */}
          <form
            onSubmit={handleOtpLogin}
            className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg space-y-4"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === "bn" ? "ফোন নম্বর ও ওটিপি লগইন" : "Phone & OTP Sign-In"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {lang === "bn"
                  ? "নতুন নম্বর দিলে স্বয়ংক্রিয়ভাবে গৃহস্থ অ্যাকাউন্ট তৈরি হবে (ডেমো ওটিপি: 1234)।"
                  : "New phone numbers register as Household accounts automatically (Demo OTP: 1234)."}
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  {lang === "bn" ? "মোবাইল নম্বর" : "Phone Number"}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01911000001"
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  {lang === "bn" ? "নাম (নতুন ব্যবহারকারীর জন্য ঐচ্ছিক)" : "Full Name (optional for new user)"}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={lang === "bn" ? "আপনার নাম" : "e.g. Rahim Uddin"}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  {lang === "bn" ? "ওটিপি কোড (ডেমো: 1234)" : "One-Time OTP (Demo: 1234)"}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="1234"
                    className="w-full pl-9 pr-3 py-2.5 text-sm font-mono tracking-widest rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center justify-center space-x-2 transition-colors disabled:opacity-60"
            >
              <span>
                {submitting
                  ? lang === "bn"
                    ? "যাচাই হচ্ছে..."
                    : "Signing in..."
                  : lang === "bn"
                  ? "লগইন ও সেশন শুরু করুন"
                  : "Sign In Securely"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* 1-Click Demo Role Access Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>
                    {lang === "bn" ? "হ্যাকাথন ডেমো কুইক লগইন" : "Quick Demo Accounts"}
                  </span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lang === "bn"
                    ? "এক ক্লিকেই সাইনড কুকি সেশনসহ যেকোনো রোল পরীক্ষা করুন।"
                    : "One click issues a real signed httpOnly session cookie for evaluation."}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={demoLoading !== null}
                onClick={() => handleDemoRole("HOUSEHOLD")}
                className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:border-emerald-500 text-left flex items-center justify-between transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {lang === "bn" ? "গৃহস্থ: সাদিয়া বেগম" : "Household: Sadia Begum"}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500">01911000001 • OTP 1234</div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {demoLoading === "HOUSEHOLD" ? "..." : lang === "bn" ? "প্রবেশ →" : "Sign In →"}
                </span>
              </button>

              <button
                type="button"
                disabled={demoLoading !== null}
                onClick={() => handleDemoRole("COLLECTOR")}
                className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:border-teal-500 text-left flex items-center justify-between transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {lang === "bn" ? "সংগ্রাহক: করিম মিয়া" : "Collector: Karim Mia"}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500">01711000001 • BG-UNI-001</div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                  {demoLoading === "COLLECTOR" ? "..." : lang === "bn" ? "প্রবেশ →" : "Sign In →"}
                </span>
              </button>

              <button
                type="button"
                disabled={demoLoading !== null}
                onClick={() => handleDemoRole("ADMIN")}
                className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:border-blue-500 text-left flex items-center justify-between transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {lang === "bn" ? "অ্যাডমিন: আনিসুর রহমান" : "Admin: Anisur Rahman"}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500">01800000000 • Rate & Fleet</div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {demoLoading === "ADMIN" ? "..." : lang === "bn" ? "প্রবেশ →" : "Sign In →"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-xs text-slate-400">
          Loading sign-in...
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
