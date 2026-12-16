"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import MapComponent from "@/components/MapComponent";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore } from "@/lib/store";
import {
  Truck,
  Calendar,
  Clock,
  Users,
  Scale,
  ShieldCheck,
  CheckCircle2,
  Navigation,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export default function AdminDispatchPage() {
  const { lang } = useTranslation();
  const { userId, authenticated } = useAppStore();

  const [dispatchData, setDispatchData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Form for creating new dispatch
  const [selectedZone, setSelectedZone] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedSlot, setSelectedSlot] = useState("morning");
  const [selectedCollector, setSelectedCollector] = useState("");
  const [isPlanning, setIsPlanning] = useState(false);
  const [planResult, setPlanResult] = useState<any>(null);

  const fetchDispatches = () => {
    fetch("/api/admin/dispatch", {
      headers: { "x-user-id": userId },
    })
      .then((res) => res.json())
      .then((data) => {
        setDispatchData(data);
        if (data.zones?.length > 0 && !selectedZone) {
          setSelectedZone(data.zones[0].id);
        }
        if (data.collectors?.length > 0 && !selectedCollector) {
          setSelectedCollector(data.collectors[0].id);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    if (!authenticated) return;
    fetchDispatches();
  }, [userId, authenticated]);

  const handlePlanDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPlanning(true);
    try {
      const res = await fetch("/api/admin/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({
          zoneId: selectedZone,
          slotDate: selectedDate,
          slotId: selectedSlot,
          collectorId: selectedCollector,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setPlanResult(data);
        fetchDispatches();
      } else {
        alert(data.error || "Dispatch planning failed");
      }
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsPlanning(false);
    }
  };

  if (loading) {
    return (
      <AuthGuard allowedRoles={["ADMIN"]} titleEn="Fleet Dispatch" titleBn="ফ্লিট ডিসপ্যাচ">
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <div className="p-12 text-center text-xs text-slate-400">
          {lang === "bn" ? "ডিসপ্যাচ লোড হচ্ছে..." : "Loading dispatch data..."}
        </div>
      </div>
      </AuthGuard>
    );
  }

  const dispatches = dispatchData?.dispatches || [];
  const vehicles = dispatchData?.vehicles || [];
  const collectors = dispatchData?.collectors || [];
  const zones = dispatchData?.zones || [];

  return (
    <AuthGuard allowedRoles={["ADMIN"]} titleEn="Fleet Dispatch" titleBn="ফ্লিট ডিসপ্যাচ">
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            {lang === "bn" ? "স্বয়ংক্রিয় ফ্লিট অ্যালগরিদম" : "Automated Fleet Optimization"}
          </span>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {lang === "bn" ? "যানবাহন নির্বাচন ও ডিসপ্যাচ প্ল্যানার" : "Dynamic Vehicle Sizing & Dispatch"}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {lang === "bn"
              ? "মোট স্টপ ও আনুমানিক ওজনের ভিত্তিতে ডাটাবেজ উপযুক্ত বাহন নির্বাচন করে ও রুট অপ্টিমাইজ করে।"
              : "Database selects optimal vehicle size from real demand and runs 2-opt route optimization."}
          </p>
        </div>

        {/* Configured Vehicle Types Fleet Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
              <Truck className="w-4 h-4 text-emerald-600" />
              <span>{lang === "bn" ? "কোম্পানির অনুমোদিত ফ্লিট ও ধারণক্ষমতা" : "Fleet Capacities (DEMO DATA)"}</span>
            </h3>
            <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold">
              ADMIN CONFIGURABLE
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {vehicles.map((v: any) => (
              <div
                key={v.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs space-y-2"
              >
                <div className="flex items-center space-x-2.5">
                  <span className="text-3xl">{v.icon}</span>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {lang === "bn" ? v.nameBn : v.nameEn}
                    </h4>
                    <span className="text-[11px] text-slate-400 font-mono">{v.plateNumber || "FLEET-01"}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-400">
                  <div>
                    <span className="text-[10px] text-slate-400 block">{lang === "bn" ? "ওজন ধারণক্ষমতা" : "Capacity"}</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{v.capacityKg} {lang === "bn" ? "কেজি" : "kg"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">{lang === "bn" ? "সর্বোচ্চ স্টপ" : "Max Stops"}</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{v.maxStops} {lang === "bn" ? "টি" : "stops"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dispatch Planner Generator Form */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>{lang === "bn" ? "নতুন ডিসপ্যাচ তৈরি ও স্বয়ংক্রিয় যানবাহন নির্ধারণ" : "Create Dispatch & Run Vehicle Sizing"}</span>
          </h3>

          <form onSubmit={handlePlanDispatch} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                {lang === "bn" ? "জোন" : "Zone"}
              </label>
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {zones.map((z: any) => (
                  <option key={z.id} value={z.id}>
                    {lang === "bn" ? z.nameBn : z.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                {lang === "bn" ? "তারিখ" : "Date"}
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                {lang === "bn" ? "সময় স্লট" : "Slot"}
              </label>
              <select
                value={selectedSlot}
                onChange={(e) => setSelectedSlot(e.target.value)}
                className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="morning">{lang === "bn" ? "সকাল ৯:০০ – ১১:০০" : "9:00 AM – 11:00 AM"}</option>
                <option value="midday">{lang === "bn" ? "সকাল ১১:০০ – ১:০০" : "11:00 AM – 1:00 PM"}</option>
                <option value="afternoon">{lang === "bn" ? "বিকাল ৩:০০ – ৫:০০" : "3:00 PM – 5:00 PM"}</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                {lang === "bn" ? "নিযুক্ত সংগ্রাহক" : "Assign Collector"}
              </label>
              <select
                value={selectedCollector}
                onChange={(e) => setSelectedCollector(e.target.value)}
                className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {collectors.map((col: any) => (
                  <option key={col.id} value={col.id}>
                    {col.user?.name} ({col.companyIdNumber})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-4 flex justify-end pt-2">
              <button
                type="submit"
                disabled={isPlanning}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-1.5 disabled:opacity-50"
              >
                <Truck className="w-4 h-4" />
                <span>{isPlanning ? (lang === "bn" ? "অ্যালগরিদম চলছে..." : "Optimizing...") : (lang === "bn" ? "ডিসপ্যাচ প্ল্যান করুন" : "Generate Optimized Dispatch")}</span>
              </button>
            </div>
          </form>

          {/* Sizing Decision Result Box */}
          {planResult && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 text-xs space-y-2">
              <div className="flex items-center space-x-2 text-emerald-800 dark:text-emerald-300 font-bold">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>{lang === "bn" ? "স্বয়ংক্রিয় যানবাহন নির্ধারণ সম্পন্ন!" : "Vehicle Sizing Decision Confirmed!"}</span>
              </div>
              <p className="text-emerald-900 dark:text-emerald-200 font-medium">
                {lang === "bn" ? planResult.decision?.reasonBn : planResult.decision?.reasonEn}
              </p>
            </div>
          )}
        </div>

        {/* Existing Dispatches List */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            {lang === "bn" ? "সকল ফ্লিট ডিসপ্যাচ ও রুট রেকর্ড" : "Fleet Dispatches History"}
          </h3>

          <div className="space-y-3">
            {dispatches.map((d: any) => (
              <div
                key={d.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs space-y-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      {lang === "bn" ? (d.zone?.nameBn || d.zone?.nameEn) : (d.zone?.nameEn || d.zone?.nameBn)}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      {d.status}
                    </span>
                  </div>

                  <span className="text-slate-400 font-mono text-[11px]">
                    {new Date(d.slotDate).toLocaleDateString()} • {d.slotId}
                  </span>
                </div>

                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                  {d.vehicleReason || (lang === "bn" ? "২টি স্টপ, ~৩৭ কেজি → ইকো রিকশা ভ্যান ১" : "2 stops, ~37 kg → Eco Rickshaw Van 1")}
                </div>

                <div className="flex items-center justify-between text-slate-500 pt-1 text-[11px]">
                  <span>{lang === "bn" ? "সংগ্রাহক: " : "Collector: "}{d.collector?.user?.name || "Karim Mia"}</span>
                  <span>{lang === "bn" ? "যানবাহন: " : "Vehicle: "}{d.vehicle?.nameEn || "Rickshaw Van"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
    </AuthGuard>
  );
}
