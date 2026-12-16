"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore } from "@/lib/store";
import { UNIFORM_COLORS, getUniformMeta, deriveUniformCode } from "@/lib/uniform";
import {
  ShieldCheck,
  Plus,
  Star,
  Truck,
  Ban,
  CheckCircle2,
  QrCode,
  UserCheck,
  Shirt,
} from "lucide-react";

export default function AdminCollectorsPage() {
  const { lang } = useTranslation();
  const { userId, authenticated } = useAppStore();

  const [collectors, setCollectors] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New collector form
  const [showAddForm, setShowAddForm] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [companyIdInput, setCompanyIdInput] = useState("");
  const [uniformCodeInput, setUniformCodeInput] = useState("");
  const [uniformColorInput, setUniformColorInput] = useState("emerald");
  const [photoUrlInput, setPhotoUrlInput] = useState("");
  const [vehicleIdInput, setVehicleIdInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCollectors = () => {
    fetch("/api/admin/collectors", {
      headers: { "x-user-id": userId },
    })
      .then((res) => res.json())
      .then((data) => {
        setCollectors(data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    fetch("/api/admin/dispatch", {
      headers: { "x-user-id": userId },
    })
      .then((res) => res.json())
      .then((data) => {
        setVehicles(data.vehicles || []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!authenticated) return;
    fetchCollectors();
  }, [userId, authenticated]);

  const handleCreateCollector = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput || !phoneInput || !companyIdInput) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/collectors", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({
          name: nameInput,
          phone: phoneInput,
          companyIdNumber: companyIdInput,
          uniformCode: uniformCodeInput || undefined,
          uniformColor: uniformColorInput,
          photoUrl: photoUrlInput || null,
          vehicleId: vehicleIdInput || null,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setShowAddForm(false);
        setNameInput("");
        setPhoneInput("");
        setCompanyIdInput("");
        setUniformCodeInput("");
        setUniformColorInput("emerald");
        fetchCollectors();
      } else {
        alert(data.error || "Failed to onboard collector");
      }
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (collectorId: string, currentActive: boolean) => {
    try {
      const res = await fetch(`/api/admin/collectors/${collectorId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({ active: !currentActive }),
      });
      if (res.ok) fetchCollectors();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUniformColorChange = async (collectorId: string, uniformColor: string) => {
    try {
      const res = await fetch(`/api/admin/collectors/${collectorId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({ uniformColor }),
      });
      if (res.ok) fetchCollectors();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <AuthGuard allowedRoles={["ADMIN"]} titleEn="Collector Management" titleBn="সংগ্রাহক ব্যবস্থাপনা">
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <div className="p-12 text-center text-xs text-slate-400">
          {lang === "bn" ? "লোড হচ্ছে..." : "Loading collectors..."}
        </div>
      </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={["ADMIN"]} titleEn="Collector Management" titleBn="সংগ্রাহক ব্যবস্থাপনা">
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {lang === "bn" ? "সনদপ্রাপ্ত সংগ্রাহক ও ফেরিওয়ালা ব্যবস্থাপনা" : "Field Collector Management"}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {lang === "bn"
                ? "মাঠকর্মী নিয়োগ, পরিচয়পত্র ইস্যু/স্থগিতকরণ এবং রেটিং মূল্যায়ন।"
                : "Onboard official field collectors, issue/suspend ID cards, and monitor customer ratings."}
            </p>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center space-x-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === "bn" ? "নতুন সংগ্রাহক যুক্ত করুন" : "Add New Collector"}</span>
          </button>
        </div>

        {/* Add Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateCollector}
            className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-4"
          >
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              {lang === "bn" ? "নতুন মাঠকর্মীর তথ্য দিন" : "Onboard Collector Details"}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder={lang === "bn" ? "পূর্ণ নাম (যেমন করিম মিয়া)" : "Full Name"}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                required
                className="text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <input
                type="text"
                placeholder={lang === "bn" ? "মোবাইল নম্বর (যেমন 01711000003)" : "Phone Number"}
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                required
                className="text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <input
                type="text"
                placeholder={lang === "bn" ? "কোম্পানি আইডি (যেমন BG-COL-004)" : "Company ID Number"}
                value={companyIdInput}
                onChange={(e) => setCompanyIdInput(e.target.value)}
                required
                className="text-xs font-mono p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <input
                type="text"
                placeholder={lang === "bn" ? "ইউনিফর্ম ইউনিক কোড (যেমন BG-UNI-004)" : "Uniform Unique Code (auto if empty)"}
                value={uniformCodeInput}
                onChange={(e) => setUniformCodeInput(e.target.value)}
                className="text-xs font-mono p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <select
                value={uniformColorInput}
                onChange={(e) => setUniformColorInput(e.target.value)}
                className="text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {Object.values(UNIFORM_COLORS).map((c) => (
                  <option key={c.key} value={c.key}>
                    {lang === "bn" ? `ব্র্যান্ড পোশাক: ${c.nameBn}` : `Brand Dress: ${c.nameEn}`}
                  </option>
                ))}
              </select>
              <input
                type="url"
                placeholder={lang === "bn" ? "ছবির লিংক (ঐচ্ছিক)" : "Photo URL (optional)"}
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
                className="text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <div className="sm:col-span-2">
                <select
                  value={vehicleIdInput}
                  onChange={(e) => setVehicleIdInput(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="">{lang === "bn" ? "যানবাহন নির্বাচন করুন (ঐচ্ছিক)" : "Select Assigned Vehicle (optional)"}</option>
                  {vehicles.map((v: any) => (
                    <option key={v.id} value={v.id}>
                      {v.icon} {v.nameEn} ({v.plateNumber || "FLEET"})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                {lang === "bn" ? "বাতিল" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                {isSubmitting ? (lang === "bn" ? "সংরক্ষণ হচ্ছে..." : "Saving...") : (lang === "bn" ? "অনবোর্ড করুন" : "Onboard Collector")}
              </button>
            </div>
          </form>
        )}

        {/* Collectors List */}
        <div className="space-y-3.5">
          {collectors.map((col) => {
            const uMeta = getUniformMeta(col.uniformColor);
            const uCode = deriveUniformCode(col.companyIdNumber, col.uniformCode);
            return (
            <div
              key={col.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center space-x-3.5">
                <img
                  src={col.photoUrl || col.user?.avatarUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"}
                  alt=""
                  className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500 shrink-0"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">{col.user?.name}</h3>
                    <span className="font-mono text-[11px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-bold text-slate-700 dark:text-slate-300">
                      {col.companyIdNumber}
                    </span>
                    <span className="inline-flex items-center space-x-1 font-mono text-[11px] bg-slate-900 text-lime-300 px-2 py-0.5 rounded font-bold">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white"
                        style={{ backgroundColor: uMeta.primaryHex }}
                      />
                      <span>{uCode}</span>
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      col.active ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                    }`}>
                      {col.active ? "ACTIVE" : "SUSPENDED"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mt-0.5">
                    {lang === "bn" ? "ফোন: " : "Phone: "}{col.user?.phone} • {lang === "bn" ? "নিযুক্ত যান: " : "Assigned: "}{col.vehicle?.nameEn || "Rickshaw Van"} • {lang === "bn" ? `পোশাক: ${uMeta.nameBn}` : `Dress: ${uMeta.nameEn}`}
                  </p>

                  <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                    <span className="flex items-center space-x-1 text-amber-500 font-bold">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{col.ratingAvg} ({col.ratingCount} {lang === "bn" ? "রিভিউ" : "reviews"})</span>
                    </span>
                    <span>•</span>
                    <span>{col.totalPickups} {lang === "bn" ? "টি সফল পিকআপ" : "completed pickups"}</span>
                  </div>
                </div>
              </div>

              {/* Uniform Color Picker, Status Toggle & Public QR link */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center space-x-1 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60" title={lang === "bn" ? "ব্র্যান্ড পোশাকের রঙ পরিবর্তন করুন" : "Change Brand Uniform Dress Color"}>
                  <Shirt className="w-3.5 h-3.5 text-slate-500" />
                  {Object.values(UNIFORM_COLORS).map((c) => (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => handleUniformColorChange(col.id, c.key)}
                      className={`w-4 h-4 rounded-full border-2 transition-transform ${
                        uMeta.key === c.key ? "border-slate-900 dark:border-white scale-115" : "border-white/70 opacity-60 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: c.primaryHex }}
                      title={c.nameEn}
                    />
                  ))}
                </div>

                <a
                  href={`/verify/${uCode}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 hover:text-emerald-600 transition-colors"
                  title="Public Uniform & QR Verification Page"
                >
                  <QrCode className="w-4 h-4" />
                </a>

                <button
                  onClick={() => handleToggleStatus(col.id, col.active)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    col.active
                      ? "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
                      : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                  }`}
                >
                  {col.active ? (lang === "bn" ? "স্থগিত করুন (Suspend)" : "Suspend") : (lang === "bn" ? "সক্রিয় করুন (Activate)" : "Activate")}
                </button>
              </div>
            </div>
            );
          })}
        </div>
      </main>
    </div>
    </AuthGuard>
  );
}
