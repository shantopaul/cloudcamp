"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/hooks/useTranslation";
import { demoSignIn } from "@/lib/auth-client";
import {
  Sparkles,
  X,
  ArrowRight,
  ShieldCheck,
  Camera,
  Users,
  Truck,
  Scale,
  Receipt,
  Leaf,
  CheckCircle2,
} from "lucide-react";

interface DemoTourModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DemoTourModal({ isOpen, onClose }: DemoTourModalProps) {
  const { lang } = useTranslation();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [navigating, setNavigating] = useState(false);

  if (!isOpen) return null;

  const steps = [
    {
      step: 1,
      titleBn: "১. অ্যাডমিন কর্তৃক বাজার যাচাই ও মূল্য ব্যবস্থাপনা",
      titleEn: "1. Admin Market Rate Review & Published Pricing",
      role: "ADMIN" as const,
      route: "/admin/prices",
      icon: ShieldCheck,
      color: "from-blue-600 to-indigo-600",
      descBn:
        "কোম্পানি অ্যাডমিন ঢাকার প্রচলিত বাজার যাচাইয়ের (BanglaBin/Bhangari.com) সাপেক্ষে দর নির্ধারণ করেন। ৩০% এর বেশি পরিবর্তন হলে স্বয়ংক্রিয় সতর্কবার্তা দেখায়। কোনো এআই মডেল দাম নির্ধারণ করে না।",
      descEn:
        "Admin reviews market reference ranges and manages official company rates. Strict rules: changes >30% trigger safety warnings. No AI hallucinated prices.",
      highlightBn: "ফিচার: বাজার রেফারেন্স রেঞ্জ, এ/বি/সি গ্রেড গুণক, ড্রাফট ও পাবলিশ এবং ওয়ান-ক্লিক রোলব্যাক।",
      highlightEn: "Features: Market reference range comparison, Grade multipliers, Draft->Publish, and 1-Click Rollback.",
    },
    {
      step: 2,
      titleBn: "২. গৃহস্থ কর্তৃক ছবি আপলোড ও এআই ভিশন বিশ্লেষণ",
      titleEn: "2. Household Photo Upload & AI Vision Inspection",
      role: "HOUSEHOLD" as const,
      route: "/household/new-pickup",
      icon: Camera,
      color: "from-emerald-600 to-teal-600",
      descBn:
        "গৃহস্থ ভাঙারির ছবি আপলোড করেন। জেমিনাই এআই ভিশন শুধুমাত্র পণ্যের ধরন, গ্রেড ও বিপদ (যেমন ভাঙা কাঁচ) চিহ্নিত করে। এআই কখনোই কোনো ওজন বা দাম দেয় না।",
      descEn:
        "Household snaps scrap photo. AI vision classifies CATEGORY, CONDITION, and HAZARDS only. Never produces price or weight. User confirms choices.",
      highlightBn: "ফিচার: জেমিনাই ভিশন এপিআই, প্লাস্টিক/কাগজ মিশ্রণ সতর্কতা, আনুমানিক সম্ভাব্য মূল্য সীমা।",
      highlightEn: "Features: Gemini Vision API, sorting guidance, estimated price ranges based on locked rates.",
    },
    {
      step: 3,
      titleBn: "৩. প্রতিবেশী বান্ডিলিং ও যৌথ পিকআপ",
      titleEn: "3. Neighbor Bundling & Apartment Building Groups",
      role: "HOUSEHOLD" as const,
      route: "/household/invite",
      icon: Users,
      color: "from-purple-600 to-pink-600",
      descBn:
        "অল্প ভাঙারির জন্য একা গাড়ি আসে না। একই এলাকার অন্তত ৩টি বাড়ি বা ৫০ কেজি ভাঙারি যুক্ত হলে স্বয়ংক্রিয়ভাবে পিকআপ 'কনফার্ম' হয়।",
      descEn:
        "Prevents empty trips. A dispatch triggers only when neighboring homes reach threshold (e.g. 3 stops or 50 kg). Progress bar shows live status.",
      highlightBn: "ফিচার: লাইভ প্রগ্রেস বার ('৩টির মধ্যে ২টি সম্পন্ন'), শেয়ারযোগ্য কিউআর কোড ও লিংক।",
      highlightEn: "Features: Live neighbor progress, shareable QR invite link, apartment building groups.",
    },
    {
      step: 4,
      titleBn: "৪. স্বয়ংক্রিয় যানবাহন নির্বাচন (Vehicle Sizing)",
      titleEn: "4. Fleet Dispatch & Automated Vehicle Sizing",
      role: "ADMIN" as const,
      route: "/admin/dispatch",
      icon: Truck,
      color: "from-amber-600 to-orange-600",
      descBn:
        "মোট স্টপ ও আনুমানিক ওজনের ওপর ভিত্তি করে ডাটাবেজ উপযুক্ত যান বাছাই করে (রিকশা ভ্যান / ছোট পিকআপ / কাভার্ড ভ্যান) এবং রুট সাজায়।",
      descEn:
        "Database dynamically assigns vehicle type based on total stops and estimated kg. Explains decision rationale transparently.",
      highlightBn: "সিদ্ধান্তের উদাহরণ: '১২টি স্টপ, ~২৬০ কেজি → ছোট পিকআপ (ধারণক্ষমতা ৫০০ কেজি)'।",
      highlightEn: "Decision example: '12 stops, ~260 kg → Small Pickup (capacity 500 kg)'.",
    },
    {
      step: 5,
      titleBn: "৫. দোরগোড়ায় ডিজিটাল স্কেল ও ওটিপি যাচাই",
      titleEn: "5. Doorstep Scale Weighing & One-Time Code Verification",
      role: "COLLECTOR" as const,
      route: "/collector",
      icon: Scale,
      color: "from-cyan-600 to-blue-600",
      descBn:
        "ফেরিওয়ালা দোরগোড়ায় পৌঁছালে গৃহস্থের ৬ ডিজিটের ওটিপি প্রবেশ করিয়ে ডিজিটাল স্কেলে মেপে ওজন এন্ট্রি দেন। সংগ্রাহক দাম এডিট করতে পারেন না।",
      descEn:
        "Collector verifies 6-digit one-time code, weighs items with digital scale. Prices are strictly read-only and locked to published version.",
      highlightBn: "ফিচার: ৬ ডিজিটের সুরক্ষা কোড, লক করা রেট দিয়ে দাম গণনা, অবৈধ পণ্য প্রত্যাখ্যান।",
      highlightEn: "Features: One-time verification code, immutable scale calculation, rejected items log.",
    },
    {
      step: 6,
      titleBn: "৬. ডিজিটাল রসিদ ও স্বচ্ছ হিসাব",
      titleEn: "6. Immutable Digital Receipt & Rate Version",
      role: "HOUSEHOLD" as const,
      route: "/household/bookings",
      icon: Receipt,
      color: "from-emerald-700 to-green-600",
      descBn:
        "পিকআপ সম্পন্ন হলে গৃহস্থ রসিদ দেখতে পান—যেখানে কোন রেট ভার্সনে হিসাব করা হয়েছে এবং প্রতিটি পণ্যের প্রকৃত ওজন ও দাম স্পষ্ট থাকে।",
      descEn:
        "Detailed receipt shows exact scale weight, locked rate, rate version, and total amount. Zero hidden fees or bargaining disputes.",
      highlightBn: "ফিচার: রেট ভার্সন ট্র্যাকিং, দানকৃত বইয়ের আলাদা রসিদ ও সংগ্রাহক রেটিং।",
      highlightEn: "Features: Locked rate version audit trail, donation certificate, collector review.",
    },
    {
      step: 7,
      titleBn: "৭. পরিমাপযোগ্য পরিবেশগত প্রভাব (CO₂e Impact)",
      titleEn: "7. Environmental Impact & Circular Carbon Accounting",
      role: "ADMIN" as const,
      route: "/admin",
      icon: Leaf,
      color: "from-teal-600 to-emerald-800",
      descBn:
        "মার্কিন ইপিএ ওয়ার্ম (EPA WARM) মডেলের ভিত্তিতে প্রতি কেজি পুনর্ব্যবহার থেকে বায়ুমণ্ডলে কত কেজি কার্বন ডাই অক্সাইড সমতুল্য নির্গমন রক্ষা পেল তা দেখানো হয়।",
      descEn:
        "Transparently displays recycled kg and avoided GHG emissions using US EPA WARM factors labeled as approximate estimates.",
      highlightBn: "ফিচার: ক্যাটাগরিভিত্তিক কার্বন সাশ্রয়, ব্যক্তিগত ও সম্মিলিত ড্যাশবোর্ড।",
      highlightEn: "Features: Category-level carbon avoidance metrics, animated counters, public data disclosures.",
    },
  ];

