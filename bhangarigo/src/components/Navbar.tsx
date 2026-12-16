"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useAppStore, type Role } from "@/lib/store";
import { useTranslation } from "@/hooks/useTranslation";
import { demoSignIn, logoutSession, syncAuthSession } from "@/lib/auth-client";
import {
  Recycle,
  Globe,
  Sun,
  Moon,
  Sparkles,
  User,
  Truck,
  ShieldCheck,
  Menu,
  X,
  Home,
  CalendarPlus,
  ClipboardList,
  Users,
  Building2,
  Info,
  Map,
  BarChart3,
  Shirt,
  LayoutDashboard,
  BadgeDollarSign,
  Route,
  UserCheck,
  ChevronRight,
  LogIn,
  LogOut,
  QrCode,
} from "lucide-react";

const DemoTourModal = dynamic(() => import("./DemoTourModal"), { ssr: false });

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export default function Navbar() {
  const { lang, toggleLang } = useTranslation();
  const router = useRouter();
  const {
    role,
    user,
    authenticated,
    darkMode,
    toggleDarkMode,
  } = useAppStore();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", darkMode);
    }
  }, [darkMode]);

  // Sync authenticated session from server cookie once
  useEffect(() => {
    syncAuthSession();
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const switchRole = async (newRole: Role) => {
    setSwitchingRole(true);
    try {
      await demoSignIn(newRole);
      if (newRole === "ADMIN") router.push("/admin");
      else if (newRole === "COLLECTOR") router.push("/collector");
      else router.push("/household");
    } finally {
      setSwitchingRole(false);
    }
  };

  const handleLogout = async () => {
    await logoutSession();
    setMobileMenuOpen(false);
    router.push("/");
  };

  const navLinks: NavItem[] = [];

  if (!authenticated) {
    navLinks.push(
      { href: "/", label: lang === "bn" ? "হোম" : "Home", shortLabel: lang === "bn" ? "হোম" : "Home", icon: Home },
      { href: "/household/new-pickup", label: lang === "bn" ? "দর ও বুকিং" : "Estimate & Book", shortLabel: lang === "bn" ? "হিসাব" : "Estimate", icon: CalendarPlus },
      { href: "/verify/BG-UNI-001", label: lang === "bn" ? "সংগ্রাহক যাচাই" : "Verify Collector", shortLabel: lang === "bn" ? "যাচাই" : "Verify", icon: QrCode },
      { href: "/about", label: lang === "bn" ? "পদ্ধতি ও উৎস" : "How it Works", shortLabel: lang === "bn" ? "তথ্য" : "Info", icon: Info }
    );
  } else if (role === "HOUSEHOLD") {
    navLinks.push(
      { href: "/household", label: lang === "bn" ? "হোম" : "Home", shortLabel: lang === "bn" ? "হোম" : "Home", icon: Home },
      { href: "/household/new-pickup", label: lang === "bn" ? "পিকআপ বুকিং" : "Book Pickup", shortLabel: lang === "bn" ? "বুকিং" : "Book", icon: CalendarPlus },
      { href: "/household/bookings", label: lang === "bn" ? "আমার বুকিং" : "Bookings", shortLabel: lang === "bn" ? "তালিকা" : "Bookings", icon: ClipboardList },
      { href: "/household/invite", label: lang === "bn" ? "প্রতিবেশী বান্ডিল" : "Bundle", shortLabel: lang === "bn" ? "বান্ডিল" : "Bundle", icon: Users },
      { href: "/household/building", label: lang === "bn" ? "বিল্ডিং গ্রুপ" : "Building", shortLabel: lang === "bn" ? "বিল্ডিং" : "Building", icon: Building2 },
      { href: "/about", label: lang === "bn" ? "পদ্ধতি ও উৎস" : "How it Works", shortLabel: lang === "bn" ? "তথ্য" : "Info", icon: Info }
    );
  } else if (role === "COLLECTOR") {
    navLinks.push(
      { href: "/collector", label: lang === "bn" ? "আজকের রুট" : "Today's Route", shortLabel: lang === "bn" ? "রুট" : "Route", icon: Map },
      { href: "/collector/summary", label: lang === "bn" ? "দিনের হিসাব" : "Day Summary", shortLabel: lang === "bn" ? "হিসাব" : "Summary", icon: BarChart3 },
      { href: "/collector/id-card", label: lang === "bn" ? "ইউনিফর্ম ও আইডি" : "Uniform & ID", shortLabel: lang === "bn" ? "ইউনিফর্ম" : "Uniform", icon: Shirt },
      { href: "/about", label: lang === "bn" ? "পদ্ধতি ও উৎস" : "How it Works", shortLabel: lang === "bn" ? "তথ্য" : "Info", icon: Info }
    );
  } else if (role === "ADMIN") {
    navLinks.push(
      { href: "/admin", label: lang === "bn" ? "ড্যাশবোর্ড" : "Dashboard", shortLabel: lang === "bn" ? "ড্যাশবোর্ড" : "Overview", icon: LayoutDashboard },
      { href: "/admin/prices", label: lang === "bn" ? "রেট টেবিল" : "Rate Table", shortLabel: lang === "bn" ? "রেট" : "Rates", icon: BadgeDollarSign },
      { href: "/admin/dispatch", label: lang === "bn" ? "ডিসপ্যাচ ও ফ্লিট" : "Dispatch", shortLabel: lang === "bn" ? "ডিসপ্যাচ" : "Dispatch", icon: Route },
      { href: "/admin/collectors", label: lang === "bn" ? "সংগ্রাহক" : "Collectors", shortLabel: lang === "bn" ? "সংগ্রাহক" : "Team", icon: UserCheck },
      { href: "/about", label: lang === "bn" ? "পদ্ধতি ও উৎস" : "How it Works", shortLabel: lang === "bn" ? "তথ্য" : "Info", icon: Info }
    );
  }

  const bottomTabs = navLinks.slice(0, 4);

  const roles: Array<{
    key: Role;
    labelEn: string;
    labelBn: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: "HOUSEHOLD", labelEn: "Household", labelBn: "গৃহস্থ", icon: User },
    { key: "COLLECTOR", labelEn: "Collector", labelBn: "সংগ্রাহক", icon: Truck },
    { key: "ADMIN", labelEn: "Admin", labelBn: "অ্যাডমিন", icon: ShieldCheck },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl transition-colors print:hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6">
          <div className="flex items-center justify-between gap-2 h-14 lg:h-16">
            {/* Brand Logo */}
            <Link href="/" className="flex items-center space-x-2.5 group shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform shrink-0">
                <Recycle className="w-5 h-5" />
              </div>
              <div className="leading-none">
                <div className="flex items-center space-x-1.5 whitespace-nowrap">
                  <span className="font-extrabold text-lg sm:text-xl text-slate-900 dark:text-white tracking-tight">
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {lang === "bn" ? "ভাঙারি" : "Bhangari"}
                    </span>
                  </span>
                  <span className="hidden sm:inline-flex items-center text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 rounded-md border border-emerald-500/25 whitespace-nowrap">
                    Circular AI
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 hidden 2xl:block whitespace-nowrap">
                  {lang === "bn"
                    ? "ন্যায্য দামে নির্ভরযোগ্য ভাঙারি সংগ্রহ"
                    : "Fair Doorstep Scrap Recycling"}
                </p>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center space-x-0.5 xl:space-x-1 min-w-0"
            >
              {navLinks.map((link) => {
                const isActive =
                  pathname === link.href ||
                  (link.href !== "/" &&
                    link.href !== "/household" &&
                    link.href !== "/collector" &&
                    link.href !== "/admin" &&
                    pathname?.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-2.5 xl:px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
                      isActive
                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-semibold ring-1 ring-emerald-500/25"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
              {/* Guided Demo Tour Button */}
              <button
                onClick={() => setTourOpen(true)}
                className="inline-flex items-center space-x-1.5 text-xs font-bold px-2.5 sm:px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-500 text-white shadow-sm shadow-amber-500/20 transition-all whitespace-nowrap shrink-0"
                title={lang === "bn" ? "৭ ধাপের ডেমো ট্যুর" : "7-Step Guided Demo Tour"}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">
                  {lang === "bn" ? "ডেমো ট্যুর" : "Demo Tour"}
                </span>
              </button>

              {authenticated && user ? (
                <>
                  {/* Authenticated Demo Role Switcher Pill (Desktop/Tablet) */}
                  <div
                    className="hidden md:flex items-center bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs shrink-0"
                    role="group"
                    aria-label="Switch demo role"
                  >
                    {roles.map((r) => {
                      const Icon = r.icon;
                      const active = role === r.key;
                      return (
                        <button
                          key={r.key}
                          disabled={switchingRole}
                          onClick={() => switchRole(r.key)}
                          className={`px-2 xl:px-2.5 py-1 rounded-md transition-all flex items-center space-x-1 whitespace-nowrap disabled:opacity-60 ${
                            active
                              ? "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 font-semibold shadow-xs ring-1 ring-slate-200/80 dark:ring-slate-700"
                              : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                          }`}
                          title={lang === "bn" ? r.labelBn : r.labelEn}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className={active ? "inline" : "hidden xl:inline"}>
                            {lang === "bn" ? r.labelBn : r.labelEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Sign Out */}
                  <button
                    onClick={handleLogout}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center space-x-1 text-xs font-semibold whitespace-nowrap shrink-0"
                    title={lang === "bn" ? `লগআউট (${user.name})` : `Sign out (${user.name})`}
                  >
                    <LogOut className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden xl:inline">
                      {lang === "bn" ? "লগআউট" : "Sign Out"}
                    </span>
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm shadow-emerald-600/20 inline-flex items-center space-x-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span>{lang === "bn" ? "লগইন" : "Sign In"}</span>
                </Link>
              )}

              {/* Language Switch */}
              <button
                onClick={toggleLang}
                className="h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center space-x-1 text-xs font-bold whitespace-nowrap shrink-0"
                title={lang === "bn" ? "Switch to English" : "বাংলায় দেখুন"}
              >
                <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{lang === "bn" ? "EN" : "বাং"}</span>
              </button>

              {/* Dark / Light Mode Toggle */}
              <button
                onClick={toggleDarkMode}
                className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center justify-center shrink-0"
                title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                aria-label="Toggle color theme"
              >
                {darkMode ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-600" />
                )}
              </button>

              {/* Mobile Drawer Trigger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center shrink-0"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Slide-Down Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-xl">
            <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
              {authenticated && user ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {user.name} ({user.role})
                    </span>
                    <button
                      onClick={handleLogout}
                      className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center space-x-1"
                    >
                      <LogOut className="w-3 h-3" />
                      <span>{lang === "bn" ? "লগআউট" : "Sign Out"}</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
                    {roles.map((r) => {
                      const Icon = r.icon;
                      const active = role === r.key;
                      return (
                        <button
                          key={r.key}
                          disabled={switchingRole}
                          onClick={() => switchRole(r.key)}
                          className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all ${
                            active
                              ? "bg-emerald-600 text-white shadow-sm"
                              : "text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{lang === "bn" ? r.labelBn : r.labelEn}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-sm"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{lang === "bn" ? "ফোন বা ডেমো দিয়ে লগইন করুন" : "Sign In (Phone OTP or Demo)"}</span>
                </Link>
              )}

              {/* Navigation Links */}
              <div className="space-y-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-500/25"
                          : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
                      }`}
                    >
                      <span className="flex items-center space-x-2.5">
                        <Icon
                          className={`w-4 h-4 ${
                            isActive
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-slate-400"
                          }`}
                        />
                        <span>{link.label}</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Link>
                  );
                })}
              </div>

              {/* Mobile Guided Tour CTA */}
              <button
                onClick={() => {
                  setTourOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {lang === "bn"
                    ? "৭ ধাপের ভিডিও ডেমো ট্যুর শুরু করুন"
                    : "Launch 7-Step Guided Demo Tour"}
                </span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom App Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/90 dark:border-slate-800/90 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl px-2 py-1.5 print:hidden"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-semibold transition-colors ${
                  isActive
                    ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="truncate max-w-full px-1">{tab.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Guided Demo Tour Modal */}
      {tourOpen && <DemoTourModal isOpen={tourOpen} onClose={() => setTourOpen(false)} />}
    </>
  );
}
