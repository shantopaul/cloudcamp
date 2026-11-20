"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { useTranslation } from "@/hooks/useTranslation";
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
  FileCheck2,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import DemoTourModal from "./DemoTourModal";

export default function Navbar() {
  const { lang, toggleLang, t } = useTranslation();
  const { role, setRole, userId, setUserId, darkMode, toggleDarkMode } = useAppStore();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);

  // Demo user identities mapping
  const switchRole = (newRole: "HOUSEHOLD" | "COLLECTOR" | "ADMIN") => {
    setRole(newRole);
    if (newRole === "ADMIN") {
      setUserId("demo-admin-id");
    } else if (newRole === "COLLECTOR") {
      setUserId("demo-collector-id");
    } else {
      setUserId("demo-household-id");
    }
  };

  const navLinks = [
    // Public / About
    { href: "/about", label: lang === "bn" ? "পদ্ধতি ও উৎস" : "How it Works" },
  ];

  if (role === "HOUSEHOLD") {
    navLinks.unshift(
      { href: "/household", label: lang === "bn" ? "হোম" : "Home" },
      { href: "/household/new-pickup", label: lang === "bn" ? "পিকআপ বুকিং" : "Book Pickup" },
      { href: "/household/bookings", label: lang === "bn" ? "আমার বুকিং" : "My Bookings" },
      { href: "/household/invite", label: lang === "bn" ? "প্রতিবেশী বান্ডিল" : "Neighbor Bundle" },
      { href: "/household/building", label: lang === "bn" ? "অ্যাপার্টমেন্ট গ্রুপ" : "Building Group" }
    );
  } else if (role === "COLLECTOR") {
    navLinks.unshift(
      { href: "/collector", label: lang === "bn" ? "আজকের রুট ও স্টপ" : "Today's Route" },
      { href: "/collector/summary", label: lang === "bn" ? "দিনের হিসাব" : "Day Summary" },
      { href: "/collector/id-card", label: lang === "bn" ? "ইউনিফর্ম ও আইডি" : "Uniform & ID" }
    );
  } else if (role === "ADMIN") {
    navLinks.unshift(
      { href: "/admin", label: lang === "bn" ? "ড্যাশবোর্ড" : "Dashboard" },
      { href: "/admin/prices", label: lang === "bn" ? "মূল্য ব্যবস্থাপনা" : "Rate Table" },
      { href: "/admin/dispatch", label: lang === "bn" ? "ডিসপ্যাচ ও যানবাহন" : "Dispatch & Fleet" },
      { href: "/admin/collectors", label: lang === "bn" ? "সংগ্রাহক তালিকা" : "Collectors" }
    );
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <Link href="/" className="flex items-center space-x-2.5 group">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                  <Recycle className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-extrabold text-xl text-slate-900 dark:text-white tracking-tight">
                      {lang === "bn" ? "ভাঙারি" : "Bhangari"}<span className="text-emerald-600 dark:text-emerald-400">{lang === "bn" ? "গো" : "Go"}</span>
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                      Circular AI
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 -mt-0.5 hidden sm:block">
                    {lang === "bn" ? "ন্যায্য দামে নির্ভরযোগ্য ভাঙারি সংগ্রহ" : "Fair Doorstep Scrap Recycling"}
                  </p>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-1">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                      isActive
                        ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center space-x-2">
              {/* Demo Mode Guided Tour Button */}
              <button
                onClick={() => setTourOpen(true)}
                className="hidden sm:inline-flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm hover:brightness-105 transition-all animate-pulse-slow"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{lang === "bn" ? "ভিডিও ডেমো ট্যুর" : "Guided Tour (7 Steps)"}</span>
              </button>

              {/* Role Switcher Pill */}
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
                <button
                  onClick={() => switchRole("HOUSEHOLD")}
                  className={`px-2 py-1 rounded-md transition-all flex items-center space-x-1 ${
                    role === "HOUSEHOLD"
                      ? "bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 font-semibold shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                  title="Household"
                >
                  <User className="w-3 h-3" />
                  <span className="hidden md:inline">{lang === "bn" ? "গৃহস্থ" : "Household"}</span>
                </button>
                <button
                  onClick={() => switchRole("COLLECTOR")}
                  className={`px-2 py-1 rounded-md transition-all flex items-center space-x-1 ${
                    role === "COLLECTOR"
                      ? "bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 font-semibold shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                  title="Field Collector"
                >
                  <Truck className="w-3 h-3" />
                  <span className="hidden md:inline">{lang === "bn" ? "সংগ্রাহক" : "Collector"}</span>
                </button>
                <button
                  onClick={() => switchRole("ADMIN")}
                  className={`px-2 py-1 rounded-md transition-all flex items-center space-x-1 ${
                    role === "ADMIN"
                      ? "bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 font-semibold shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                  title="Company Admin"
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span className="hidden md:inline">{lang === "bn" ? "অ্যাডমিন" : "Admin"}</span>
                </button>
              </div>

              {/* Language Switch */}
              <button
                onClick={toggleLang}
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center space-x-1 text-xs font-semibold"
                title="Toggle Language"
              >
                <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{lang === "bn" ? "EN" : "বাং"}</span>
              </button>

              {/* Dark Mode Toggle */}
              <button
                onClick={toggleDarkMode}
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Toggle Theme"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              </button>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-1">
            <button
              onClick={() => {
                setTourOpen(true);
                setMobileMenuOpen(false);
              }}
              className="w-full text-left flex items-center space-x-2 px-3 py-2 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-semibold"
            >
              <Sparkles className="w-4 h-4" />
              <span>{lang === "bn" ? "ভিডিও ডেমো ট্যুর চালান" : "Run Guided Demo Tour"}</span>
            </button>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Guided Demo Tour Modal */}
      {tourOpen && <DemoTourModal isOpen={tourOpen} onClose={() => setTourOpen(false)} />}
    </>
  );
}
