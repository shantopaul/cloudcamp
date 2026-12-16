"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import { useTranslation } from "@/hooks/useTranslation";
import {
  Building2,
  Users,
  Calendar,
  CheckCircle2,
  Plus,
  ArrowRight,
  ShieldCheck,
  Scale,
} from "lucide-react";

export default function BuildingGroupPage() {
  const { lang } = useTranslation();

  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [flatNumberInput, setFlatNumberInput] = useState("");
  const [joinedSuccess, setJoinedSuccess] = useState(false);

  // Demo seeded building group
  const building = {
    nameEn: "Green Heights Apartments",
    nameBn: "গ্রিন হাইটস অ্যাপার্টমেন্ট",
    address: "Plot 18, Road 8/A, Dhanmondi, Dhaka",
    joinCode: "GH-DH-24",
    flatsCount: 24,
    monthlyPickupDay: 15,
    participatingFlats: [
      { flat: "4-B", name: "Sadia Begum (Coordinator)", kg: 18.0, categories: ["Newspaper", "PET"] },
      { flat: "2-A", name: "Farhana Akter", kg: 15.0, categories: ["Cardboard", "Iron"] },
      { flat: "6-C", name: "Kamal Hossain", kg: 12.5, categories: ["Books", "Plastic"] },
    ],
  };

  const totalKg = building.participatingFlats.reduce((sum, f) => sum + f.kg, 0);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput || !flatNumberInput) return;
    setJoinedSuccess(true);
  };

  return (
    <AuthGuard allowedRoles={["HOUSEHOLD", "ADMIN"]} titleEn="Apartment Building Group" titleBn="বিল্ডিং গ্রুপ">
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Building2 className="w-6 h-6 text-blue-600" />
              <span>{lang === "bn" ? "অ্যাপার্টমেন্ট ভবন যৌথ পিকআপ" : "Apartment Building Pickup Day"}</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {lang === "bn"
                ? "পুরো ভবনের সকল ফ্ল্যাটের ভাঙারি একসাথে সংগ্রহ—এক স্টপে কাভার্ড ভ্যান বা পিকআপ সার্ভিস।"
                : "Coordinate monthly scrap collection across all flats in your building as a single stop."}
            </p>
          </div>

          <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-mono font-bold border border-blue-200">
            <span>Join Code: {building.joinCode}</span>
          </div>
        </div>

        {/* Building Stats Card */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-lg space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              {lang === "bn" ? "নিবন্ধিত অ্যাপার্টমেন্ট গ্রুপ" : "Registered Building Group"}
            </span>
            <span className="text-blue-100 flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{lang === "bn" ? `প্রতি মাসের ${building.monthlyPickupDay} তারিখ` : `Monthly pickup: Day ${building.monthlyPickupDay}`}</span>
            </span>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white">
              {lang === "bn" ? building.nameBn : building.nameEn}
            </h2>
            <p className="text-xs text-blue-100 mt-0.5">{building.address}</p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/15 text-center">
            <div>
              <span className="text-xs text-blue-200 block">{lang === "bn" ? "মোট ফ্ল্যাট" : "Total Flats"}</span>
              <span className="text-xl font-black">{building.flatsCount} {lang === "bn" ? "টি" : "flats"}</span>
            </div>
            <div>
              <span className="text-xs text-blue-200 block">{lang === "bn" ? "অংশগ্রহণকারী" : "Joined"}</span>
              <span className="text-xl font-black">{building.participatingFlats.length} {lang === "bn" ? "টি ফ্ল্যাট" : "flats"}</span>
            </div>
            <div>
              <span className="text-xs text-blue-200 block">{lang === "bn" ? "একত্রিত ওজন" : "Combined Weight"}</span>
              <span className="text-xl font-black">{totalKg} {lang === "bn" ? "কেজি" : "kg"}</span>
            </div>
          </div>
        </div>

        {/* Participating Flats Table */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
              <Users className="w-4 h-4 text-emerald-600" />
              <span>{lang === "bn" ? "অংশগ্রহণকারী ফ্ল্যাট ও অনুমিত ওজন" : "Participating Flats & Scrap Summary"}</span>
            </h3>
            <span className="text-xs text-emerald-600 font-bold">
              {lang === "bn" ? "১টি স্টপ হিসেবে রুট প্ল্যান" : "1 Route Stop"}
            </span>
          </div>

          <div className="space-y-2">
            {building.participatingFlats.map((flat, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center font-mono">
                    {flat.flat}
                  </span>
                  <div>
                    <h5 className="font-bold text-slate-800 dark:text-slate-200">{flat.name}</h5>
                    <span className="text-slate-400 text-[11px]">{flat.categories.join(", ")}</span>
                  </div>
                </div>

                <div className="text-right font-bold text-slate-800 dark:text-slate-200">
                  {flat.kg} {lang === "bn" ? "কেজি" : "kg"}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Join Form */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            {lang === "bn" ? "অন্য কোনো ভবনের কোড দিয়ে যোগ দিন" : "Join Another Building Group with Code"}
          </h3>

          {joinedSuccess ? (
            <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>{lang === "bn" ? "অভিনন্দন! আপনি সফলভাবে এই ভবনের যৌথ সংগ্রহ গ্রুপে যুক্ত হয়েছেন।" : "Successfully joined building collection group!"}</span>
            </div>
          ) : (
            <form onSubmit={handleJoin} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder={lang === "bn" ? "বিল্ডিং কোড (যেমন GH-DH-24)" : "Join Code (e.g. GH-DH-24)"}
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value)}
                className="text-xs font-mono p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <input
                type="text"
                placeholder={lang === "bn" ? "আপনার ফ্ল্যাট নম্বর (যেমন 5-A)" : "Flat Number (e.g. 5-A)"}
                value={flatNumberInput}
                onChange={(e) => setFlatNumberInput(e.target.value)}
                className="text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors"
              >
                {lang === "bn" ? "গ্রুপে যুক্ত হোন" : "Join Group"}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
    </AuthGuard>
  );
}
