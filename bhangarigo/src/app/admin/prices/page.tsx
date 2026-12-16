"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore } from "@/lib/store";
import {
  DollarSign,
  ShieldCheck,
  AlertTriangle,
  History,
  RotateCcw,
  CheckCircle2,
  Plus,
  Save,
  Send,
  ArrowRight,
  TrendingUp,
  Info,
} from "lucide-react";

export default function AdminPriceManagementPage() {
  const { lang } = useTranslation();
  const { userId, authenticated } = useAppStore();

  const [ratesData, setRatesData] = useState<any>(null);
  const [historyData, setHistoryData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Active Draft editing state: categoryId -> { gradeA, gradeB, gradeC }
  const [draftRates, setDraftRates] = useState<Record<string, { gradeA: number; gradeB: number; gradeC: number }>>({});
  const [draftReason, setDraftReason] = useState("");
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  // Safety confirmation modal state
  const [safetyModalOpen, setSafetyModalOpen] = useState(false);
  const [safetyWarnings, setSafetyWarnings] = useState<string[]>([]);
  const [isPublishing, setIsPublishing] = useState(false);

  // Feedback banner
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      fetch("/api/rates").then((r) => r.json()),
      fetch("/api/rates/history", { headers: { "x-user-id": userId } }).then((r) => r.json()),
    ])
      .then(([rates, hist]) => {
        setRatesData(rates);
        setHistoryData(hist);

        // Populate draft rates from existing draft OR latest published
        const sourceVersion = rates.draft || rates.published;
        if (sourceVersion?.items) {
          const initialMap: Record<string, any> = {};
          sourceVersion.items.forEach((it: any) => {
            initialMap[it.categoryId] = {
              gradeA: it.gradeA,
              gradeB: it.gradeB,
              gradeC: it.gradeC,
            };
          });
          setDraftRates(initialMap);
          setDraftReason(rates.draft?.reason || "Proposed rate revision");
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    if (!authenticated) return;
    fetchData();
  }, [userId, authenticated]);

  // Handle cell edit
  const handleRateChange = (categoryId: string, grade: "gradeA" | "gradeB" | "gradeC", value: number) => {
    setDraftRates((prev) => {
      const current = prev[categoryId] || { gradeA: 20, gradeB: 17, gradeC: 13 };
      const updated = { ...current, [grade]: value };

      // If Grade A is updated, auto-calculate Grade B (85%) and Grade C (65%) multipliers if desired
      if (grade === "gradeA") {
        updated.gradeB = Math.round(value * 0.85 * 10) / 10;
        updated.gradeC = Math.round(value * 0.65 * 10) / 10;
      }

      return {
        ...prev,
        [categoryId]: updated,
      };
    });
  };

  // Bulk Adjustment (e.g. increase all by 5%)
  const handleBulkAdjust = (percent: number) => {
    setDraftRates((prev) => {
      const next: Record<string, any> = {};
      Object.keys(prev).forEach((catId) => {
        const item = prev[catId];
        const newA = Math.round(item.gradeA * (1 + percent / 100) * 10) / 10;
        next[catId] = {
          gradeA: newA,
          gradeB: Math.round(newA * 0.85 * 10) / 10,
          gradeC: Math.round(newA * 0.65 * 10) / 10,
        };
      });
      return next;
    });
    setDraftReason((prev) => `${prev} (Bulk adjusted by ${percent > 0 ? "+" : ""}${percent}%)`);
  };

  // Create Draft (if not already existing)
  const handleCreateDraft = async () => {
    try {
      const res = await fetch("/api/rates", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({ reason: draftReason || "New draft rate proposal" }),
      });
      const data = await res.json();
      if (res.ok) {
        setFeedback({ type: "success", message: "নতুন ড্রাফট রেট ভার্সন তৈরি হয়েছে।" });
        fetchData();
      } else {
        setFeedback({ type: "error", message: data.error || "Failed to create draft" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message });
    }
  };

  // Save Draft Changes
  const handleSaveDraft = async () => {
    const draftId = ratesData?.draft?.id;
    if (!draftId) {
      await handleCreateDraft();
      return;
    }

    setIsSavingDraft(true);
    try {
      const itemsPayload = Object.keys(draftRates).map((catId) => ({
        categoryId: catId,
        ...draftRates[catId],
      }));

      const res = await fetch(`/api/rates/${draftId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({
          items: itemsPayload,
          reason: draftReason,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setFeedback({ type: "success", message: "ড্রাফট রেট সফলভাবে সংরক্ষিত হয়েছে।" });
        fetchData();
      } else {
        setFeedback({ type: "error", message: data.error || "Failed to save draft" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setIsSavingDraft(false);
    }
  };

  // Publish Draft with Safety Checks
  const handlePublishDraft = async (confirmLargeChanges = false) => {
    const draftId = ratesData?.draft?.id;
    if (!draftId) {
      alert("No active draft to publish");
      return;
    }

    setIsPublishing(true);
    try {
      const res = await fetch(`/api/rates/${draftId}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({
          confirmedLargeChanges: confirmLargeChanges,
          reason: draftReason,
        }),
      });

      const data = await res.json();

      if (res.status === 409 && data.requiresConfirmation) {
        // Trigger safety check modal
        setSafetyWarnings(data.warnings || []);
        setSafetyModalOpen(true);
      } else if (res.ok) {
        setSafetyModalOpen(false);
        setFeedback({ type: "success", message: data.message });
        fetchData();
      } else {
        setFeedback({ type: "error", message: data.error || "Publishing failed" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setIsPublishing(false);
    }
  };

  // One-click rollback
  const handleRollback = async (targetVersionId: string) => {
    if (!confirm(lang === "bn" ? "আপনি কি নিশ্চিতভাবে এই ভার্সনে রোলব্যাক করতে চান?" : "Are you sure you want to rollback to this version?")) return;

    try {
      const res = await fetch(`/api/rates/${targetVersionId}/rollback`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
      });
      const data = await res.json();
      if (res.ok) {
        setFeedback({ type: "success", message: data.message });
        fetchData();
      } else {
        setFeedback({ type: "error", message: data.error || "Rollback failed" });
      }
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message });
    }
  };

  if (loading) {
    return (
      <AuthGuard allowedRoles={["ADMIN"]} titleEn="Admin Rate Governance" titleBn="মূল্য ব্যবস্থাপনা">
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <div className="p-12 text-center text-xs text-slate-400">মূল্য তালিকা লোড হচ্ছে...</div>
      </div>
      </AuthGuard>
    );
  }

  const published = ratesData?.published;
  const draft = ratesData?.draft;

  return (
    <AuthGuard allowedRoles={["ADMIN"]} titleEn="Admin Rate Governance" titleBn="মূল্য ব্যবস্থাপনা">
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                {lang === "bn" ? "অ্যাডমিন মূল্য নিয়ন্ত্রণ ব্যবস্থা" : "Admin Rate Governance"}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                Live: Version #{published?.version || 1}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {lang === "bn" ? "ভাঙারির অফিসিয়াল ক্রয়দর ব্যবস্থাপনা" : "Scrap Rate Table & Market Comparison"}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {lang === "bn"
                ? `বর্তমান রেট কার্যকর: ${new Date(published?.publishedAt || Date.now()).toLocaleString()}`
                : `Active rates published on: ${new Date(published?.publishedAt || Date.now()).toLocaleString()}`}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            {!draft ? (
              <button
                onClick={handleCreateDraft}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === "bn" ? "নতুন ড্রাফট তৈরি করুন" : "Create New Draft"}</span>
              </button>
            ) : (
              <>
                <button
                  disabled={isSavingDraft}
                  onClick={handleSaveDraft}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs shadow-sm flex items-center space-x-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingDraft ? (lang === "bn" ? "সংরক্ষণ হচ্ছে..." : "Saving...") : (lang === "bn" ? "ড্রাফট সংরক্ষণ" : "Save Draft")}</span>
                </button>

                <button
                  disabled={isPublishing}
                  onClick={() => handlePublishDraft(false)}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md flex items-center space-x-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>{isPublishing ? (lang === "bn" ? "পাবলিশ হচ্ছে..." : "Publishing...") : (lang === "bn" ? "লাইভ পাবলিশ করুন" : "Publish Live")}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between ${
              feedback.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 text-emerald-800 dark:text-emerald-300"
                : "bg-rose-50 dark:bg-rose-950/60 border border-rose-200 text-rose-800 dark:text-rose-300"
            }`}
          >
            <span>{feedback.message}</span>
            <button onClick={() => setFeedback(null)} className="text-xs font-bold ml-2">✕</button>
          </div>
        )}

        {/* Draft Notice & Bulk Tool */}
        {draft && (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <span className="font-bold">
                  {lang === "bn"
                    ? `সক্রিয় ড্রাফট ভার্সন #${draft.version} সম্পাদনা চলছে (পাবলিশ না করা পর্যন্ত লাইভ হবে না)`
                    : `Active Draft Version #${draft.version} in progress (Changes go live only when Published)`}
                </span>
              </div>

              {/* Bulk Adjust Buttons */}
              <div className="flex items-center space-x-1.5">
                <span className="text-slate-500 text-[11px] font-semibold">{lang === "bn" ? "এক ক্লিকে পরিবর্তন:" : "Bulk Adjust:"}</span>
                <button
                  onClick={() => handleBulkAdjust(5)}
                  className="px-2 py-1 bg-white dark:bg-slate-800 rounded border border-amber-300 text-[11px] font-bold hover:bg-amber-100"
                >
                  {lang === "bn" ? "+৫%" : "+5%"}
                </button>
                <button
                  onClick={() => handleBulkAdjust(-5)}
                  className="px-2 py-1 bg-white dark:bg-slate-800 rounded border border-amber-300 text-[11px] font-bold hover:bg-amber-100"
                >
                  {lang === "bn" ? "-৫%" : "-5%"}
                </button>
                <button
                  onClick={() => handleBulkAdjust(10)}
                  className="px-2 py-1 bg-white dark:bg-slate-800 rounded border border-amber-300 text-[11px] font-bold hover:bg-amber-100"
                >
                  {lang === "bn" ? "+১০%" : "+10%"}
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <label className="font-semibold text-slate-600 shrink-0">{lang === "bn" ? "পরিবর্তনের কারণ/নোট:" : "Change Reason/Note:"}</label>
              <input
                type="text"
                value={draftReason}
                onChange={(e) => setDraftReason(e.target.value)}
                placeholder={lang === "bn" ? "উদা: পিইটি বোতলে ত্রৈমাসিক প্রণোদনা" : "e.g. Q1 incentive pricing for PET bottles"}
                className="flex-1 text-xs p-1.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900"
              />
            </div>
          </div>
        )}

        {/* RATE TABLE SCREEN */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              <span>{lang === "bn" ? "ক্যাটাগরিভিত্তিক কোয়ালিটি গ্রেড রেট টেবিল (৳/কেজি)" : "Category Rate Table & Quality Multipliers (৳/kg)"}</span>
            </h3>

            <div className="flex items-center space-x-3 text-xs text-slate-400">
              <span>{lang === "bn" ? "Grade A: 1.00× (পরিষ্কার)" : "Grade A: 1.00× (Clean)"}</span>
              <span>•</span>
              <span>{lang === "bn" ? "Grade B: 0.85× (মোটামুটি)" : "Grade B: 0.85× (Average)"}</span>
              <span>•</span>
              <span>{lang === "bn" ? "Grade C: 0.65× (ভেজা/ক্ষতিগ্রস্ত)" : "Grade C: 0.65× (Wet/Damaged)"}</span>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-3 px-3">{lang === "bn" ? "ক্যাটাগরি" : "Category"}</th>
                  <th className="py-3 px-3">{lang === "bn" ? "বাজার রেফারেন্স রেঞ্জ" : "Market Reference"}</th>
                  <th className="py-3 px-3">{lang === "bn" ? "লাইভ রেট (A)" : "Live Rate (A)"}</th>
                  <th className="py-3 px-3 text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-50/50 dark:bg-emerald-950/20">
                    {lang === "bn" ? "গ্রেড A (পরিষ্কার)" : "Grade A (Clean)"}
                  </th>
                  <th className="py-3 px-3">{lang === "bn" ? "গ্রেড B (মোটামুটি)" : "Grade B (Avg)"}</th>
                  <th className="py-3 px-3">{lang === "bn" ? "গ্রেড C (ভেজা/নোংরা)" : "Grade C (Low)"}</th>
                  <th className="py-3 px-3">{lang === "bn" ? "বাজার তুলনা" : "Market Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {published?.items?.map((item: any) => {
                  const draftVal = draftRates[item.categoryId] || {
                    gradeA: item.gradeA,
                    gradeB: item.gradeB,
                    gradeC: item.gradeC,
                  };

                  const minRef = item.category.referenceMinRate || 10;
                  const maxRef = item.category.referenceMaxRate || 30;
                  const isOutside = draftVal.gradeA < minRef || draftVal.gradeA > maxRef;
                  const isHigher = draftVal.gradeA > maxRef;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-3 font-medium text-slate-800 dark:text-slate-200">
                        <div className="flex items-center space-x-2">
                          <span className="text-xl">{item.category.icon}</span>
                          <div>
                            <div className="font-bold">{lang === "bn" ? item.category.nameBn : item.category.nameEn}</div>
                            <span className="text-[10px] text-slate-400">
                              {lang === "bn" ? `একক: প্রতি ${item.category.unit}` : `Unit: per ${item.category.unit}`}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-400">
                        ৳{minRef} – ৳{maxRef}
                      </td>

                      <td className="py-3 px-3 font-mono font-semibold text-slate-500">
                        ৳{item.gradeA}
                      </td>

                      {/* Grade A editable input */}
                      <td className="py-2 px-3 bg-emerald-50/30 dark:bg-emerald-950/10">
                        <input
                          type="number"
                          step="0.5"
                          min="1"
                          disabled={!draft}
                          value={draftVal.gradeA}
                          onChange={(e) => handleRateChange(item.categoryId, "gradeA", Number(e.target.value))}
                          className="w-20 font-bold font-mono text-xs p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-75 disabled:bg-slate-100"
                        />
                      </td>

                      {/* Grade B editable input */}
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          step="0.5"
                          min="1"
                          disabled={!draft}
                          value={draftVal.gradeB}
                          onChange={(e) => handleRateChange(item.categoryId, "gradeB", Number(e.target.value))}
                          className="w-20 font-mono text-xs p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-75 disabled:bg-slate-100"
                        />
                      </td>

                      {/* Grade C editable input */}
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          step="0.5"
                          min="1"
                          disabled={!draft}
                          value={draftVal.gradeC}
                          onChange={(e) => handleRateChange(item.categoryId, "gradeC", Number(e.target.value))}
                          className="w-20 font-mono text-xs p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-75 disabled:bg-slate-100"
                        />
                      </td>

                      {/* Market Comparison Flag */}
                      <td className="py-3 px-3">
                        {isOutside ? (
                          <span className={`inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded ${
                            isHigher
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                              : "bg-rose-100 text-rose-800"
                          }`}>
                            <AlertTriangle className="w-3 h-3" />
                            <span>{isHigher ? (lang === "bn" ? "বাজারের চেয়ে বেশি" : "Above Range") : (lang === "bn" ? "বাজারের চেয়ে কম" : "Below Range")}</span>
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
                            ✓ {lang === "bn" ? "বাজারের মধ্যে" : "In Range"}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* FULL AUDIT HISTORY & ROLLBACK */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center space-x-2">
              <History className="w-4 h-4 text-blue-600" />
              <span>{lang === "bn" ? "সম্পূর্ণ অডিট লগ ও ওয়ান-ক্লিক রোলব্যাক" : "Full Rate Audit Log & 1-Click Rollback"}</span>
            </h3>
            <span className="text-xs text-slate-400">
              {lang === "bn" ? "আইনগত ও আর্থিক নিরীক্ষার প্রমাণ" : "Legal & Financial Compliance Proof"}
            </span>
          </div>

          <div className="space-y-3">
            {historyData?.versions?.map((ver: any) => (
              <div
                key={ver.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                      Version #{ver.version}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      ver.status === "PUBLISHED"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-200 text-slate-700"
                    }`}>
                      {ver.status}
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      {new Date(ver.publishedAt || ver.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    {lang === "bn" ? "নোট: " : "Note: "}{ver.reason || (lang === "bn" ? "নিয়মিত মূল্য সমন্বয়" : "Routine price adjustment")} • {lang === "bn" ? "অ্যাডমিন: " : "Admin: "}{ver.createdBy}
                  </p>
                </div>

                {ver.status === "PUBLISHED" && ver.version !== published?.version && (
                  <button
                    onClick={() => handleRollback(ver.id)}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold text-xs transition-colors shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
                    <span>{lang === "bn" ? "এই ভার্সনে রোলব্যাক" : "Rollback to this"}</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Safety Confirmation Modal */}
        {safetyModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center space-x-2.5 text-amber-600">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="font-bold text-base">
                  {lang === "bn" ? "নিরাপত্তা নিশ্চিতকরণ প্রয়োজন" : "Safety Check Warning"}
                </h3>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400">
                {lang === "bn"
                  ? "নিম্নলিখিত আইটেমগুলোর মূল্য পরিবর্তন ৩০% এর বেশি অথবা বাজার রেফারেন্স রেঞ্জের বাইরে। আপনি কি নিশ্চিত যে এই পরিবর্তন কার্যকর করবেন?"
                  : "The following rate changes exceed 30% or fall outside the verified market reference range:"}
              </p>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 rounded-xl space-y-1.5 text-xs text-amber-900 dark:text-amber-300">
                {safetyWarnings.map((w, i) => (
                  <p key={i}>• {w}</p>
                ))}
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  onClick={() => setSafetyModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                >
                  {lang === "bn" ? "বাতিল" : "Cancel"}
                </button>
                <button
                  onClick={() => handlePublishDraft(true)}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm"
                >
                  {lang === "bn" ? "হ্যাঁ, সচেতনভাবে পাবলিশ করুন" : "Confirm & Publish Live"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
    </AuthGuard>
  );
}
