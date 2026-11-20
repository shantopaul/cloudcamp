"use client";

import React, { useState } from "react";
import { getUniformMeta, deriveUniformCode } from "@/lib/uniform";
import { ShieldCheck, Shirt, RotateCw } from "lucide-react";

interface UniformBadgePreviewProps {
  companyIdNumber?: string | null;
  uniformCode?: string | null;
  uniformColor?: string | null;
  collectorName?: string | null;
  uniformIssued?: boolean;
  lang?: "bn" | "en";
  compact?: boolean;
}

export default function UniformBadgePreview({
  companyIdNumber = "BG-COL-001",
  uniformCode,
  uniformColor = "emerald",
  collectorName = "Karim Mia",
  uniformIssued = true,
  lang = "en",
  compact = false,
}: UniformBadgePreviewProps) {
  const [side, setSide] = useState<"front" | "back">("front");
  const meta = getUniformMeta(uniformColor);
  const code = deriveUniformCode(companyIdNumber, uniformCode);
  const idNum = companyIdNumber || "BG-COL-001";
  const shortName = (collectorName || "COLLECTOR").split("(")[0].trim().slice(0, 18);

  return (
    <div
      className={`rounded-2xl border-2 ${meta.borderClass} bg-white dark:bg-slate-900 overflow-hidden shadow-md`}
    >
      {/* Top Bar */}
      <div
        className={`px-4 py-2.5 bg-gradient-to-r ${meta.gradientClass} text-white flex items-center justify-between`}
      >
        <div className="flex items-center space-x-2">
          <Shirt className="w-4 h-4 text-white" />
          <span className="text-xs font-bold tracking-wide">
            {lang === "bn"
              ? "অফিসিয়াল ব্র্যান্ড ইউনিফর্ম ও ইউনিক কোড"
              : "Official Brand Uniform & Unique Code"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSide(side === "front" ? "back" : "front")}
          className="inline-flex items-center space-x-1 text-[10px] font-bold uppercase tracking-wider bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-full transition-colors print:hidden"
        >
          <RotateCw className="w-3 h-3" />
          <span>
            {side === "front"
              ? lang === "bn"
                ? "পেছনের অংশ দেখুন"
                : "Back View"
              : lang === "bn"
              ? "সামনের অংশ দেখুন"
              : "Front View"}
          </span>
        </button>
      </div>

      <div className={`${compact ? "p-4" : "p-5"} flex flex-col sm:flex-row items-center gap-5`}>
        {/* Brand-Colored Vest / Dress SVG Illustration */}
        <div className="relative shrink-0 flex flex-col items-center">
          <svg
            viewBox="0 0 240 250"
            className={compact ? "w-36 h-38" : "w-48 h-50"}
            role="img"
            aria-label={`BhangariGo ${meta.nameEn} uniform with unique code ${code}`}
          >
            <defs>
              <linearGradient id={`vestGrad-${meta.key}-${side}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={meta.primaryHex} />
                <stop offset="100%" stopColor={meta.darkHex} />
              </linearGradient>
              <filter id="vestShadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.18" />
              </filter>
            </defs>

            {/* Sleeves (short polo sleeves under vest) */}
            <path
              d="M52 46 L16 86 L42 108 L64 82 Z"
              fill={meta.collarHex}
              opacity="0.9"
            />
            <path
              d="M188 46 L224 86 L198 108 L176 82 Z"
              fill={meta.collarHex}
              opacity="0.9"
            />

            {/* Main Brand-Colored Vest Body */}
            <path
              d={
                side === "front"
                  ? "M66 26 L94 26 L120 68 L146 26 L174 26 L192 52 L182 96 L186 226 Q186 236 174 236 L66 236 Q54 236 54 226 L58 96 L48 52 Z"
                  : "M66 26 Q120 42 174 26 L192 52 L182 96 L186 226 Q186 236 174 236 L66 236 Q54 236 54 226 L58 96 L48 52 Z"
              }
              fill={`url(#vestGrad-${meta.key}-${side})`}
              stroke={meta.collarHex}
              strokeWidth="2.5"
              filter="url(#vestShadow)"
            />

            {/* Inner Collar / Neckline */}
            {side === "front" ? (
              <>
                <path
                  d="M94 26 L120 68 L146 26 Q120 36 94 26 Z"
                  fill="#0f172a"
                  opacity="0.85"
                />
                {/* Center zipper line */}
                <line
                  x1="120"
                  y1="68"
                  x2="120"
                  y2="235"
                  stroke={meta.collarHex}
                  strokeWidth="3"
                  strokeDasharray="4 2"
                />
              </>
            ) : (
              <path
                d="M90 29 Q120 44 150 29 Q120 36 90 29 Z"
                fill={meta.collarHex}
              />
            )}

            {/* High-Vis Reflective Shoulder & Waist Stripes */}
            <rect x="68" y="30" width="12" height="122" rx="3" fill={meta.stripeHex} opacity="0.85" />
            <rect x="160" y="30" width="12" height="122" rx="3" fill={meta.stripeHex} opacity="0.85" />
            <rect x="56" y="156" width="128" height="14" rx="2" fill={meta.stripeHex} opacity="0.92" />
            <rect x="55" y="182" width="130" height="14" rx="2" fill={meta.stripeHex} opacity="0.92" />

            {side === "front" ? (
              <>
                {/* Left Chest Brand Patch */}
                <rect x="64" y="84" width="48" height="36" rx="6" fill="#ffffff" opacity="0.95" />
                <text
                  x="88"
                  y="99"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="900"
                  fill={meta.darkHex}
                  fontFamily="sans-serif"
                >
                  BHANGARI
                </text>
                <text
                  x="88"
                  y="110"
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="800"
                  fill="#0f172a"
                  fontFamily="sans-serif"
                >
                  GO ✓
                </text>

                {/* Right Chest Printed Unique Code Badge */}
                <rect x="128" y="84" width="50" height="36" rx="6" fill="#0f172a" />
                <text
                  x="153"
                  y="96"
                  textAnchor="middle"
                  fontSize="6.5"
                  fontWeight="700"
                  fill={meta.stripeHex}
                  fontFamily="sans-serif"
                >
                  UNIQUE CODE
                </text>
                <text
                  x="153"
                  y="111"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="900"
                  fill="#ffffff"
                  fontFamily="monospace"
                >
                  {code}
                </text>

                {/* Lower Pocket ID Tag */}
                <rect x="130" y="204" width="46" height="20" rx="4" fill="#ffffff" opacity="0.92" />
                <text
                  x="153"
                  y="217"
                  textAnchor="middle"
                  fontSize="7"
                  fontWeight="800"
                  fill="#0f172a"
                  fontFamily="monospace"
                >
                  {idNum}
                </text>
              </>
            ) : (
              <>
                {/* Back Large Brand Banner */}
                <rect x="64" y="62" width="112" height="24" rx="5" fill="#ffffff" opacity="0.95" />
                <text
                  x="120"
                  y="78"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="900"
                  fill={meta.darkHex}
                  fontFamily="sans-serif"
                  letterSpacing="1"
                >
                  BHANGARIGO
                </text>

                {/* Back Oversized Unique Code Plate */}
                <rect
                  x="62"
                  y="94"
                  width="116"
                  height="52"
                  rx="8"
                  fill="#0f172a"
                  stroke={meta.stripeHex}
                  strokeWidth="2"
                />
                <text
                  x="120"
                  y="110"
                  textAnchor="middle"
                  fontSize="7.5"
                  fontWeight="700"
                  fill={meta.stripeHex}
                  fontFamily="sans-serif"
                  letterSpacing="1.2"
                >
                  VERIFIED COLLECTOR CODE
                </text>
                <text
                  x="120"
                  y="134"
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="900"
                  fill="#ffffff"
                  fontFamily="monospace"
                >
                  {code}
                </text>

                {/* Bottom Name Print */}
                <text
                  x="120"
                  y="218"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="700"
                  fill="#ffffff"
                  opacity="0.95"
                  fontFamily="sans-serif"
                >
                  {shortName.toUpperCase()}
                </text>
              </>
            )}
          </svg>

          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">
            {side === "front"
              ? lang === "bn"
                ? "সামনের দিক (Front)"
                : "Front Side"
              : lang === "bn"
              ? "পেছনের দিক (Back Print)"
              : "Back Print"}
          </span>
        </div>

        {/* Uniform Specs & Unique Code Breakdown */}
        <div className="flex-1 w-full space-y-3 text-left">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              {lang === "bn" ? "ইউনিফর্মে মুদ্রিত ইউনিক কোড" : "Printed Uniform Unique Code"}
            </span>
            <div className="mt-1 flex items-center flex-wrap gap-2">
              <span className="text-xl font-mono font-black tracking-wider px-3 py-1 rounded-xl bg-slate-900 text-white dark:bg-slate-800 border border-slate-700 shadow-xs">
                {code}
              </span>
              {uniformIssued && (
                <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{lang === "bn" ? "ইস্যুকৃত" : "Issued"}</span>
                </span>
              )}
            </div>
          </div>

          {/* Brand Color Swatch */}
          <div className={`p-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80 ${meta.badgeBgClass}`}>
            <div className="flex items-center space-x-2.5">
              <span
                className="w-7 h-7 rounded-lg shadow-inner border-2 border-white shrink-0"
                style={{ backgroundColor: meta.primaryHex }}
                title={meta.primaryHex}
              />
              <div className="min-w-0">
                <div className={`text-xs font-bold ${meta.badgeTextClass}`}>
                  {lang === "bn" ? meta.nameBn : meta.nameEn}
                  <span className="ml-1.5 font-mono text-[10px] opacity-75">
                    {meta.primaryHex.toUpperCase()}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400">
                  {lang === "bn" ? meta.dressTypeBn : meta.dressTypeEn}
                </div>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            {lang === "bn"
              ? `দোরগোড়ায় সংগ্রাহকের পোশাকের রঙ (${meta.nameBn}) এবং বুকে/পিঠে মুদ্রিত কোড (${code}) এই কার্ডের সাথে মিলিয়ে নিন।`
              : `Match the collector's ${meta.nameEn} uniform color and the printed code (${code}) on their chest/back before handing over scrap.`}
          </div>
        </div>
      </div>
    </div>
  );
}
