"use client";

import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useTranslation } from "@/hooks/useTranslation";
import {
  Recycle,
  ShieldCheck,
  Scale,
  Leaf,
  DollarSign,
  AlertTriangle,
  Truck,
  ExternalLink,
  BookOpen,
} from "lucide-react";

export default function AboutAndSourcesPage() {
  const { lang } = useTranslation();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-10 space-y-8">
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
            <BookOpen className="w-4 h-4 text-emerald-600" />
            <span>{lang === "bn" ? "স্বচ্ছতা, গবেষণা ও সততা ডকুমেন্টস" : "Transparency, Research & Integrity Disclosures"}</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">
            {lang === "bn" ? "হিসাব পদ্ধতি, বাজার গবেষণা ও উপাত্তের উৎস" : "Methodology, Price Sources & Disclosures"}
          </h1>
          <p className="text-xs text-slate-500 max-w-xl mx-auto leading-relaxed">
            {lang === "bn"
              ? "ভাঙারিগো প্ল্যাটফর্মে কোনো কৃত্রিম বা মনগড়া তথ্য প্রদর্শন করা হয় না। সকল দর বাস্তব বাজার জরিপের সাপেক্ষে নির্ধারিত।"
              : "BhangariGo operates on absolute data integrity: zero fabricated numbers, transparent emission factors, and verified market reference ranges."}
          </p>
        </div>

        {/* SECTION 1: HOW WE ESTIMATE & PRICING RULES */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center space-x-3 text-emerald-600">
            <DollarSign className="w-6 h-6" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === "bn" ? "১. মূল্য নির্ধারণের কঠোর সততা নীতি (Pricing Integrity)" : "1. Pricing & Estimation Integrity"}
            </h2>
          </div>

          <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <p>
              • <strong>{lang === "bn" ? "কোনো কৃত্রিম বা এআই-অনুমানকৃত দাম নয়:" : "Zero AI Price or Weight Estimation:"}</strong>{" "}
              {lang === "bn"
                ? "আমাদের কোনো এআই মডেল (জেমিনাই বা অন্য কোনো এলএলএম) মূল্য বা ওজন অনুমান করে না। এআই শুধুমাত্র পণ্যের ক্যাটাগরি, গ্রেড ও বিপদ (যেমন ভাঙা কাঁচ) শনাক্ত করে।"
                : "No AI model predicts or hallucinates prices or weights. The computer vision model only identifies scrap category, quality grade, and physical hazards (e.g., broken glass)."}
            </p>
            <p>
              • <strong>{lang === "bn" ? "কোম্পানির অফিসিয়াল রেট টেবিল:" : "Official Company Rate Table:"}</strong>{" "}
              {lang === "bn"
                ? "মূল্য আসে সরাসরি কোম্পানি অ্যাডমিন কর্তৃক পরিচালিত ও প্রকাশিত রেট টেবিল থেকে। প্রতিটি ক্যাটাগরি ও কোয়ালিটি গ্রেডের (A = ১.০×, B = ০.৮৫×, C = ০.৬৫×) নির্দিষ্ট দর রয়েছে।"
                : "Prices come strictly from the admin-governed live rate table (৳/kg) with deterministic quality grade multipliers (A = 1.00×, B = 0.85×, C = 0.65×)."}
            </p>
            <p>
              • <strong>{lang === "bn" ? "সম্ভাব্য মূল্য সীমা বনাম চূড়ান্ত মূল্য:" : "Estimated Range vs Doorstep Scale Finality:"}</strong>{" "}
              {lang === "bn"
                ? "বুকিংয়ের সময় ওজন অনিশ্চয়তার কারণে একটি আনুমানিক সম্ভাব্য সীমা (যেমন ৳৩০০ - ৳৪৫০) দেখানো হয়। মাঠকর্মী দোরগোড়ায় এসে ডিজিটাল স্কেলে মেপে যে ওজন পান, সেটি দিয়ে লক করা রেট ভার্সন অনুযায়ী চূড়ান্ত পরিশোধযোগ্য অর্থ হিসাব হয়।"
                : "An estimated range is displayed before booking based on household item selections. The official collector verifies item condition and weighs scrap on a certified digital scale at the doorstep to calculate final guaranteed payment."}
            </p>
          </div>
        </div>

        {/* SECTION 2: RESEARCHED MARKET PRICE SOURCES */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 text-emerald-600">
              <Scale className="w-6 h-6" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === "bn" ? "২. বাজার যাচাইকৃত মূল্য তালিকা ও গবেষণার প্রমাণ" : "2. Verified Market Scrap Rates & Evidence"}
              </h2>
            </div>
            <span className="text-xs text-slate-400">Dhaka Basis (2024–2025)</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2.5 px-3">{lang === "bn" ? "ক্যাটাগরি" : "Category"}</th>
                  <th className="py-2.5 px-3">{lang === "bn" ? "বাজার রেফারেন্স সীমা (৳/কেজি)" : "Market Reference (৳/kg)"}</th>
                  <th className="py-2.5 px-3">{lang === "bn" ? "কোম্পানির সিডেড রেট" : "Seeded Base Rate"}</th>
                  <th className="py-2.5 px-3">{lang === "bn" ? "বিশ্বস্ততা" : "Confidence"}</th>
                  <th className="py-2.5 px-3">{lang === "bn" ? "উৎস" : "Sources"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {[
                  { nameEn: "Newspaper (Newsprint)", nameBn: "সংবাদপত্র", ref: "৳25 – ৳40", seeded: "৳30", conf: "High", src: "BanglaBin, Bhangari.com" },
                  { nameEn: "Notebooks & Office Paper", nameBn: "খাতা / অফিস কাগজ", ref: "৳14 – ৳25", seeded: "৳18", conf: "High", src: "BanglaBin, TBS News" },
                  { nameEn: "Cardboard & Corrugated Box", nameBn: "কার্ডবোর্ড / কার্টুন", ref: "৳8 – ৳15", seeded: "৳10", conf: "High", src: "BanglaBin, Bhangari.com" },
                  { nameEn: "PET Bottles (Clear)", nameBn: "প্লাস্টিক বোতল (PET)", ref: "৳15 – ৳40", seeded: "৳25", conf: "Medium", src: "Bhangari.com, BanglaBin" },
                  { nameEn: "Hard Plastic (HDPE)", nameBn: "শক্ত প্লাস্টিক", ref: "৳10 – ৳22", seeded: "৳15", conf: "Medium", src: "BanglaBin, ResearchGate" },
                  { nameEn: "Glass Bottles & Cullet", nameBn: "কাঁচের বোতল", ref: "৳3 – ৳10", seeded: "৳5", conf: "Medium", src: "Bhangari.com (cullet rate)" },
                  { nameEn: "Iron & Mild Steel", nameBn: "লোহা / স্টিল", ref: "৳30 – ৳55", seeded: "৳38", conf: "High", src: "BanglaBin, Bhangari.com" },
                  { nameEn: "Aluminium Scrap", nameBn: "অ্যালুমিনিয়াম", ref: "৳180 – ৳250", seeded: "৳200", conf: "High", src: "BanglaBin, Bhangari.com" },
                  { nameEn: "Copper & Brass", nameBn: "তামা / পিতল", ref: "৳500 – ৳1200", seeded: "৳600", conf: "Medium", src: "BanglaBin, Bhangari.com" },
                  { nameEn: "Tin Sheet Metal", nameBn: "টিন / শিট মেটাল", ref: "৳25 – ৳30", seeded: "৳27", conf: "Medium", src: "BanglaBin" },
                ].map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">
                      {lang === "bn" ? row.nameBn : row.nameEn}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400">{row.ref}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-600">{row.seeded}</td>
                    <td className="py-2.5 px-3">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                        {row.conf}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">{row.src}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 3: EPA WARM CO2e FACTORS */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center space-x-3 text-teal-600">
            <Leaf className="w-6 h-6" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === "bn" ? "৩. সার্কুলার কার্বন নিঃসরণ হ্রাস গণনা (EPA WARM Model)" : "3. Carbon Accounting & EPA WARM Factors"}
            </h2>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {lang === "bn"
              ? "পুনর্ব্যবহারের ফলে নতুন কাঁচামাল উত্তোলন ও প্রক্রিয়াজাতকরণ পরিহার করার কারণে বায়ুমণ্ডলে গ্রিনহাউস গ্যাস নির্গমন রোধ হয়। আমরা মার্কিন যুক্তরাষ্ট্রের পরিবেশ সুরক্ষা সংস্থা (US EPA)-এর অফিসিয়াল WARM (Waste Reduction Model)-এর লাইফ-সাইকেল নির্গমন ফ্যাক্টর ব্যবহার করে কার্বন সাশ্রয় হিসাব করি:"
              : "Recycling avoids the massive emissions generated by virgin extraction, refining, and manufacturing. BhangariGo calculates avoided greenhouse gas emissions using life-cycle net emission factors from the United States Environmental Protection Agency (US EPA) Waste Reduction Model (WARM):"}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-slate-400 block text-[10px]">{lang === "bn" ? "সংবাদপত্র (Newsprint)" : "Newspaper (Newsprint)"}</span>
              <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">3.064 kg CO₂e / kg</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-slate-400 block text-[10px]">{lang === "bn" ? "কার্ডবোর্ড (Corrugated)" : "Cardboard (Boxes)"}</span>
              <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">3.428 kg CO₂e / kg</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-slate-400 block text-[10px]">{lang === "bn" ? "অ্যালুমিনিয়াম (Aluminium)" : "Aluminium Metal"}</span>
              <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">10.063 kg CO₂e / kg</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-slate-400 block text-[10px]">{lang === "bn" ? "পিইটি প্লাস্টিক (PET)" : "PET Plastic Bottles"}</span>
              <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">1.146 kg CO₂e / kg</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 text-xs text-teal-900 dark:text-teal-300">
            <strong>{lang === "bn" ? "উৎস:" : "Source:"}</strong> US EPA Waste Reduction Model (WARM) Version 2024 (<a href="https://www.epa.gov/warm" target="_blank" rel="noreferrer" className="underline font-bold">epa.gov/warm</a>). {lang === "bn" ? "বাংলাদেশে কোনো প্রকাশ্য পুনর্ব্যবহার কার্বন মডেল না থাকায় এটি আনুমানিক নির্দেশক হিসেবে গণ্য।" : "Public reference benchmark used as an indicative avoided-emission factor."}
          </div>
        </div>

        {/* SECTION 4: DEMO DATA DISCLOSURE */}
        <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 shadow-xs space-y-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-center space-x-2 font-bold text-amber-800 dark:text-amber-300">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <span>{lang === "bn" ? "হ্যাকথন ডেমো ডাটা ও আইনি সতর্কবার্তা (Demo Data Notice)" : "Hackathon Demo Data & Legal Disclaimers"}</span>
          </div>

          <p className="leading-relaxed">
            1. <strong>{lang === "bn" ? "কাল্পনিক ডেমো প্রোফাইল:" : "Synthetic Demo Profiles:"}</strong>{" "}
            {lang === "bn"
              ? "প্ল্যাটফর্মের প্রদর্শিত গৃহস্থের নাম (যেমন সাদিয়া বেগম), মাঠকর্মীর নাম (যেমন করিম মিয়া) এবং অ্যাপার্টমেন্ট গ্রুপ (যেমন গ্রিন হাইটস) হ্যাকথন মূল্যায়নের উদ্দেশ্যে তৈরি কাল্পনিক ডেমো উপাত্ত।"
              : "Household profiles (e.g. Sadia Begum), collector profiles (e.g. Karim Mia), and building groups (e.g. Green Heights) are synthetic demo data created strictly for hackathon evaluation."}
          </p>
          <p className="leading-relaxed">
            2. <strong>{lang === "bn" ? "যানবাহন ধারণক্ষমতা:" : "Configurable Fleet Capacities:"}</strong>{" "}
            {lang === "bn"
              ? "রিকশা ভ্যান (১৫০ কেজি), ছোট পিকআপ (৫০০ কেজি) এবং কাভার্ড ভ্যান (১৫০০ কেজি) ইত্যাদির ধারণক্ষমতা অ্যাডমিন দ্বারা পরিবর্তনযোগ্য ডেমো প্লেসহোল্ডার।"
              : "Rickshaw Van (150 kg), Small Pickup (500 kg), and Covered Van (1500 kg) payload capacities are admin-configurable demo benchmarks."}
          </p>
          <p className="leading-relaxed">
            3. <strong>{lang === "bn" ? "কার্বন ক্রেডিট সতর্কতা:" : "Carbon Metric Notice:"}</strong>{" "}
            {lang === "bn"
              ? "পরিবেশগত সাশ্রয়ের হিসাবটি সাধারণ জনসচেতনতা ও সার্কুলার অর্থনীতি মূল্যায়নের জন্য তৈরি। এটি রেগুলেটরি বা কার্বন ট্রেডিংয়ের প্রত্যয়নপত্র হিসেবে প্রযোজ্য নয়।"
              : "Avoided carbon emissions are calculated for public awareness and circular economy impact tracking, not as certified regulatory carbon offset credits."}
          </p>
        </div>
      </main>
    </div>
  );
}