  const current = steps[currentStep];
  const Icon = current.icon;

  const handleGoToStep = async () => {
    setNavigating(true);
    try {
      await demoSignIn(current.role);
      router.push(current.route);
      onClose();
    } finally {
      setNavigating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className={`p-5 bg-gradient-to-r ${current.color} text-white flex items-center justify-between`}>
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-xs">
              <Icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-bold uppercase tracking-wider bg-black/25 px-2 py-0.5 rounded-full">
                  Step {current.step} / {steps.length}
                </span>
                <span className="text-xs bg-white/25 px-2 py-0.5 rounded-md font-medium">
                  Role: {current.role}
                </span>
              </div>
              <h3 className="font-bold text-base mt-1 text-white">
                {lang === "bn" ? current.titleBn : current.titleEn}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-sm text-slate-700 dark:text-slate-300">
          <p className="leading-relaxed">
            {lang === "bn" ? current.descBn : current.descEn}
          </p>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-xs">
            <div className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {lang === "bn" ? current.highlightBn : current.highlightEn}
              </span>
            </div>
          </div>

          {/* Stepper Dots */}
          <div className="flex items-center justify-center space-x-1.5 pt-2">
            {steps.map((s, idx) => (
              <button
                key={s.step}
                onClick={() => setCurrentStep(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === currentStep
                    ? "w-7 bg-emerald-600 dark:bg-emerald-400"
                    : "w-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300"
                }`}
                title={`Step ${s.step}`}
              />
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <button
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            className="px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 disabled:opacity-30 hover:bg-slate-200/60 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            {lang === "bn" ? "পূর্ববর্তী" : "Previous"}
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleGoToStep}
              disabled={navigating}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center space-x-1.5 transition-all disabled:opacity-60"
            >
              <span>{navigating ? "..." : lang === "bn" ? "এই ধাপে যান" : "Go to Screen"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {currentStep < steps.length - 1 && (
              <button
                onClick={() => setCurrentStep(currentStep + 1)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                {lang === "bn" ? "পরবর্তী ধাপ" : "Next Step"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
