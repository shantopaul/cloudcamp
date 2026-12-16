"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "./Navbar";
import { useAppStore, type Role } from "@/lib/store";
import { useTranslation } from "@/hooks/useTranslation";
import { demoSignIn, syncAuthSession } from "@/lib/auth-client";
import { Lock, ShieldAlert, ArrowRight, Home, Loader2, Sparkles } from "lucide-react";

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
  titleEn?: string;
  titleBn?: string;
}

export default function AuthGuard({
  children,
  allowedRoles,
  titleEn = "Protected Workspace",
  titleBn = "সুরক্ষিত অ্যাকাউন্ট পেজ",
}: AuthGuardProps) {
  const { lang } = useTranslation();
  const { authenticated, authChecked, user } = useAppStore();
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    syncAuthSession();
  }, []);

  const targetDemoRole: Role = allowedRoles?.[0] || "HOUSEHOLD";

  const handleQuickDemo = async (role: Role) => {
    setSigningIn(true);
    try {
      await demoSignIn(role);
    } finally {
      setSigningIn(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
            <span>{lang === "bn" ? "সেশন যাচাই হচ্ছে..." : "Verifying session..."}</span>
          </div>
        </div>
      </div>
    );
  }

  if (!authenticated || !user) {
    const currentPath =
      typeof window !== "undefined" ? window.location.pathname : "/";

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="max-w-md w-full p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {lang === "bn" ? titleBn : titleEn}
              </span>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                {lang === "bn"
                  ? "এই ফিচারটি ব্যবহার করতে লগইন করুন"
                  : "Sign In Required to Continue"}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {lang === "bn"
                  ? "বুকিং, ওটিপি ভেরিফিকেশন, ডিজিটাল রসিদ এবং সংগ্রাহক/অ্যাডমিন প্যানেল সুরক্ষিত রাখতে অ্যাকাউন্ট লগইন প্রয়োজন।"
                  : "Pickup bookings, doorstep OTP codes, digital receipts, and collector/admin controls are protected behind verified login."}
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <Link
                href={`/login?redirect=${encodeURIComponent(currentPath)}`}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center justify-center space-x-2 transition-colors"
              >
                <span>{lang === "bn" ? "ফোন নম্বর দিয়ে লগইন করুন" : "Sign In with Phone & OTP"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                disabled={signingIn}
                onClick={() => handleQuickDemo(targetDemoRole)}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 flex items-center justify-center space-x-2 transition-colors disabled:opacity-60"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>
                  {signingIn
                    ? lang === "bn"
                      ? "লগইন হচ্ছে..."
                      : "Signing in..."
                    : lang === "bn"
                    ? `ডেমো ${targetDemoRole} হিসেবে দ্রুত প্রবেশ করুন`
                    : `Quick Demo Sign-In (${targetDemoRole})`}
                </span>
              </button>
            </div>

            <Link
              href="/"
              className="inline-flex items-center space-x-1 text-xs text-slate-400 hover:text-emerald-600 transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{lang === "bn" ? "পাবলিক হোমপেজে ফিরুন" : "Back to Public Homepage"}</span>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const requiredRole = allowedRoles[0];
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="max-w-md w-full p-7 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-xl text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                {lang === "bn" ? "অনুমতি সীমিত (Access Restricted)" : "Access Restricted"}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {lang === "bn"
                  ? `আপনি বর্তমানে ${user.role} হিসেবে লগইন আছেন। এই পেজটি দেখার জন্য ${allowedRoles.join(" / ")} অ্যাকাউন্ট প্রয়োজন।`
                  : `You are signed in as ${user.name} (${user.role}). This workspace requires ${allowedRoles.join(" or ")} permissions.`}
              </p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={signingIn}
                onClick={() => handleQuickDemo(requiredRole)}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center justify-center space-x-2 transition-colors disabled:opacity-60"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {signingIn
                    ? lang === "bn"
                      ? "রোল পরিবর্তন হচ্ছে..."
                      : "Switching..."
                    : lang === "bn"
                    ? `ডেমো ${requiredRole} অ্যাকাউন্টে সুইচ করুন`
                    : `Switch to Demo ${requiredRole} Account`}
                </span>
              </button>

              <Link
                href="/"
                className="inline-flex items-center justify-center space-x-1 text-xs text-slate-500 hover:text-emerald-600 pt-1"
              >
                <Home className="w-3.5 h-3.5" />
                <span>{lang === "bn" ? "হোমপেজে ফিরে যান" : "Return Home"}</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return <>{children}</>;
}
