import React from 'react';
import { Flame, ShieldAlert, TrendingUp, Users, ArrowUpRight, ArrowDownRight, Compass, GitCompare, Info } from 'lucide-react';
import type { UpazilaMetric, GoalMode } from '../types';
import { translations } from '../translations';
import { formatNum, formatPct, getScoreColor, getRiskColor, getConfidenceBadgeClass } from '../utils';
import { Sparkline } from './Sparkline';

interface UpazilaCardProps {
  upazila: UpazilaMetric;
  lang: 'bn' | 'en';
  useBnNumerals: boolean;
  goal: GoalMode;
  onSelect: (upazila: UpazilaMetric) => void;
  onViewOnMap: (upazila: UpazilaMetric) => void;
  onCompare: (upazila: UpazilaMetric) => void;
}

export const UpazilaCard: React.FC<UpazilaCardProps> = ({
  upazila,
  lang,
  useBnNumerals,
  goal,
  onSelect,
  onViewOnMap,
  onCompare,
}) => {
  const t = translations[lang];
  const name = lang === 'bn' ? upazila.name_bn : upazila.name_en;
  const dist = lang === 'bn' ? upazila.district_bn : upazila.district_en;
  const div = lang === 'bn' ? upazila.division_bn : upazila.division_en;

  const matchScore = goal === 'live_there' ? upazila.scores.match_live : upazila.scores.match_invest;
  const scoreColor = getScoreColor(matchScore);
  const riskColor = getRiskColor(upazila.risk.combined);

  // 5-year forecast as primary card summary
  const fc5 = upazila.forecast['5y'];

  return (
    <div className="group relative bg-white dark:bg-gray-800/90 rounded-2xl p-5 border border-gray-200/80 dark:border-gray-700/80 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 shadow-sm hover:shadow-xl transition-all duration-200 flex flex-col justify-between">
      {/* Top Banner: Early Hot Zone badge & Confidence */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {upazila.is_early_hot_zone && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-linear-to-r from-emerald-500 to-teal-500 text-white shadow-sm shadow-emerald-500/30 animate-pulse">
              <Flame className="w-3.5 h-3.5 mr-1" />
              {t.earlyHotZoneBadge}
            </span>
          )}
          <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${getConfidenceBadgeClass(upazila.confidence)}`}>
            {upazila.confidence === 'High' ? t.confidenceHigh : upazila.confidence === 'Medium' ? t.confidenceMedium : t.confidenceLow}
          </span>
        </div>

        {/* Match Score Badge */}
        <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-gray-900/80 px-2.5 py-1 rounded-xl border border-gray-100 dark:border-gray-700">
          <div className="text-right">
            <span className="text-[10px] uppercase font-semibold text-gray-600 dark:text-gray-400 block leading-tight">
              {t.matchScore}
            </span>
            <span className="text-base font-extrabold tracking-tight" style={{ color: scoreColor }}>
              {formatNum(matchScore, useBnNumerals)}
            </span>
          </div>
          <div 
            className="w-2.5 h-8 rounded-full" 
            style={{ backgroundColor: scoreColor }}
          />
        </div>
      </div>

      {/* Main Title & Geolocation */}
      <div className="mb-3 cursor-pointer" onClick={() => onSelect(upazila)}>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors flex items-center justify-between">
          <span>{name}</span>
          <span className="text-xs font-normal text-gray-600 dark:text-gray-400">
            {lang === 'bn' ? upazila.name_en : upazila.name_bn}
          </span>
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {dist}, {div} • {formatNum(upazila.area_sqkm, useBnNumerals)} km²
        </p>
      </div>

      {/* Key Metric Grid & Sparkline */}
      <div className="grid grid-cols-2 gap-2 mb-3 bg-gray-50/70 dark:bg-gray-900/50 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800">
        <div>
          <div className="flex items-center text-[11px] text-gray-500 dark:text-gray-400 mb-0.5">
            <Users className="w-3 h-3 mr-1 text-blue-500" />
            <span>{t.densityLabel}</span>
          </div>
          <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
            {formatNum(upazila.density_2022, useBnNumerals)} / km²
          </span>

          <div className="flex items-center text-[11px] text-gray-500 dark:text-gray-400 mt-2 mb-0.5">
            <TrendingUp className="w-3 h-3 mr-1 text-emerald-500" />
            <span>{t.cagr10yrLabel}</span>
          </div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            {formatPct(upazila.cagr_10yr_pct, useBnNumerals)}/yr
          </span>
        </div>

        {/* Population Sparkline Chart */}
        <div className="flex flex-col justify-center items-end border-l border-gray-200/60 dark:border-gray-800 pl-2">
          <span className="text-[10px] text-gray-600 dark:text-gray-400 mb-1">
            {t.popHistoryProj}
          </span>
          <Sparkline data={upazila.sparkline} color={upazila.cagr_10yr_pct >= 2.0 ? "#10b981" : "#3b82f6"} />
        </div>
      </div>

      {/* Disaster Risk Bar */}
      <div className="mb-3">
        <div className="flex justify-between items-center text-xs mb-1">
          <span className="flex items-center font-medium text-gray-600 dark:text-gray-400 text-[11px]">
            <ShieldAlert className="w-3.5 h-3.5 mr-1" style={{ color: riskColor }} />
            {t.combinedRisk}
          </span>
          <span className="font-bold text-xs" style={{ color: riskColor }}>
            {formatNum(upazila.risk.combined, useBnNumerals)}/100
          </span>
        </div>
        {/* Risk progress bar */}
        <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${upazila.risk.combined}%`, backgroundColor: riskColor }}
          />
        </div>

        {/* Hazard badges pills */}
        <div className="flex items-center gap-1 mt-1.5 flex-wrap text-[10px]">
          <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
            {t.hazardFlood}: {formatNum(upazila.risk.flood, useBnNumerals)}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
            {upazila.risk.bnbc_zone.split(' ')[0]}
          </span>
          {upazila.risk.cyclone > 30 && (
            <span className="px-1.5 py-0.5 rounded bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300">
              {t.hazardCyclone}: {formatNum(upazila.risk.cyclone, useBnNumerals)}
            </span>
          )}
          {upazila.risk.river_erosion > 30 && (
            <span className="px-1.5 py-0.5 rounded bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300">
              {t.hazardErosion}: {formatNum(upazila.risk.river_erosion, useBnNumerals)}
            </span>
          )}
        </div>
      </div>

      {/* Relative Price Pressure Forecast (5Y Band) */}
      <div className="mb-4 bg-linear-to-r from-emerald-50/50 to-cyan-50/50 dark:from-gray-900 dark:to-gray-900/60 p-2.5 rounded-xl border border-emerald-100/80 dark:border-gray-800">
        <div className="flex justify-between items-center text-[11px] mb-1">
          <span className="font-semibold text-gray-700 dark:text-gray-300">
            {t.forecastTitle} ({t.horizon5y})
          </span>
          <span className="text-[10px] text-gray-600 dark:text-gray-400">
            {t.forecastRealTerms}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <div className="text-center">
            <span className="block text-[10px] text-gray-600 dark:text-gray-400">{t.lowScenario}</span>
            <span className={`font-semibold ${fc5.low >= 0 ? 'text-gray-700 dark:text-gray-300' : 'text-red-500'}`}>
              {formatPct(fc5.low, useBnNumerals)}
            </span>
          </div>
          <div className="text-center px-3 border-x border-gray-200 dark:border-gray-700">
            <span className="block text-[10px] font-medium text-emerald-700 dark:text-emerald-400">{t.baseScenario}</span>
            <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              {fc5.base >= 0 ? <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-0.5 text-red-500" />}
              {formatPct(fc5.base, useBnNumerals)}
            </span>
          </div>
          <div className="text-center">
            <span className="block text-[10px] text-gray-600 dark:text-gray-400">{t.highScenario}</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {formatPct(fc5.high, useBnNumerals)}
            </span>
          </div>
        </div>
      </div>

      {/* Card Action Buttons */}
      <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-gray-700/60 text-xs">
        <button
          onClick={() => onSelect(upazila)}
          className="flex-1 py-1.5 px-2 rounded-lg font-medium bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1 transition-colors"
        >
          <Info className="w-3.5 h-3.5" />
          <span>{t.viewDetails}</span>
        </button>

        <button
          onClick={() => onViewOnMap(upazila)}
          className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          title={t.viewOnMap}
        >
          <Compass className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
        </button>

        <button
          onClick={() => onCompare(upazila)}
          className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          title={t.addToCompare}
        >
          <GitCompare className="w-4 h-4 text-purple-600 dark:text-purple-400" />
        </button>
      </div>
    </div>
  );
};
