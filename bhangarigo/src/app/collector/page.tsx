"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import MapComponent from "@/components/MapComponent";
import StatusBadge from "@/components/StatusBadge";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore } from "@/lib/store";
import { getUniformMeta, deriveUniformCode } from "@/lib/uniform";
import {
  Truck,
  MapPin,
  Clock,
  ArrowRight,
  ShieldCheck,
  Scale,
  CheckCircle2,
  Phone,
  Navigation,
  Shirt,
} from "lucide-react";

export default function CollectorRoutePage() {
  const { lang } = useTranslation();
  const { userId, authenticated } = useAppStore();

  const [routeData, setRouteData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authenticated) return;
    fetch("/api/collector/route")
      .then((res) => res.json())
      .then((data) => {
        setRouteData(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [userId, authenticated]);

  const pickups = routeData?.pickups || [];
  const collector = routeData?.collector;
  const uniformMeta = getUniformMeta(collector?.uniformColor);
  const uniformCode = deriveUniformCode(collector?.companyIdNumber, collector?.uniformCode);

  // Format stops for Leaflet MapComponent
  const mapStops = pickups.map((p: any, idx: number) => ({
    id: p.id,
    stopNumber: idx + 1,
    lat: p.lat,
    lng: p.lng,
    address: p.addressText,
    householdName: p.user?.name,
    estimatedKg: p.estimatedKg,
    status: p.status,
  }));

  return (
    <AuthGuard allowedRoles={["COLLECTOR", "ADMIN"]} titleEn="Field Collector Panel" titleBn="মাঠকর্মী প্যানেল">
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Collector Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-teal-700 to-emerald-700 text-white shadow-lg">
          <div className="flex items-center space-x-3.5">
            <img
              src={collector?.photoUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"}
              alt="Collector avatar"
              className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded">
                  {lang === "bn" ? "মাঠকর্মী প্যানেল" : "Field Collector Panel"}
                </span>
                <span className="text-xs bg-emerald-900/60 px-2 py-0.5 rounded font-mono font-semibold">
                  {collector?.companyIdNumber || "BG-COL-001"}
                </span>
                <span className="inline-flex items-center space-x-1.5 text-xs bg-slate-900/75 text-lime-300 px-2.5 py-0.5 rounded font-mono font-bold border border-white/20">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-white shrink-0"
                    style={{ backgroundColor: uniformMeta.primaryHex }}
                  />
                  <span>{uniformCode}</span>
                </span>
              </div>
              <h1 className="text-xl font-bold text-white mt-1">
                {collector?.user?.name || "Karim Mia (করিম মিয়া)"}
              </h1>
              <p className="text-xs text-emerald-100 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                <span className="inline-flex items-center space-x-1">
                  <Shirt className="w-3.5 h-3.5" />
                  <span>{lang === "bn" ? uniformMeta.nameBn : uniformMeta.nameEn}</span>
                </span>
                <span>•</span>
                <span>{collector?.vehicle?.nameEn || "Eco Rickshaw Van #1"}</span>
                <span>•</span>
                <span>⭐ {collector?.ratingAvg || 4.8} ({collector?.ratingCount || 38} {lang === "bn" ? "রিভিউ" : "reviews"})</span>
              </p>
            </div>
          </div>

          <Link
            href="/collector/id-card"
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-white text-teal-800 hover:bg-teal-50 text-xs font-bold shadow-sm transition-all shrink-0"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{lang === "bn" ? "ইউনিফর্ম ও আইডি কার্ড" : "Uniform & ID Card"}</span>
          </Link>
        </div>

        {/* Route Stats Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <span className="text-[11px] text-slate-400 block">{lang === "bn" ? "আজকের মোট স্টপ" : "Total Stops"}</span>
            <span className="text-xl font-black text-slate-800 dark:text-slate-200">{pickups.length} {lang === "bn" ? "টি" : "stops"}</span>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <span className="text-[11px] text-slate-400 block">{lang === "bn" ? "সম্পন্ন স্টপ" : "Completed"}</span>
            <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
              {pickups.filter((p: any) => p.status === "COLLECTED" || p.status === "PAID").length} {lang === "bn" ? "টি" : "done"}
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <span className="text-[11px] text-slate-400 block">{lang === "bn" ? "আনুমানিক ওজন" : "Est. Total"}</span>
            <span className="text-xl font-black text-teal-600 dark:text-teal-400">
              {pickups.reduce((sum: number, p: any) => sum + (p.estimatedKg || 0), 0)} {lang === "bn" ? "কেজি" : "kg"}
            </span>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <span className="text-[11px] text-slate-400 block">{lang === "bn" ? "রুট দূরত্ব" : "Est. Distance"}</span>
            <span className="text-xl font-black text-slate-800 dark:text-slate-200">~{routeData?.totalDistanceKm || "4.2"} {lang === "bn" ? "কিমি" : "km"}</span>
          </div>
        </div>

        {/* Interactive Route Map */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
              <Navigation className="w-4 h-4 text-emerald-600" />
              <span>{lang === "bn" ? "আজকের অপ্টিমাইজড রুট মানচিত্র" : "Optimized Route Map"}</span>
            </h3>
            <span className="text-[11px] text-slate-400 font-mono">Nearest-Neighbor + 2-opt</span>
          </div>
          <MapComponent stops={mapStops} />
        </div>

        {/* Ordered Stops List */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {lang === "bn" ? "ক্রমিক স্টপ তালিকা (আজকের দায়িত্ব)" : "Ordered Stop Sequence"}
          </h3>

          {pickups.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              {lang === "bn" ? "আজকে কোনো পিকআপ নির্ধারিত নেই।" : "No pickups assigned for today."}
            </div>
          ) : (
            <div className="space-y-3">
              {pickups.map((p: any, idx: number) => {
                const isFinished = p.status === "COLLECTED" || p.status === "PAID";

                return (
                  <div
                    key={p.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      isFinished
                        ? "bg-slate-100/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-75"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm hover:border-emerald-500"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                          isFinished ? "bg-slate-300 text-slate-700" : "bg-emerald-600 text-white"
                        }`}>
                          {idx + 1}
                        </div>

                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                              {p.user?.name || "Household"}
                            </h4>
                            <StatusBadge status={p.status} />
                          </div>

                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 flex items-center space-x-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{p.addressText}</span>
                          </p>

                          <div className="text-[11px] text-slate-500 mt-1 flex items-center space-x-3">
                            <span className="flex items-center space-x-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                              <Scale className="w-3 h-3" />
                              <span>{lang === "bn" ? "আনুমানিক: ~" : "Est: ~"}{p.estimatedKg} {lang === "bn" ? "কেজি" : "kg"}</span>
                            </span>
                            <span>•</span>
                            <span className="flex items-center space-x-1 text-slate-600 dark:text-slate-400">
                              <Phone className="w-3 h-3" />
                              <span>{p.user?.phone}</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="sm:text-right">
                        <Link
                          href={`/collector/stop/${p.id}`}
                          className={`inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs ${
                            isFinished
                              ? "bg-slate-200 text-slate-700 hover:bg-slate-300"
                              : "bg-emerald-600 text-white hover:bg-emerald-700"
                          }`}
                        >
                          <span>{isFinished ? (lang === "bn" ? "রসিদ দেখুন" : "View Receipt") : (lang === "bn" ? "স্কেলে ওজন মাপুন" : "Start Weighing")}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
    </AuthGuard>
  );
}
