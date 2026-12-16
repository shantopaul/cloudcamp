"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { useTranslation } from "@/hooks/useTranslation";
import { useAppStore } from "@/lib/store";
import { demoSignIn, phoneOtpSignIn } from "@/lib/auth-client";
import {
  Camera,
  Upload,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Clock,
  ShieldCheck,
  Scale,
  Users,
  Heart,
  Plus,
  Trash2,
  Info,
  Lock,
} from "lucide-react";

export default function NewPickupPage() {
  const { lang } = useTranslation();
  const { userId, authenticated, user } = useAppStore();
  const router = useRouter();
  const [inlinePhone, setInlinePhone] = useState("");
  const [inlineOtp, setInlineOtp] = useState("1234");
  const [inlineAuthLoading, setInlineAuthLoading] = useState(false);
  const [inlineAuthError, setInlineAuthError] = useState("");

  // Multi-step state: 1 (Photo/AI), 2 (Categories & Grades), 3 (Estimated Range), 4 (Slot & Bundling), 5 (Confirmed)
  const [currentStep, setCurrentStep] = useState(1);

  // Form states
  const [photos, setPhotos] = useState<string[]>([]);
  const [isClassifying, setIsClassifying] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);

  // Available categories & published rates
  const [ratesData, setRatesData] = useState<any>(null);
  const [selectedItems, setSelectedItems] = useState<any[]>([
    {
      categoryId: "",
      categorySlug: "newspaper",
      nameEn: "Newspaper",
      nameBn: "সংবাদপত্র",
      icon: "📰",
      qualityGrade: "A",
      sizeBand: "one_sack",
      estimatedKg: 10,
      isDonation: false,
    },
  ]);

  // Slots & Bundling
  const [selectedZoneId, setSelectedZoneId] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedSlot, setSelectedSlot] = useState("morning");
  const [bundlingInfo, setBundlingInfo] = useState<any>(null);

  // Submitting
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<any>(null);

  useEffect(() => {
    fetch("/api/rates")
      .then((res) => res.json())
      .then((data) => {
        setRatesData(data);
        if (data.published?.items?.length > 0) {
          // Set initial category
          const first = data.published.items[0];
          setSelectedItems([
            {
              categoryId: first.categoryId,
              categorySlug: first.category.slug,
              nameEn: first.category.nameEn,
              nameBn: first.category.nameBn,
              icon: first.category.icon,
              qualityGrade: "A",
              sizeBand: "one_sack",
              estimatedKg: 10,
              isDonation: false,
            },
          ]);
        }
      })
      .catch(() => {});

    // Default zone
    fetch("/api/admin/dispatch")
      .then((res) => res.json())
      .then((data) => {
        if (data.zones?.length > 0) {
          setSelectedZoneId(data.zones[0].id);
        }
      })
      .catch(() => {});
  }, []);

  // Fetch bundling progress whenever zone, date or slot changes
  useEffect(() => {
    if (!selectedZoneId) return;
    fetch(`/api/bundling/${selectedZoneId}?date=${selectedDate}&slotId=${selectedSlot}`)
      .then((res) => res.json())
      .then((data) => setBundlingInfo(data))
      .catch(() => {});
  }, [selectedZoneId, selectedDate, selectedSlot]);

  // Handle Photo Upload Simulation & AI classification
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = async () => {
      const base64 = reader.result as string;
      setPhotos((prev) => [...prev, base64].slice(0, 5));

      // Trigger AI Classification
      setIsClassifying(true);
      try {
        const res = await fetch("/api/classify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64 }),
        });
        const data = await res.json();
        setAiResult(data);

        // Pre-fill categories from AI if recognized
        if (data.items?.length > 0 && ratesData?.published?.items) {
          const matchedItems = data.items.map((aiItem: any) => {
            const pub = ratesData.published.items.find(
              (p: any) => p.category.slug === aiItem.categorySlug
            );
            return {
              categoryId: pub?.categoryId || ratesData.published.items[0].categoryId,
              categorySlug: aiItem.categorySlug,
              nameEn: aiItem.categoryNameEn,
              nameBn: aiItem.categoryNameBn,
              icon: pub?.category?.icon || "📦",
              qualityGrade: aiItem.qualityGrade || "B",
              sizeBand: "one_sack",
              estimatedKg: 10,
              isDonation: false,
            };
          });
          setSelectedItems(matchedItems);
        }
      } catch (err) {
        console.error("AI classification error:", err);
      } finally {
        setIsClassifying(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Add Item Row
  const addItem = () => {
    if (!ratesData?.published?.items) return;
    const first = ratesData.published.items[0];
    setSelectedItems((prev) => [
      ...prev,
      {
        categoryId: first.categoryId,
        categorySlug: first.category.slug,
        nameEn: first.category.nameEn,
        nameBn: first.category.nameBn,
        icon: first.category.icon,
        qualityGrade: "B",
        sizeBand: "half_sack",
        estimatedKg: 5,
        isDonation: false,
      },
    ]);
  };

  // Remove Item Row
  const removeItem = (idx: number) => {
    setSelectedItems((prev) => prev.filter((_, i) => i !== idx));
  };

  // Update Item Row
  const updateItem = (idx: number, updates: any) => {
    setSelectedItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...updates } : item))
    );
  };

  // Calculate estimated price range
  const calculateTotalEstimate = () => {
    if (!ratesData?.published?.items) return { min: 0, max: 0, totalKg: 0 };

    let minTotal = 0;
    let maxTotal = 0;
    let totalKg = 0;

    for (const item of selectedItems) {
      if (item.isDonation) continue; // Donated items have zero payout

      const pub = ratesData.published.items.find((p: any) => p.categoryId === item.categoryId);
      const baseRate = pub?.gradeA || 20;

      const kg = Number(item.estimatedKg) || 0;
      totalKg += kg;

      // Min: 80% weight * Grade C multiplier (0.65)
      const min = kg * 0.8 * (baseRate * 0.65);
      // Max: 120% weight * Grade A multiplier (1.0)
      const max = kg * 1.2 * (baseRate * 1.0);

      minTotal += min;
      maxTotal += max;
    }

    return {
      min: Math.round(minTotal),
      max: Math.round(maxTotal),
      totalKg,
    };
  };

  const estimate = calculateTotalEstimate();

  // Final Submit
  const handleConfirmBooking = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/pickups", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId,
        },
        body: JSON.stringify({
          addressText: "House 42, Road 9/A, Dhanmondi, Dhaka",
          lat: 23.7485,
          lng: 90.3752,
          zoneId: selectedZoneId || "zone-dhanmondi-id",
          slotDate: selectedDate,
          slotId: selectedSlot,
          items: selectedItems.map((it) => ({
            categoryId: it.categoryId,
            qualityGrade: it.qualityGrade,
            sizeBand: it.sizeBand,
            estimatedKg: Number(it.estimatedKg),
            isDonation: it.isDonation,
          })),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setBookingResult(data);
        setCurrentStep(5); // Success step
      } else {
        alert(data.error || "Booking submission failed");
      }
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8">
        {/* Step Indicator Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              {lang === "bn" ? `ধাপ ${currentStep} / ৫` : `Step ${currentStep} of 5`}
            </span>
            <span>
              {currentStep === 1 && (lang === "bn" ? "ছবি ও এআই ভিশন" : "Photo & AI")}
              {currentStep === 2 && (lang === "bn" ? "স্ক্র্যাপের ধরন ও সাইজ" : "Categories & Size")}
              {currentStep === 3 && (lang === "bn" ? "আনুমানিক মূল্য সীমা" : "Price Range")}
              {currentStep === 4 && (lang === "bn" ? "তারিখ, স্লট ও বান্ডিল" : "Slot & Bundle")}
              {currentStep === 5 && (lang === "bn" ? "বুকিং নিশ্চিত" : "Confirmed")}
            </span>
          </div>

          <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-600 h-full transition-all duration-300"
              style={{ width: `${(currentStep / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* STEP 1: PHOTO & AI CLASSIFICATION */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-xl">
                  <Camera className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-bold text-lg text-slate-900 dark:text-white">
                    {lang === "bn" ? "ভাঙারির ছবি তুলুন বা আপলোড করুন" : "Upload Scrap Photos"}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {lang === "bn"
                      ? "জেমিনাই এআই ভিশন শুধুমাত্র পণ্যের ধরন, অবস্থা ও বিপজ্জনক উপাদান চিহ্নিত করবে। কোনো দাম বা ওজন অনুমান করবে না।"
                      : "AI identifies category, condition grade, and hazards only. Never produces price or weight."}
                  </p>
                </div>
              </div>

              {/* Upload Box */}
              <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors group bg-slate-50/50 dark:bg-slate-800/30">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Upload className="w-6 h-6" />
                </div>
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                  {lang === "bn" ? "ক্যামেরা দিয়ে ছবি তুলুন বা গ্যালারি থেকে সিলেক্ট করুন" : "Take Photo or Select from Gallery"}
                </span>
                <span className="text-xs text-slate-400 mt-1">
                  {lang === "bn" ? "সর্বোচ্চ ৫টি ছবি যোগ করা যাবে (JPG/PNG)" : "Up to 5 scrap photos (JPG/PNG)"}
                </span>
              </label>

              {/* Photos Gallery */}
              {photos.length > 0 && (
                <div className="flex items-center gap-3 mt-4 overflow-x-auto pb-2">
                  {photos.map((src, i) => (
                    <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-emerald-400 shrink-0">
                      <img src={src} alt="Scrap preview" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}

              {/* AI Classifying Loading */}
              {isClassifying && (
                <div className="mt-4 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-xs text-emerald-800 dark:text-emerald-300 flex items-center space-x-3 animate-pulse">
                  <Sparkles className="w-5 h-5 text-emerald-600 animate-spin" />
                  <span>{lang === "bn" ? "জেমিনাই এআই ভিশন বিশ্লেষণ করছে..." : "Gemini AI Vision analyzing scrap condition & hazards..."}</span>
                </div>
              )}

              {/* AI Detection Card */}
              {aiResult && (
                <div className="mt-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      <span>{lang === "bn" ? "এআই ভিশন বিশ্লেষণ ফলাফল" : "AI Inspection Results"}</span>
                    </span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-semibold">
                      {aiResult.source}
                    </span>
                  </div>

                  {/* Detected Items */}
                  <div className="space-y-1.5">
                    {aiResult.items?.map((it: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-2 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                        <div>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {lang === "bn" ? it.categoryNameBn : it.categoryNameEn}
                          </span>
                          <p className="text-[11px] text-slate-500">
                            {lang === "bn" ? it.explanationBn : it.explanationEn}
                          </p>
                        </div>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400">
                          {lang === "bn" ? `গ্রেড ${it.qualityGrade}` : `Grade ${it.qualityGrade}`}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Hazard Warnings */}
                  {aiResult.hazards?.length > 0 && (
                    <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-300 text-amber-900 dark:text-amber-300 space-y-1">
                      <div className="flex items-center space-x-1.5 font-bold">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <span>{lang === "bn" ? "সতর্কতা: বিপজ্জনক উপাদান চিহ্নিত" : "Hazard Warning Detected"}</span>
                      </div>
                      {aiResult.hazards.map((h: any, idx: number) => (
                        <p key={idx} className="text-[11px]">
                          • <strong>{lang === "bn" ? h.nameBn : h.nameEn}:</strong> {lang === "bn" ? h.warningBn : h.warningEn} {lang === "bn" ? h.actionRequiredBn : h.actionRequiredEn}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Sorting / Mixing Guidance */}
                  {aiResult.mixingMistakes?.length > 0 && (
                    <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 text-blue-900 dark:text-blue-300 text-[11px]">
                      <strong className="block mb-1">
                        {lang === "bn" ? "💡 পৃথকীকরণ পরামর্শ:" : "💡 Sorting Guidance:"}
                      </strong>
                      {aiResult.mixingMistakes.map((m: any, idx: number) => (
                        <p key={idx}>
                          {lang === "bn" ? m.detectedBn : m.detectedEn} → {lang === "bn" ? m.guidanceBn : m.guidanceEn}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="text-xs text-slate-500 hover:underline"
              >
                {lang === "bn" ? "ছবি ছাড়া সরাসরি নির্বাচন করুন (ম্যানুয়াল)" : "Skip photo & choose manually"}
              </button>

              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md flex items-center space-x-1.5 transition-all"
              >
                <span>{lang === "bn" ? "পরবর্তী ধাপ: স্ক্র্যাপ নির্বাচন" : "Next: Choose Categories"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: CATEGORIES, GRADES & SIZE BANDS */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-bold text-lg text-slate-900 dark:text-white">
                    {lang === "bn" ? "স্ক্র্যাপের ধরন, গ্রেড ও পরিমাণ নিশ্চিত করুন" : "Confirm Categories & Quantity"}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {lang === "bn"
                      ? "চূড়ান্ত ওজন মাঠকর্মী দোরগোড়ায় এসে ডিজিটাল স্কেলে মাপবেন।"
                      : "Collector will take the final authoritative weight with a digital scale at your doorstep."}
                  </p>
                </div>

                <button
                  onClick={addItem}
                  className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === "bn" ? "আরেকটি আইটেম যোগ করুন" : "Add Item"}</span>
                </button>
              </div>

              {/* Items List */}
              <div className="space-y-4">
                {selectedItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      {/* Category Dropdown */}
                      <div className="flex-1 mr-3">
                        <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                          {lang === "bn" ? "ক্যাটাগরি" : "Category"}
                        </label>
                        <select
                          value={item.categoryId}
                          onChange={(e) => {
                            const found = ratesData?.published?.items.find((p: any) => p.categoryId === e.target.value);
                            if (found) {
                              updateItem(idx, {
                                categoryId: found.categoryId,
                                categorySlug: found.category.slug,
                                nameEn: found.category.nameEn,
                                nameBn: found.category.nameBn,
                                icon: found.category.icon,
                              });
                            }
                          }}
                          className="w-full text-xs font-semibold p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        >
                          {ratesData?.published?.items.map((p: any) => (
                            <option key={p.categoryId} value={p.categoryId}>
                              {p.category.icon} {lang === "bn" ? p.category.nameBn : p.category.nameEn} {lang === "bn" ? `(বেস রেট: ৳${p.gradeA}/কেজি)` : `(Base rate: ৳${p.gradeA}/kg)`}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Delete item button */}
                      {selectedItems.length > 1 && (
                        <button
                          onClick={() => removeItem(idx)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors mt-4"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Quality Grade Picker */}
                      <div>
                        <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                          {lang === "bn" ? "অবস্থা / কোয়ালিটি গ্রেড" : "Quality Grade"}
                        </label>
                        <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
                          <button
                            type="button"
                            onClick={() => updateItem(idx, { qualityGrade: "A" })}
                            className={`py-1.5 px-2 rounded-lg border text-[11px] font-medium transition-all ${
                              item.qualityGrade === "A"
                                ? "bg-emerald-600 text-white border-emerald-600 font-bold"
                                : "bg-white dark:bg-slate-900 border-slate-200 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            A ({lang === "bn" ? "শুকনো ও পরিষ্কার" : "Clean 1.0x"})
                          </button>
                          <button
                            type="button"
                            onClick={() => updateItem(idx, { qualityGrade: "B" })}
                            className={`py-1.5 px-2 rounded-lg border text-[11px] font-medium transition-all ${
                              item.qualityGrade === "B"
                                ? "bg-emerald-600 text-white border-emerald-600 font-bold"
                                : "bg-white dark:bg-slate-900 border-slate-200 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            B ({lang === "bn" ? "মোটামুটি" : "Avg 0.85x"})
                          </button>
                          <button
                            type="button"
                            onClick={() => updateItem(idx, { qualityGrade: "C" })}
                            className={`py-1.5 px-2 rounded-lg border text-[11px] font-medium transition-all ${
                              item.qualityGrade === "C"
                                ? "bg-emerald-600 text-white border-emerald-600 font-bold"
                                : "bg-white dark:bg-slate-900 border-slate-200 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            C ({lang === "bn" ? "ভেজা/নোংরা" : "Wet 0.65x"})
                          </button>
                        </div>
                      </div>

                      {/* Size Band or KG Input */}
                      <div>
                        <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                          {lang === "bn" ? "আনুমানিক পরিমাণ (সাইজ বা কেজি)" : "Estimated Size / KG"}
                        </label>
                        <div className="flex items-center space-x-2">
                          <select
                            value={item.sizeBand}
                            onChange={(e) => {
                              const sb = e.target.value;
                              const kgMap: Record<string, number> = {
                                small_bag: 2,
                                half_sack: 5,
                                one_sack: 10,
                                more: 20,
                              };
                              updateItem(idx, { sizeBand: sb, estimatedKg: kgMap[sb] || 10 });
                            }}
                            className="flex-1 text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                          >
                            <option value="small_bag">{lang === "bn" ? "ছোট ব্যাগ (~২ কেজি)" : "Small Bag (~2 kg)"}</option>
                            <option value="half_sack">{lang === "bn" ? "আধা বস্তা (~৫ কেজি)" : "Half Sack (~5 kg)"}</option>
                            <option value="one_sack">{lang === "bn" ? "এক বস্তা (~১০ কেজি)" : "One Sack (~10 kg)"}</option>
                            <option value="more">{lang === "bn" ? "একাধিক বস্তা (~২০+ কেজি)" : "More than one sack (~20+ kg)"}</option>
                          </select>

                          <div className="flex items-center space-x-1 w-24">
                            <input
                              type="number"
                              min="1"
                              value={item.estimatedKg}
                              onChange={(e) => updateItem(idx, { estimatedKg: Number(e.target.value) })}
                              className="w-full text-xs font-bold p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-right"
                            />
                            <span className="text-xs text-slate-400">{lang === "bn" ? "কেজি" : "kg"}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Sell or Donate Toggle (Children's notebooks/books) */}
                    {(item.categorySlug === "notebooks" || item.categorySlug === "newspaper") && (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-2">
                          <Heart className="w-4 h-4 text-amber-500" />
                          <span className="text-slate-700 dark:text-slate-300 font-medium">
                            {lang === "bn"
                              ? "সুবিধাবঞ্চিত শিশুদের স্কুলে দান করতে চান?"
                              : "Donate to underprivileged partner school?"}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => updateItem(idx, { isDonation: !item.isDonation })}
                          className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                            item.isDonation
                              ? "bg-amber-500 text-white shadow-xs"
                              : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {item.isDonation ? (lang === "bn" ? "✓ দান করব" : "✓ Donating") : (lang === "bn" ? "বিক্রি করব" : "Selling")}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold flex items-center space-x-1"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{lang === "bn" ? "পেছনে" : "Back"}</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md flex items-center space-x-1.5 transition-all"
              >
                <span>{lang === "bn" ? "পরবর্তী ধাপ: সম্ভাব্য মূল্য দেখুন" : "Next: View Price Estimate"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: ESTIMATED PRICE RANGE */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-xl">
                  <Scale className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-bold text-lg text-slate-900 dark:text-white">
                    {lang === "bn" ? "আনুমানিক মূল্য সীমা (Estimated Price Range)" : "Estimated Price Range"}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {lang === "bn"
                      ? "কোম্পানির বর্তমান অফিসিয়াল রেট টেবিল অনুযায়ী সম্ভাব্য মূল্য সীমা।"
                      : "Calculated strictly from published company rates and estimated weight bands."}
                  </p>
                </div>
              </div>

              {/* Range Card */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white text-center shadow-lg">
                <span className="text-xs uppercase font-bold tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                  {lang === "bn" ? "প্রত্যাশিত সম্ভাব্য মূল্য সীমা" : "Expected Price Range"}
                </span>

                <div className="mt-3 text-3xl sm:text-4xl font-black tracking-tight">
                  ৳{estimate.min.toLocaleString()} – ৳{estimate.max.toLocaleString()}
                </div>

                <p className="text-xs text-emerald-100 mt-1">
                  {lang === "bn"
                    ? `আনুমানিক মোট ওজন: ~${estimate.totalKg} কেজি`
                    : `Estimated total weight: ~${estimate.totalKg} kg`}
                </p>
              </div>

              {/* Breakdown */}
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {lang === "bn" ? "আইটেমভিত্তিক সম্ভাব্য হিসাব" : "Itemized Range Breakdown"}
                </h4>
                {selectedItems.map((item, idx) => {
                  const pub = ratesData?.published?.items.find((p: any) => p.categoryId === item.categoryId);
                  const baseRate = pub?.gradeA || 20;
                  const itemMin = Math.round(item.estimatedKg * 0.8 * (baseRate * 0.65));
                  const itemMax = Math.round(item.estimatedKg * 1.2 * (baseRate * 1.0));

                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="text-xl">{item.icon}</span>
                        <div>
                          <div className="font-semibold text-slate-800 dark:text-slate-200">
                            {lang === "bn" ? item.nameBn : item.nameEn}
                            {item.isDonation && (
                              <span className="ml-1.5 text-[10px] text-amber-600 bg-amber-50 px-1 rounded font-bold">
                                {lang === "bn" ? "দান" : "DONATION"}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500">
                            ~{item.estimatedKg} {lang === "bn" ? "কেজি" : "kg"} • {lang === "bn" ? "গ্রেড" : "Grade"} {item.qualityGrade}
                          </span>
                        </div>
                      </div>

                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {item.isDonation ? (lang === "bn" ? "৳0 (দান)" : "৳0 (Donation)") : `৳${itemMin} - ৳${itemMax}`}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Strict Transparent Disclaimer */}
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 text-xs text-amber-900 dark:text-amber-300 flex items-start space-x-2.5">
                <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                <p>
                  <strong>{lang === "bn" ? "স্বচ্ছতা নীতি:" : "Transparency Notice:"}</strong>{" "}
                  {lang === "bn"
                    ? "উপরে প্রদর্শিত অংকটি একটি আনুমানিক সীমা। চূড়ান্ত মূল্য মাঠকর্মীর ডিজিটাল স্কেলের পাঠ এবং বর্তমানে কার্যকর রেট ভার্সন অনুযায়ী নির্ধারিত হবে। কোনো অনুমানভিত্তিক দাম চূড়ান্ত নয়।"
                    : "The figures above represent an estimated range. Final payment is calculated strictly from the field collector's digital scale reading at your doorstep using locked Rate Version 1."}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold flex items-center space-x-1"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{lang === "bn" ? "পেছনে" : "Back"}</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentStep(4)}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md flex items-center space-x-1.5 transition-all"
              >
                <span>{lang === "bn" ? "পরবর্তী ধাপ: স্লট ও বান্ডিলিং" : "Next: Choose Slot & Bundle"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: SLOT SELECTION & NEIGHBOR BUNDLING */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 rounded-xl">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-bold text-lg text-slate-900 dark:text-white">
                    {lang === "bn" ? "পিকআপের তারিখ, সময় ও প্রতিবেশী বান্ডিলিং" : "Date, Slot & Neighbor Bundling"}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {lang === "bn"
                      ? "আপনার এলাকায় যথেষ্ট পরিমাণ ভাঙারি জমা হলে গাড়ি ডিসপ্যাচ নিশ্চিত হবে।"
                      : "Vehicles dispatch when neighboring households reach collective threshold."}
                  </p>
                </div>
              </div>

              {/* Date Input */}
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                  {lang === "bn" ? "পিকআপের তারিখ নির্বাচন করুন" : "Select Pickup Date"}
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>

              {/* Slot Picker */}
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1">
                  {lang === "bn" ? "সময় স্লট নির্বাচন করুন" : "Select Time Slot"}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: "morning", labelBn: "সকাল ৯:০০ – ১১:০০", labelEn: "9:00 AM – 11:00 AM" },
                    { id: "midday", labelBn: "সকাল ১১:০০ – ১:০০", labelEn: "11:00 AM – 1:00 PM" },
                    { id: "afternoon", labelBn: "বিকাল ৩:০০ – ৫:০০", labelEn: "3:00 PM – 5:00 PM" },
                  ].map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlot(slot.id)}
                      className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all ${
                        selectedSlot === slot.id
                          ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/20"
                          : "bg-white dark:bg-slate-900 border-slate-200 text-slate-700"
                      }`}
                    >
                      <Clock className="w-4 h-4 mb-1 text-emerald-600" />
                      <div>{lang === "bn" ? slot.labelBn : slot.labelEn}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Bundling Progress */}
              {bundlingInfo && (
                <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-purple-900 dark:text-purple-300 flex items-center space-x-1.5">
                      <Users className="w-4 h-4 text-purple-600" />
                      <span>{lang === "bn" ? "আপনার এলাকার প্রতিবেশী বান্ডিলিং প্রগ্রেস" : "Neighbor Bundling Progress"}</span>
                    </span>
                    <span className="font-bold text-purple-700">
                      {bundlingInfo.bundling?.currentStops} / {bundlingInfo.bundling?.minStops} {lang === "bn" ? "বাড়ি" : "homes"}
                    </span>
                  </div>

                  <div className="w-full bg-purple-200 dark:bg-purple-900 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-purple-600 h-full rounded-full transition-all"
                      style={{ width: `${bundlingInfo.bundling?.progressPercent || 33}%` }}
                    />
                  </div>

                  <p className="text-[11px] text-purple-800 dark:text-purple-300">
                    {bundlingInfo.bundling?.met
                      ? (lang === "bn" ? "🎉 অভিনন্দন! থ্রেশহোল্ড পূর্ণ হয়েছে। এই স্লটে নিশ্চিত গাড়ি পাঠানো হবে।" : "🎉 Threshold met! Guaranteed vehicle dispatch.")
                      : (lang === "bn"
                          ? `গাড়ি ডিসপ্যাচের জন্য এই স্লটে আর মাত্র ${bundlingInfo.bundling?.stopsNeeded}টি বাড়ির বুকিং প্রয়োজন।`
                          : `Only ${bundlingInfo.bundling?.stopsNeeded} more neighbor booking(s) needed to confirm vehicle dispatch.`)}
                  </p>
                </div>
              )}
            </div>

            {!authenticated ? (
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-emerald-500/40 shadow-md space-y-3">
                <div className="flex items-start space-x-2.5">
                  <Lock className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {lang === "bn"
                        ? "বুকিং চূড়ান্ত করতে লগইন করুন"
                        : "Sign In to Confirm Your Pickup"}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {lang === "bn"
                        ? "দর ও ওজন হিসাব সবার জন্য উন্মুক্ত। পিকআপ কনফার্ম ও ৬-অঙ্কের ওটিপি পেতে লগইন প্রয়োজন।"
                        : "Price estimation is public. Sign in to submit the booking and receive your 6-digit doorstep OTP."}
                    </p>
                  </div>
                </div>

                {inlineAuthError && (
                  <p className="text-xs text-rose-600 font-medium">{inlineAuthError}</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="tel"
                    placeholder="01911000001"
                    value={inlinePhone}
                    onChange={(e) => setInlinePhone(e.target.value)}
                    className="text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    placeholder="OTP (1234)"
                    value={inlineOtp}
                    onChange={(e) => setInlineOtp(e.target.value)}
                    className="text-xs font-mono p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                  <button
                    type="button"
                    disabled={inlineAuthLoading}
                    onClick={async () => {
                      setInlineAuthError("");
                      setInlineAuthLoading(true);
                      try {
                        await phoneOtpSignIn({ phone: inlinePhone, otp: inlineOtp });
                      } catch (err: any) {
                        setInlineAuthError(err.message || "Sign-in failed");
                      } finally {
                        setInlineAuthLoading(false);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors disabled:opacity-60"
                  >
                    {inlineAuthLoading
                      ? "..."
                      : lang === "bn"
                      ? "ওটিপি দিয়ে লগইন"
                      : "Sign In with OTP"}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={inlineAuthLoading}
                    onClick={async () => {
                      setInlineAuthError("");
                      setInlineAuthLoading(true);
                      try {
                        await demoSignIn("HOUSEHOLD");
                      } finally {
                        setInlineAuthLoading(false);
                      }
                    }}
                    className="inline-flex items-center space-x-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {lang === "bn"
                        ? "অথবা ১-ক্লিকে ডেমো গৃহস্থ হিসেবে প্রবেশ করুন"
                        : "Or 1-click Quick Demo Household Sign-In"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    className="text-xs text-slate-500 hover:text-slate-700"
                  >
                    ← {lang === "bn" ? "পেছনে" : "Back"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center space-x-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{lang === "bn" ? "পেছনে" : "Back"}</span>
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleConfirmBooking}
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md flex items-center space-x-1.5 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>{lang === "bn" ? "বুকিং জমা হচ্ছে..." : "Submitting..."}</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {lang === "bn"
                          ? `পিকআপ চূড়ান্ত নিশ্চিত করুন (${user?.name || ""})`
                          : "Confirm Pickup Request"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 5: BOOKING CONFIRMED */}
        {currentStep === 5 && bookingResult && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center shadow-lg space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {lang === "bn" ? "আপনার ভাঙারি পিকআপ অনুরোধ গৃহীত হয়েছে!" : "Scrap Pickup Request Received!"}
            </h2>

            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              {lang === "bn"
                ? "আমাদের সনদপ্রাপ্ত ফেরিওয়ালা নির্ধারিত সময়ে আপনার ঠিকানায় উপস্থিত হবেন। ডিজিটাল স্কেলে মেপে নগদ অর্থ পরিশোধ করা হবে।"
                : "Our authenticated field collector will arrive during your selected slot. Payment will be handed over in cash after scale verification."}
            </p>

            {/* Verification One-Time Code Box */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 max-w-sm mx-auto">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {lang === "bn" ? "দোরগোড়ায় দেখানোর ওটিপি কোড" : "Doorstep Verification Code (OTP)"}
              </span>
              <div className="text-3xl font-mono font-black text-emerald-600 dark:text-emerald-400 tracking-widest mt-1">
                {bookingResult.verificationCode || "582194"}
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                {lang === "bn"
                  ? "মাঠকর্মী এলে এই কোডটি তাকে বলুন। কোড মেলানো ছাড়া পিকআপ শুরু হবে না।"
                  : "Share this code only with the arriving collector to authorize weighing."}
              </p>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => router.push(`/household/bookings/${bookingResult.pickup?.id || "demo"}`)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                {lang === "bn" ? "বুকিং বিবরণ দেখুন" : "View Booking Details"}
              </button>

              <button
                onClick={() => router.push("/household/invite")}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs"
              >
                {lang === "bn" ? "প্রতিবেশীকে আমন্ত্রণ জানান" : "Invite Neighbors"}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
