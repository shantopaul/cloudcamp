import React from 'react';
import { 
  X, 
  Flame, 
  ShieldAlert, 
  TrendingUp, 
  Users, 
  Building2, 
  Waves, 
  Activity, 
  Wind, 
  HelpCircle,
  FileCheck2,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import type { UpazilaMetric, GoalMode } from '../types';
import { translations } from '../translations';
import { formatNum, formatPct, getScoreColor, getRiskColor, getConfidenceBadgeClass } from '../utils';
import { Sparkline } from './Sparkline';

interface DetailModalProps {
  upazila: UpazilaMetric | null;
  isOpen: boolean;
  onClose: () => void;
  lang: 'bn' | 'en';
  useBnNumerals: boolean;
  goal: GoalMode;
  onCompare: (upazila: UpazilaMetric) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  upazila,
  isOpen,
  onClose,
  lang,
  useBnNumerals,
  goal,
  onCompare,
}) => {
  React.useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!isOpen || !upazila) return null;

  const t = translations[lang];
  const name = lang === 'bn' ? upazila.name_bn : upazila.name_en;
  const dist = lang === 'bn' ? upazila.district_bn : upazila.district_en;
  const div = lang === 'bn' ? upazila.division_bn : upazila.division_en;

  const matchScore = goal === 'live_there' ? upazila.scores.match_live : upazila.scores.match_invest;
  const scoreColor = getScoreColor(matchScore);
  const riskColor = getRiskColor(upazila.risk.combined);
  const summaryText = lang === 'bn' ? upazila.explanation.summary_bn : upazila.explanation.summary_en;

  return (
    <div 
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex justify-end transition-opacity"
    >
      <div className="relative w-full max-w-2xl bg-white dark:bg-gray-900 min-h-screen shadow-2xl p-6 md:p-8 flex flex-col justify-between overflow-y-auto border-l border-gray-200 dark:border-gray-800 animate-in slide-in-from-right duration-200">
        <div>
          {/* Header & Close */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center space-x-2">
              {upazila.is_early_hot_zone && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-linear-to-r from-emerald-500 to-teal-500 text-white shadow-sm shadow-emerald-500/30">
                  <Flame className="w-3.5 h-3.5 mr-1" />
                  {t.earlyHotZoneBadge}
                </span>
              )}
              <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${getConfidenceBadgeClass(upazila.confidence)}`}>
                {upazila.confidence === 'High' ? t.confidenceHigh : upazila.confidence === 'Medium' ? t.confidenceMedium : t.confidenceLow}
              </span>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Area Headline */}
          <div className="my-5 flex items-start justify-between">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
                <span>{name}</span>
                <span className="text-base font-medium text-gray-500 dark:text-gray-400">
                  ({lang === 'bn' ? upazila.name_en : upazila.name_bn})
                </span>
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {dist}, {div} • BBS PCODE: <span className="font-mono text-xs">{upazila.pcode}</span>
              </p>
            </div>

            {/* Score Ring / Pill */}
            <div className="text-right bg-gray-50 dark:bg-gray-800 px-4 py-2 rounded-2xl border border-gray-200 dark:border-gray-700">
              <span className="text-xs uppercase font-bold text-gray-600 dark:text-gray-400 block">
                {t.matchScore} ({goal === 'live_there' ? t.goalLive : t.goalInvest})
              </span>
              <span className="text-3xl font-black" style={{ color: scoreColor }}>
                {formatNum(matchScore, useBnNumerals)}
                <span className="text-sm font-normal text-gray-600 dark:text-gray-400">/100</span>
              </span>
            </div>
          </div>

          {/* "Why This Score" Natural Deterministic Explanation */}
          <div className="mb-6 bg-linear-to-br from-emerald-50/70 to-blue-50/50 dark:from-emerald-950/20 dark:to-blue-950/20 p-4 rounded-2xl border border-emerald-200/60 dark:border-emerald-800/40">
            <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5 mb-2">
              <HelpCircle className="w-4 h-4 text-emerald-600" />
              {t.whyThisScore}
            </h4>
            <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300 font-medium">
              {summaryText}
            </p>

            {/* Contribution Bars */}
            <div className="mt-4 pt-3 border-t border-emerald-200/40 dark:border-emerald-800/30">
              <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 block mb-2">
                {t.factorContributions}
              </span>
              <div className="space-y-2">
                {upazila.explanation.factors.map((f, i) => {
                  const factorName = lang === 'bn' ? f.factor_bn : f.factor_en;
                  const isPos = f.impact === '+';
                  return (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-gray-700 dark:text-gray-300 flex items-center">
                        <span className={`w-2 h-2 rounded-full mr-2 ${isPos ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        {factorName}
                      </span>
                      <span className={`font-bold font-mono ${isPos ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                        {formatPct(f.val_pct, useBnNumerals)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Demographic & Growth Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <div className="bg-gray-50 dark:bg-gray-800/60 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-1">
                <Users className="w-3.5 h-3.5 mr-1 text-blue-500" />
                <span>{t.densityLabel}</span>
              </div>
              <span className="text-base font-bold text-gray-900 dark:text-white">
                {formatNum(upazila.density_2022, useBnNumerals)}
              </span>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/60 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-1">
                <TrendingUp className="w-3.5 h-3.5 mr-1 text-emerald-500" />
                <span>{t.cagr10yrLabel}</span>
              </div>
              <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                {formatPct(upazila.cagr_10yr_pct, useBnNumerals)}
              </span>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/60 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-1">
                <Building2 className="w-3.5 h-3.5 mr-1 text-purple-500" />
                <span>{t.momentumScore}</span>
              </div>
              <span className="text-base font-bold text-purple-600 dark:text-purple-400">
                {formatNum(upazila.momentum_score, useBnNumerals)}/100
              </span>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/60 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-1">
                <ShieldAlert className="w-3.5 h-3.5 mr-1" style={{ color: riskColor }} />
                <span>{t.combinedRisk}</span>
              </div>
              <span className="text-base font-bold" style={{ color: riskColor }}>
                {formatNum(upazila.risk.combined, useBnNumerals)}/100
              </span>
            </div>
          </div>

          {/* Disaster Hazard Breakdown */}
          <div className="mb-6 bg-gray-50 dark:bg-gray-800/40 p-4 rounded-2xl border border-gray-200 dark:border-gray-700">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5 mb-3">
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              {t.keyRisks} (Disaster Vulnerability Sub-Scores)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-gray-700 dark:text-gray-300 flex items-center">
                    <Waves className="w-3.5 h-3.5 mr-1 text-blue-500" />
                    {t.hazardFlood}
                  </span>
                  <span className="font-bold text-blue-600">{formatNum(upazila.risk.flood, useBnNumerals)}/100</span>
                </div>
                <p className="text-[11px] text-gray-500">{upazila.risk.flood_label}</p>
              </div>

              <div className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-gray-700 dark:text-gray-300 flex items-center">
                    <Activity className="w-3.5 h-3.5 mr-1 text-purple-500" />
                    {t.hazardEarthquake}
                  </span>
                  <span className="font-bold text-purple-600">{formatNum(upazila.risk.earthquake, useBnNumerals)}/100</span>
                </div>
                <p className="text-[11px] text-gray-500">{upazila.risk.bnbc_zone}</p>
              </div>

              <div className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-gray-700 dark:text-gray-300 flex items-center">
                    <Wind className="w-3.5 h-3.5 mr-1 text-teal-500" />
                    {t.hazardCyclone}
                  </span>
                  <span className="font-bold text-teal-600">{formatNum(upazila.risk.cyclone, useBnNumerals)}/100</span>
                </div>
                <p className="text-[11px] text-gray-500">
                  {upazila.risk.cyclone > 70 ? 'High Coastal Vulnerability' : upazila.risk.cyclone > 30 ? 'Interior Coastal Belt' : 'Low / Inland Plain'}
                </p>
              </div>

              <div className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-gray-700 dark:text-gray-300 flex items-center">
                    <AlertTriangle className="w-3.5 h-3.5 mr-1 text-red-500" />
                    {t.hazardErosion}
                  </span>
                  <span className="font-bold text-red-600">{formatNum(upazila.risk.river_erosion, useBnNumerals)}/100</span>
                </div>
                <p className="text-[11px] text-gray-500">
                  {upazila.risk.river_erosion > 70 ? 'Active River Bank Erosion' : 'Stable Riverine Bank'}
                </p>
              </div>
            </div>
          </div>

          {/* Full Scenario Forecast Table (3, 5, 10, 20 Years) */}
          <div className="mb-6">
            <div className="flex justify-between items-end mb-2">
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  {t.forecastTitle}
                </h4>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  {t.forecastNotice} ({t.forecastRealTerms})
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 uppercase font-bold text-[10px] border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="py-2.5 px-3">Horizon</th>
                    <th className="py-2.5 px-3 text-center">{t.lowScenario}</th>
                    <th className="py-2.5 px-3 text-center bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300">{t.baseScenario}</th>
                    <th className="py-2.5 px-3 text-center">{t.highScenario}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {(['3y', '5y', '10y', '20y'] as const).map((h) => {
                    const row = upazila.forecast[h];
                    const label = h === '3y' ? t.horizon3y : h === '5y' ? t.horizon5y : h === '10y' ? t.horizon10y : t.horizon20y;
                    return (
                      <tr key={h} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50">
                        <td className="py-2.5 px-3 font-semibold text-gray-900 dark:text-white">{label}</td>
                        <td className={`py-2.5 px-3 text-center ${row.low >= 0 ? 'text-gray-700 dark:text-gray-300' : 'text-red-500 font-semibold'}`}>
                          {formatPct(row.low, useBnNumerals)}
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20">
                          {formatPct(row.base, useBnNumerals)}
                        </td>
                        <td className="py-2.5 px-3 text-center text-emerald-700 dark:text-emerald-300 font-medium">
                          {formatPct(row.high, useBnNumerals)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Census 2022 Validation Cross-Check */}
          <div className="mb-6 p-3.5 bg-gray-50/80 dark:bg-gray-800/50 rounded-xl border border-gray-200/80 dark:border-gray-700 text-xs">
            <span className="font-bold text-gray-800 dark:text-gray-200 flex items-center mb-2">
              <FileCheck2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              {t.censusCrossCheck}
            </span>
            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="bg-white dark:bg-gray-800 p-2 rounded-lg">
                <span className="text-gray-600 dark:text-gray-400 block">{t.censusPop2022}</span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {formatNum(upazila.census_pop_2022, useBnNumerals)}
                </span>
              </div>
              <div className="bg-white dark:bg-gray-800 p-2 rounded-lg">
                <span className="text-gray-600 dark:text-gray-400 block">{t.modelPop2022}</span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {formatNum(upazila.pop_2022, useBnNumerals)}
                </span>
              </div>
              <div className="bg-white dark:bg-gray-800 p-2 rounded-lg">
                <span className="text-gray-600 dark:text-gray-400 block">{t.errorMargin}</span>
                <span className="font-bold text-blue-600">
                  {formatPct(upazila.census_error_pct, useBnNumerals)}
                </span>
              </div>
            </div>
          </div>

          {/* Population Growth Sparkline Detailed View */}
          <div className="mb-6 p-3.5 bg-gray-50 dark:bg-gray-800/40 rounded-xl border border-gray-200 dark:border-gray-700">
            <span className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-2">
              {t.popHistoryProj}
            </span>
            <div className="flex items-center justify-between">
              <Sparkline data={upazila.sparkline} width={280} height={60} color="#10b981" />
              <div className="text-right text-xs">
                <span className="text-gray-600 dark:text-gray-400 block text-[10px]">2015: {formatNum(upazila.sparkline[0]?.pop, useBnNumerals)}</span>
                <span className="font-bold text-emerald-600 block text-[11px]">2022: {formatNum(upazila.pop_2022, useBnNumerals)}</span>
                <span className="text-gray-600 dark:text-gray-400 block text-[10px]">2030 Proj: {formatNum(upazila.sparkline[5]?.pop, useBnNumerals)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-3">
          <button
            onClick={() => onCompare(upazila)}
            className="flex-1 py-2.5 px-4 rounded-xl font-bold bg-purple-600 hover:bg-purple-700 text-white transition-colors text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-600/20"
          >
            <span>{t.addToCompare}</span>
          </button>
          <button
            onClick={onClose}
            className="py-2.5 px-5 rounded-xl font-bold bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors text-xs"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
