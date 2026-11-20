import React, { useState } from 'react';
import { 
  GitCompare, 
  Flame, 
  Scale
} from 'lucide-react';
import type { UpazilaMetric, MetricsMap, GoalMode } from '../types';
import { translations } from '../translations';
import { formatNum, formatPct, getRiskColor } from '../utils';

interface CompareViewProps {
  metrics: MetricsMap;
  initialA?: UpazilaMetric | null;
  initialB?: UpazilaMetric | null;
  lang: 'bn' | 'en';
  useBnNumerals: boolean;
  goal: GoalMode;
}

export const CompareView: React.FC<CompareViewProps> = ({
  metrics,
  initialA,
  initialB,
  lang,
  useBnNumerals,
  goal: _goal,
}) => {
  const t = translations[lang];
  const list = Object.values(metrics);

  // Default to Savar and Naria if none selected initially
  const defaultA = initialA || list.find(u => u.name_en.toLowerCase().includes('savar')) || list[0];
  const defaultB = initialB || list.find(u => u.name_en.toLowerCase().includes('naria')) || list[1];

  const [pcodeA, setPcodeA] = useState<string>(defaultA?.pcode || '');
  const [pcodeB, setPcodeB] = useState<string>(defaultB?.pcode || '');

  const [searchA, setSearchA] = useState('');
  const [searchB, setSearchB] = useState('');

  const upA = metrics[pcodeA] || defaultA;
  const upB = metrics[pcodeB] || defaultB;

  // Filtered lists for dropdown search
  const filteredA = list.filter(u => 
    u.name_en.toLowerCase().includes(searchA.toLowerCase()) || 
    u.name_bn.includes(searchA) ||
    u.district_en.toLowerCase().includes(searchA.toLowerCase()) ||
    u.district_bn.includes(searchA)
  ).slice(0, 10);

  const filteredB = list.filter(u => 
    u.name_en.toLowerCase().includes(searchB.toLowerCase()) || 
    u.name_bn.includes(searchB) ||
    u.district_en.toLowerCase().includes(searchB.toLowerCase()) ||
    u.district_bn.includes(searchB)
  ).slice(0, 10);

  // Deterministic Comparative Verdict
  const getVerdict = (a: UpazilaMetric, b: UpazilaMetric) => {
    const nameA = lang === 'bn' ? a.name_bn : a.name_en;
    const nameB = lang === 'bn' ? b.name_bn : b.name_en;

    const diffMom = a.momentum_score - b.momentum_score;
    const diffRisk = a.risk.combined - b.risk.combined;
    const diffAmen = a.amenity_score - b.amenity_score;

    if (lang === 'bn') {
      const parts = [];
      if (Math.abs(diffMom) > 10) {
        parts.push(diffMom > 0 
          ? `বিনিয়োগ ও জনসংখ্যার গতির দিক থেকে ${nameA} উল্লেখযোগ্যভাবে এগিয়ে (${formatNum(a.momentum_score, useBnNumerals)} বনাম ${formatNum(b.momentum_score, useBnNumerals)})`
          : `বিনিয়োগ ও জনসংখ্যার গতির দিক থেকে ${nameB} শক্তিশালী অবস্থানে রয়েছে (${formatNum(b.momentum_score, useBnNumerals)} বনাম ${formatNum(a.momentum_score, useBnNumerals)})`
        );
      }
      if (Math.abs(diffRisk) > 10) {
        parts.push(diffRisk < 0
          ? `পরিবেশগত নিরাপত্তার বিবেচনায় ${nameA} বেশ সুরক্ষিত (ঝুঁকি মাত্র ${formatNum(a.risk.combined, useBnNumerals)}/১০০)`
          : `প্রাকৃতিক দুর্যোগের দিক থেকে ${nameB} অনেক বেশি নিরাপদ (ঝুঁকি মাত্র ${formatNum(b.risk.combined, useBnNumerals)}/১০০)`
        );
      }
      if (Math.abs(diffAmen) > 15) {
        parts.push(diffAmen > 0
          ? `দৈনন্দিন বসবাস ও নাগরিক সুযোগ-সুবিধায় ${nameA} বেশি সুবিধাজনক`
          : `দৈনন্দিন বসবাস ও নাগরিক সুযোগ-সুবিধায় ${nameB} বেশি সুবিধাজনক`
        );
      }
      return parts.join('। ') + '। মধ্যবিত্ত পরিবারের জন্য নিজস্ব অগ্রাধিকার (বসবাস বনাম বিনিয়োগ) অনুযায়ী সিদ্ধান্ত নেওয়া উচিত।';
    } else {
      const parts = [];
      if (Math.abs(diffMom) > 10) {
        parts.push(diffMom > 0
          ? `${nameA} leads significantly in growth momentum and urbanization (${formatNum(a.momentum_score, useBnNumerals)} vs ${formatNum(b.momentum_score, useBnNumerals)})`
          : `${nameB} exhibits superior population momentum for capital growth (${formatNum(b.momentum_score, useBnNumerals)} vs ${formatNum(a.momentum_score, useBnNumerals)})`
        );
      }
      if (Math.abs(diffRisk) > 10) {
        parts.push(diffRisk < 0
          ? `${nameA} offers substantially lower natural disaster hazard exposure (${formatNum(a.risk.combined, useBnNumerals)}/100 risk)`
          : `${nameB} is markedly safer against flood, cyclone, and river erosion threats (${formatNum(b.risk.combined, useBnNumerals)}/100 risk)`
        );
      }
      if (Math.abs(diffAmen) > 15) {
        parts.push(diffAmen > 0
          ? `${nameA} provides superior civic amenities and road access for immediate living`
          : `${nameB} provides superior civic amenities and road access for immediate living`
        );
      }
      return parts.join('. ') + '. Middle-class buyers should weigh capital growth potential against baseline family safety.';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800/90 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
          <GitCompare className="w-6 h-6 text-purple-600" />
          {t.compareTitle}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {t.compareSubtitle}
        </p>

        {/* Area Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {/* Selector A */}
          <div className="relative">
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">
              {t.selectAreaA}
            </label>
            <input
              type="text"
              value={searchA}
              onChange={(e) => setSearchA(e.target.value)}
              placeholder={upA ? `${lang === 'bn' ? upA.name_bn : upA.name_en} (${lang === 'bn' ? upA.district_bn : upA.district_en})` : 'Type to search...'}
              className="w-full px-4 py-2 text-sm rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500"
            />
            {searchA && (
              <div className="absolute top-full left-0 right-0 z-30 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 mt-1 max-h-48 overflow-y-auto">
                {filteredA.map((item) => (
                  <div
                    key={item.pcode}
                    onClick={() => { setPcodeA(item.pcode); setSearchA(''); }}
                    className="p-2.5 text-xs hover:bg-purple-50 dark:hover:bg-gray-700 cursor-pointer flex justify-between"
                  >
                    <span className="font-bold">{lang === 'bn' ? item.name_bn : item.name_en}</span>
                    <span className="text-gray-500">{lang === 'bn' ? item.district_bn : item.district_en}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Selector B */}
          <div className="relative">
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">
              {t.selectAreaB}
            </label>
            <input
              type="text"
              value={searchB}
              onChange={(e) => setSearchB(e.target.value)}
              placeholder={upB ? `${lang === 'bn' ? upB.name_bn : upB.name_en} (${lang === 'bn' ? upB.district_bn : upB.district_en})` : 'Type to search...'}
              className="w-full px-4 py-2 text-sm rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500"
            />
            {searchB && (
              <div className="absolute top-full left-0 right-0 z-30 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 mt-1 max-h-48 overflow-y-auto">
                {filteredB.map((item) => (
                  <div
                    key={item.pcode}
                    onClick={() => { setPcodeB(item.pcode); setSearchB(''); }}
                    className="p-2.5 text-xs hover:bg-purple-50 dark:hover:bg-gray-700 cursor-pointer flex justify-between"
                  >
                    <span className="font-bold">{lang === 'bn' ? item.name_bn : item.name_en}</span>
                    <span className="text-gray-500">{lang === 'bn' ? item.district_bn : item.district_en}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {upA && upB && (
        <>
          {/* Comparative Verdict Banner */}
          <div className="bg-linear-to-r from-purple-50/80 via-blue-50/60 to-emerald-50/80 dark:from-purple-950/20 dark:via-blue-950/20 dark:to-emerald-950/20 p-5 rounded-2xl border border-purple-200 dark:border-purple-800/50">
            <h4 className="text-sm font-bold text-purple-900 dark:text-purple-300 flex items-center gap-1.5 mb-2">
              <Scale className="w-4 h-4 text-purple-600" />
              {t.comparisonVerdict}
            </h4>
            <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed font-medium">
              {getVerdict(upA, upB)}
            </p>
          </div>

          {/* Side-by-Side Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Area A Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border-2 border-purple-300 dark:border-purple-700 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-gray-900 dark:text-white">
                    {lang === 'bn' ? upA.name_bn : upA.name_en}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {lang === 'bn' ? upA.district_bn : upA.district_en}, {lang === 'bn' ? upA.division_bn : upA.division_en}
                  </p>
                </div>
                {upA.is_early_hot_zone && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white flex items-center">
                    <Flame className="w-3.5 h-3.5 mr-1" />
                    Hot Zone
                  </span>
                )}
              </div>

              {/* Core Scores */}
              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <div className="p-2.5 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <span className="text-gray-600 dark:text-gray-400 block text-[10px]">{t.goalLive}</span>
                  <span className="text-base font-extrabold text-blue-600">
                    {formatNum(upA.scores.match_live, useBnNumerals)}/100
                  </span>
                </div>
                <div className="p-2.5 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <span className="text-gray-600 dark:text-gray-400 block text-[10px]">{t.goalInvest}</span>
                  <span className="text-base font-extrabold text-emerald-600">
                    {formatNum(upA.scores.match_invest, useBnNumerals)}/100
                  </span>
                </div>
              </div>

              {/* Detailed Metrics */}
              <div className="space-y-2 text-xs divide-y divide-gray-100 dark:divide-gray-700">
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.momentumScore}</span>
                  <span className="font-bold text-gray-900 dark:text-white">{formatNum(upA.momentum_score, useBnNumerals)}/100</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.combinedRisk}</span>
                  <span className="font-bold" style={{ color: getRiskColor(upA.risk.combined) }}>
                    {formatNum(upA.risk.combined, useBnNumerals)}/100
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.densityLabel}</span>
                  <span className="font-bold">{formatNum(upA.density_2022, useBnNumerals)}/km²</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.cagr10yrLabel}</span>
                  <span className="font-bold text-emerald-600">{formatPct(upA.cagr_10yr_pct, useBnNumerals)}/yr</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.hazardFlood}</span>
                  <span className="font-semibold text-blue-600">{formatNum(upA.risk.flood, useBnNumerals)}/100</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.hazardEarthquake}</span>
                  <span className="font-semibold text-purple-600">{upA.risk.bnbc_zone.split(' ')[0]}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.hazardErosion}</span>
                  <span className="font-semibold text-red-600">{formatNum(upA.risk.river_erosion, useBnNumerals)}/100</span>
                </div>
              </div>

              {/* Forecast Box */}
              <div className="p-3 bg-purple-50/50 dark:bg-purple-950/20 rounded-xl border border-purple-100 dark:border-purple-800 text-xs">
                <span className="font-bold text-purple-900 dark:text-purple-300 block mb-1">
                  5-Year Relative Price Pressure:
                </span>
                <div className="flex justify-between text-center">
                  <span>Low: <strong className={upA.forecast['5y'].low >= 0 ? 'text-gray-700' : 'text-red-500'}>{formatPct(upA.forecast['5y'].low, useBnNumerals)}</strong></span>
                  <span>Base: <strong className="text-emerald-600 font-extrabold">{formatPct(upA.forecast['5y'].base, useBnNumerals)}</strong></span>
                  <span>High: <strong className="text-emerald-700">{formatPct(upA.forecast['5y'].high, useBnNumerals)}</strong></span>
                </div>
              </div>
            </div>

            {/* Area B Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border-2 border-cyan-300 dark:border-cyan-700 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-gray-900 dark:text-white">
                    {lang === 'bn' ? upB.name_bn : upB.name_en}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {lang === 'bn' ? upB.district_bn : upB.district_en}, {lang === 'bn' ? upB.division_bn : upB.division_en}
                  </p>
                </div>
                {upB.is_early_hot_zone && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white flex items-center">
                    <Flame className="w-3.5 h-3.5 mr-1" />
                    Hot Zone
                  </span>
                )}
              </div>

              {/* Core Scores */}
              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <div className="p-2.5 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <span className="text-gray-600 dark:text-gray-400 block text-[10px]">{t.goalLive}</span>
                  <span className="text-base font-extrabold text-blue-600">
                    {formatNum(upB.scores.match_live, useBnNumerals)}/100
                  </span>
                </div>
                <div className="p-2.5 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <span className="text-gray-600 dark:text-gray-400 block text-[10px]">{t.goalInvest}</span>
                  <span className="text-base font-extrabold text-emerald-600">
                    {formatNum(upB.scores.match_invest, useBnNumerals)}/100
                  </span>
                </div>
              </div>

              {/* Detailed Metrics */}
              <div className="space-y-2 text-xs divide-y divide-gray-100 dark:divide-gray-700">
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.momentumScore}</span>
                  <span className="font-bold text-gray-900 dark:text-white">{formatNum(upB.momentum_score, useBnNumerals)}/100</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.combinedRisk}</span>
                  <span className="font-bold" style={{ color: getRiskColor(upB.risk.combined) }}>
                    {formatNum(upB.risk.combined, useBnNumerals)}/100
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.densityLabel}</span>
                  <span className="font-bold">{formatNum(upB.density_2022, useBnNumerals)}/km²</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.cagr10yrLabel}</span>
                  <span className="font-bold text-emerald-600">{formatPct(upB.cagr_10yr_pct, useBnNumerals)}/yr</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.hazardFlood}</span>
                  <span className="font-semibold text-blue-600">{formatNum(upB.risk.flood, useBnNumerals)}/100</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.hazardEarthquake}</span>
                  <span className="font-semibold text-purple-600">{upB.risk.bnbc_zone.split(' ')[0]}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">{t.hazardErosion}</span>
                  <span className="font-semibold text-red-600">{formatNum(upB.risk.river_erosion, useBnNumerals)}/100</span>
                </div>
              </div>

              {/* Forecast Box */}
              <div className="p-3 bg-cyan-50/50 dark:bg-cyan-950/20 rounded-xl border border-cyan-100 dark:border-cyan-800 text-xs">
                <span className="font-bold text-cyan-900 dark:text-cyan-300 block mb-1">
                  5-Year Relative Price Pressure:
                </span>
                <div className="flex justify-between text-center">
                  <span>Low: <strong className={upB.forecast['5y'].low >= 0 ? 'text-gray-700' : 'text-red-500'}>{formatPct(upB.forecast['5y'].low, useBnNumerals)}</strong></span>
                  <span>Base: <strong className="text-emerald-600 font-extrabold">{formatPct(upB.forecast['5y'].base, useBnNumerals)}</strong></span>
                  <span>High: <strong className="text-emerald-700">{formatPct(upB.forecast['5y'].high, useBnNumerals)}</strong></span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
