export const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function formatNum(val: number | string | null | undefined, useBengali: boolean = false, decimals: number = 0): string {
  if (val === null || val === undefined) return useBengali ? "তথ্য অপর্যাপ্ত" : "Insufficient data";
  const num = typeof val === 'string' ? parseFloat(val) : val;
  if (isNaN(num)) return useBengali ? "তথ্য অপর্যাপ্ত" : "Insufficient data";

  const formatted = decimals > 0 ? num.toFixed(decimals) : Math.round(num).toLocaleString('en-US');
  if (!useBengali) return formatted;

  return formatted.replace(/[0-9]/g, (d) => BENGALI_DIGITS[parseInt(d, 10)]);
}

export function formatPct(val: number | null | undefined, useBengali: boolean = false, decimals: number = 1): string {
  if (val === null || val === undefined) return useBengali ? "তথ্য অপর্যাপ্ত" : "Insufficient data";
  const sign = val > 0 ? "+" : "";
  const str = `${sign}${val.toFixed(decimals)}%`;
  if (!useBengali) return str;
  return str.replace(/[0-9]/g, (d) => BENGALI_DIGITS[parseInt(d, 10)]);
}

/**
 * Colorblind-safe color mapping.
 * Viridis palette for scores (Low: purple/blue -> Medium: teal -> High: vibrant yellow/green).
 * Hazard palette for disaster risk (Low: safe dark blue -> High: intense gold/amber/crimson).
 */
export function getScoreColor(score: number, inverted: boolean = false): string {
  // score is 0 to 100
  const s = Math.max(0, Math.min(100, score));
  const val = inverted ? 100 - s : s;

  if (val >= 80) return "#10b981"; // Vibrant Emerald
  if (val >= 65) return "#06b6d4"; // Vibrant Cyan
  if (val >= 50) return "#3b82f6"; // Blue
  if (val >= 35) return "#f59e0b"; // Amber
  return "#ef4444"; // Rose / Red
}

export function getRiskColor(risk: number): string {
  // 0 to 100 disaster risk (0 = very safe, 100 = catastrophic)
  if (risk <= 25) return "#059669"; // Emerald / Safe
  if (risk <= 45) return "#3b82f6"; // Blue / Moderate
  if (risk <= 65) return "#f59e0b"; // Amber / Caution
  if (risk <= 80) return "#ea580c"; // Orange / High
  return "#dc2626"; // Crimson / Severe
}

export function getConfidenceBadgeClass(conf: "High" | "Medium" | "Low"): string {
  switch (conf) {
    case "High":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800";
    case "Medium":
      return "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-300 dark:border-blue-800";
    case "Low":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800";
  }
}
