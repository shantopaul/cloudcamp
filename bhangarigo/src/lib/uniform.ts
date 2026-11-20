export type UniformColorKey = "emerald" | "teal" | "amber";

export interface UniformColorMeta {
  key: UniformColorKey;
  nameEn: string;
  nameBn: string;
  dressTypeEn: string;
  dressTypeBn: string;
  primaryHex: string;
  darkHex: string;
  collarHex: string;
  stripeHex: string;
  badgeBgClass: string;
  badgeTextClass: string;
  borderClass: string;
  gradientClass: string;
  swatchClass: string;
}

export const UNIFORM_COLORS: Record<UniformColorKey, UniformColorMeta> = {
  emerald: {
    key: "emerald",
    nameEn: "Brand Emerald Green",
    nameBn: "ব্র্যান্ড এমারেল্ড সবুজ",
    dressTypeEn: "Official Reflective Safety Vest & Polo",
    dressTypeBn: "অফিসিয়াল রিফ্লেক্টিভ সেফটি ভেস্ট ও পোলো",
    primaryHex: "#059669",
    darkHex: "#047857",
    collarHex: "#064e3b",
    stripeHex: "#d9f99d",
    badgeBgClass: "bg-emerald-50 dark:bg-emerald-950/60",
    badgeTextClass: "text-emerald-800 dark:text-emerald-300",
    borderClass: "border-emerald-500",
    gradientClass: "from-emerald-600 to-teal-700",
    swatchClass: "bg-emerald-600",
  },
  teal: {
    key: "teal",
    nameEn: "Fleet Teal Reflective",
    nameBn: "ফ্লিট টিল রিফ্লেক্টিভ",
    dressTypeEn: "Heavy-Fleet Reflective Field Jacket",
    dressTypeBn: "হেভি-ফ্লিট রিফ্লেক্টিভ ফিল্ড জ্যাকেট",
    primaryHex: "#0d9488",
    darkHex: "#0f766e",
    collarHex: "#134e4a",
    stripeHex: "#fef08a",
    badgeBgClass: "bg-teal-50 dark:bg-teal-950/60",
    badgeTextClass: "text-teal-800 dark:text-teal-300",
    borderClass: "border-teal-500",
    gradientClass: "from-teal-600 to-cyan-700",
    swatchClass: "bg-teal-600",
  },
  amber: {
    key: "amber",
    nameEn: "High-Vis Safety Amber",
    nameBn: "হাই-ভিস সেফটি অ্যাম্বার",
    dressTypeEn: "High-Visibility Express Zone Vest",
    dressTypeBn: "হাই-ভিজিবিলিটি এক্সপ্রেস জোন ভেস্ট",
    primaryHex: "#d97706",
    darkHex: "#b45309",
    collarHex: "#78350f",
    stripeHex: "#fef9c3",
    badgeBgClass: "bg-amber-50 dark:bg-amber-950/60",
    badgeTextClass: "text-amber-800 dark:text-amber-300",
    borderClass: "border-amber-500",
    gradientClass: "from-amber-600 to-orange-600",
    swatchClass: "bg-amber-600",
  },
};

export function getUniformMeta(color?: string | null): UniformColorMeta {
  if (color && color in UNIFORM_COLORS) {
    return UNIFORM_COLORS[color as UniformColorKey];
  }
  return UNIFORM_COLORS.emerald;
}

export function deriveUniformCode(
  companyIdNumber?: string | null,
  uniformCode?: string | null
): string {
  if (uniformCode && uniformCode.trim()) return uniformCode.trim();
  const base = (companyIdNumber || "BG-COL-001").trim();
  if (base.includes("-COL-")) {
    return base.replace("-COL-", "-UNI-");
  }
  return `BG-UNI-${base.slice(-3).toUpperCase()}`;
}
