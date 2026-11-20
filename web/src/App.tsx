import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  SlidersHorizontal, 
  Flame, 
  ShieldAlert, 
  Check, 
  RefreshCw,
  Home,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

import type { UpazilaMetric, MetricsMap, GoalMode } from './types';
import { translations } from './translations';
import { formatNum } from './utils';

import { Navbar } from './components/Navbar';
import { UpazilaCard } from './components/UpazilaCard';
import { DetailModal } from './components/DetailModal';
import { MapView } from './components/MapView';
import { CompareView } from './components/CompareView';
import { ChecklistView } from './components/ChecklistView';
import { MethodologyView } from './components/MethodologyView';
import { SourcesView } from './components/SourcesView';
import { DemoTourModal } from './components/DemoTourModal';

export const App: React.FC = () => {
  // Localization & Theme
  const [lang, setLang] = useState<'bn' | 'en'>('bn');
  const [useBnNumerals, setUseBnNumerals] = useState<boolean>(true);
  const [isDark, setIsDark] = useState<boolean>(false);

  // Tab navigation
  const [currentTab, setTab] = useState<string>('finder');

  // Datasets
  const [metrics, setMetrics] = useState<MetricsMap>({});
  const [geojson, setGeojson] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Filters & User Preferences
  const [goal, setGoal] = useState<GoalMode>('live_there');
  const [maxRisk, setMaxRisk] = useState<number>(45);
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [avoidMature, setAvoidMature] = useState<boolean>(false);
  const [earlyHotOnly, setEarlyHotOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals & Selections
  const [selectedUpazila, setSelectedUpazila] = useState<UpazilaMetric | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);
  const [isDemoTourOpen, setIsDemoTourOpen] = useState<boolean>(false);

  // Compare targets
  const [compareA, setCompareA] = useState<UpazilaMetric | null>(null);
  const [compareB, setCompareB] = useState<UpazilaMetric | null>(null);

  const t = translations[lang];

  // Sync dark mode class on root html
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Keep Bengali numerals synced with language by default
  useEffect(() => {
    setUseBnNumerals(lang === 'bn');
  }, [lang]);

  // Load static precomputed datasets
  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const [metricsRes, geojsonRes] = await Promise.all([
          fetch('./metrics.json'),
          fetch('./upazilas.geojson')
        ]);

        if (!metricsRes.ok || !geojsonRes.ok) {
          throw new Error('Failed to load precomputed static assets.');
        }

        const metricsData = await metricsRes.json();
        const geojsonData = await geojsonRes.json();

        setMetrics(metricsData);
        setGeojson(geojsonData);
      } catch (err: any) {
        console.error('Data load error:', err);
        setLoadError(err.message || 'Unknown network error');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Compute unique divisions and districts for filters
  const { divisions, districtsByDivision } = useMemo(() => {
    const divs = new Set<string>();
    const distMap: Record<string, Set<string>> = {};

    Object.values(metrics).forEach((u) => {
      divs.add(u.division_en);
      if (!distMap[u.division_en]) distMap[u.division_en] = new Set();
      distMap[u.division_en].add(u.district_en);
    });

    const formattedDistMap: Record<string, string[]> = {};
    Object.keys(distMap).forEach((k) => {
      formattedDistMap[k] = Array.from(distMap[k]).sort();
    });

    return {
      divisions: Array.from(divs).sort(),
      districtsByDivision: formattedDistMap
    };
  }, [metrics]);

  // Filtered and Sorted Upazila List
  const filteredUpazilas = useMemo(() => {
    const list = Object.values(metrics);

    return list
      .filter((u) => {
        // 1. Division filter
        if (selectedDivision !== 'all' && u.division_en !== selectedDivision) return false;
        // 2. District filter
        if (selectedDistrict !== 'all' && u.district_en !== selectedDistrict) return false;
        // 3. Max Risk slider
        if (u.risk.combined > maxRisk) return false;
        // 4. Avoid mature cores
        if (avoidMature && u.maturity_score > 60) return false;
        // 5. Early Hot Zone filter chip
        if (earlyHotOnly && !u.is_early_hot_zone) return false;
        // 6. Search input
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchName = u.name_en.toLowerCase().includes(q) || u.name_bn.includes(q);
          const matchDist = u.district_en.toLowerCase().includes(q) || u.district_bn.includes(q);
          const matchDiv = u.division_en.toLowerCase().includes(q) || u.division_bn.includes(q);
          if (!matchName && !matchDist && !matchDiv) return false;
        }
        return true;
      })
      .sort((a, b) => {
        // Sort by Goal Match Score descending
        const scoreA = goal === 'live_there' ? a.scores.match_live : a.scores.match_invest;
        const scoreB = goal === 'live_there' ? b.scores.match_live : b.scores.match_invest;
        return scoreB - scoreA;
      });
  }, [metrics, selectedDivision, selectedDistrict, maxRisk, avoidMature, earlyHotOnly, searchQuery, goal]);

  // Handle Card actions
  const handleSelectCard = (up: UpazilaMetric) => {
    setSelectedUpazila(up);
    setIsDetailOpen(true);
  };

  const handleViewOnMap = (up: UpazilaMetric) => {
    setSelectedUpazila(up);
    setTab('map');
  };

  const handleAddToCompare = (up: UpazilaMetric) => {
    if (!compareA) {
      setCompareA(up);
    } else {
      setCompareB(up);
    }
    setTab('compare');
  };

  // Reset filters
  const handleResetFilters = () => {
    setMaxRisk(45);
    setSelectedDivision('all');
    setSelectedDistrict('all');
    setAvoidMature(false);
    setEarlyHotOnly(false);
    setSearchQuery('');
  };

  // Preset Guided Demo Tour Handler
  const handleLoadDemoStory = (storyId: 1 | 2 | 3) => {
    setIsDemoTourOpen(false);

    if (storyId === 1) {
      // Early Hot Zone: e.g. Pabna corridor (Chatmohar / Faridpur) or Savar
      setGoal('invest');
      setMaxRisk(45);
      setAvoidMature(true);
      setEarlyHotOnly(true);
      setSelectedDivision('all');
      setSelectedDistrict('all');
      setSearchQuery('');
      setTab('finder');
    } else if (storyId === 2) {
      // Risky Hot Zone: Naria / Shariatpur
      setGoal('invest');
      setMaxRisk(85);
      setAvoidMature(false);
      setEarlyHotOnly(false);
      setSearchQuery('Naria');
      setTab('finder');
    } else if (storyId === 3) {
      // Mature core: Dhanmondi / Dhaka
      setGoal('live_there');
      setMaxRisk(50);
      setAvoidMature(false);
      setEarlyHotOnly(false);
      setSearchQuery('Dhanmondi');
      setTab('finder');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col font-sans transition-colors">
      {/* Top Navigation */}
      <Navbar
        currentTab={currentTab}
        setTab={setTab}
        lang={lang}
        setLang={setLang}
        useBnNumerals={useBnNumerals}
        setUseBnNumerals={setUseBnNumerals}
        isDark={isDark}
        setIsDark={setIsDark}
        onOpenDemoTour={() => setIsDemoTourOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Loading / Error States */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">
              {lang === 'bn' ? '৫০৭টি উপজেলার শুমারি ও দুর্যোগ উপাত্ত লোড হচ্ছে...' : 'Loading census, growth and disaster risk models across all upazilas...'}
            </p>
          </div>
        )}

        {loadError && (
          <div className="p-6 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-center space-y-3">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
            <h3 className="text-lg font-bold text-red-800 dark:text-red-300">
              {lang === 'bn' ? 'উপাত্ত লোড করতে সমস্যা হয়েছে' : 'Failed to Load Precomputed Datasets'}
            </h3>
            <p className="text-xs text-red-600 dark:text-red-400">{loadError}</p>
          </div>
        )}

        {/* Tab 1: FINDER */}
        {!isLoading && !loadError && currentTab === 'finder' && (
          <div className="space-y-6">
            {/* Control Panel / Hero Filter Card */}
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 md:p-8 border border-gray-200/90 dark:border-gray-800 shadow-sm space-y-6">
              {/* Goal Toggle (Live vs Invest) */}
              <div className="space-y-2">
                <span className="text-xs uppercase font-extrabold text-gray-500 dark:text-gray-400 tracking-wider">
                  {t.goalLabel}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
                  {/* Goal: Live */}
                  <div
                    onClick={() => setGoal('live_there')}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3.5 ${
                      goal === 'live_there'
                        ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30 shadow-md shadow-emerald-500/10'
                        : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 bg-gray-50/40 dark:bg-gray-800/20'
                    }`}
                  >
                    <div className={`p-2 rounded-xl shrink-0 ${
                      goal === 'live_there' ? 'bg-emerald-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                    }`}>
                      <Home className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-black text-gray-900 dark:text-white">
                          {t.goalLive}
                        </h4>
                        {goal === 'live_there' && (
                          <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px]">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                        {t.goalLiveDesc}
                      </p>
                    </div>
                  </div>

                  {/* Goal: Invest */}
                  <div
                    onClick={() => setGoal('invest')}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3.5 ${
                      goal === 'invest'
                        ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30 shadow-md shadow-emerald-500/10'
                        : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 bg-gray-50/40 dark:bg-gray-800/20'
                    }`}
                  >
                    <div className={`p-2 rounded-xl shrink-0 ${
                      goal === 'invest' ? 'bg-emerald-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                    }`}>
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-black text-gray-900 dark:text-white">
                          {t.goalInvest}
                        </h4>
                        {goal === 'invest' && (
                          <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px]">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                        {t.goalInvestDesc}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sliders & Region Filters Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-gray-100 dark:border-gray-800">
                {/* Max Acceptable Risk Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-amber-500" />
                      {t.maxRiskLabel}
                    </span>
                    <span className="font-extrabold text-amber-600 dark:text-amber-400">
                      {formatNum(maxRisk, useBnNumerals)}/100
                    </span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="80"
                    step="5"
                    value={maxRisk}
                    onChange={(e) => setMaxRisk(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <p className="text-[10px] text-gray-600 dark:text-gray-400">
                    {t.maxRiskTooltip}
                  </p>
                </div>

                {/* Division & District Selectors */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      {t.filterDivision}
                    </label>
                    <select
                      value={selectedDivision}
                      onChange={(e) => {
                        setSelectedDivision(e.target.value);
                        setSelectedDistrict('all');
                      }}
                      className="w-full p-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    >
                      <option value="all">{t.allDivisions}</option>
                      {divisions.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                      {t.filterDistrict}
                    </label>
                    <select
                      value={selectedDistrict}
                      disabled={selectedDivision === 'all'}
                      onChange={(e) => setSelectedDistrict(e.target.value)}
                      className="w-full p-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white disabled:opacity-50"
                    >
                      <option value="all">{t.allDistricts}</option>
                      {selectedDivision !== 'all' && districtsByDivision[selectedDivision]?.map((dst) => (
                        <option key={dst} value={dst}>{dst}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Search Box */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    {lang === 'bn' ? 'দ্রুত উপজেলা বা জেলা খুঁজুন' : 'Search Upazila or District'}
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Filter Chips & Toggles */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Early Hot Zones Only Chip */}
                  <button
                    onClick={() => setEarlyHotOnly(!earlyHotOnly)}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      earlyHotOnly
                        ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/20'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>{t.earlyHotOnlyLabel}</span>
                  </button>

                  {/* Avoid Mature Areas Toggle */}
                  <button
                    onClick={() => setAvoidMature(!avoidMature)}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      avoidMature
                        ? 'bg-purple-600 text-white shadow-sm shadow-purple-600/20'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>{t.avoidMatureLabel}</span>
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                    <strong>{formatNum(filteredUpazilas.length, useBnNumerals)}</strong> {t.foundCount}
                  </span>
                  <button
                    onClick={handleResetFilters}
                    className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{t.resetFilters}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Upazila Cards Grid */}
            {filteredUpazilas.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 space-y-3">
                <ShieldAlert className="w-12 h-12 text-gray-400 mx-auto" />
                <h4 className="text-base font-bold text-gray-800 dark:text-gray-200">
                  {lang === 'bn' ? 'কোনো উপজেলা পাওয়া যায়নি' : 'No Upazilas Match Current Criteria'}
                </h4>
                <p className="text-xs text-gray-500 max-w-md mx-auto">
                  {lang === 'bn' ? 'ঝুঁকি সীমা বৃদ্ধি করুন বা ফিল্টার রিসেট করে পুনরায় অনুসন্ধান করুন।' : 'Try increasing the acceptable risk slider or relaxing maturity and division filters.'}
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white"
                >
                  {t.resetFilters}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredUpazilas.map((up) => (
                  <UpazilaCard
                    key={up.pcode}
                    upazila={up}
                    lang={lang}
                    useBnNumerals={useBnNumerals}
                    goal={goal}
                    onSelect={handleSelectCard}
                    onViewOnMap={handleViewOnMap}
                    onCompare={handleAddToCompare}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: MAP VIEW */}
        {!isLoading && !loadError && currentTab === 'map' && (
          <MapView
            metrics={metrics}
            geojson={geojson}
            goal={goal}
            lang={lang}
            useBnNumerals={useBnNumerals}
            selectedUpazila={selectedUpazila}
            onSelectUpazila={handleSelectCard}
          />
        )}

        {/* Tab 3: COMPARE VIEW */}
        {!isLoading && !loadError && currentTab === 'compare' && (
          <CompareView
            metrics={metrics}
            initialA={compareA}
            initialB={compareB}
            lang={lang}
            useBnNumerals={useBnNumerals}
            goal={goal}
          />
        )}

        {/* Tab 4: CHECKLIST VIEW */}
        {!isLoading && !loadError && currentTab === 'checklist' && (
          <ChecklistView lang={lang} />
        )}

        {/* Tab 5: HOW WE ESTIMATE (METHODOLOGY) */}
        {!isLoading && !loadError && currentTab === 'methodology' && (
          <MethodologyView lang={lang} />
        )}

        {/* Tab 6: DATA SOURCES */}
        {!isLoading && !loadError && currentTab === 'sources' && (
          <SourcesView lang={lang} />
        )}
      </main>

      {/* Upazila Detail Slide-Over Modal */}
      <DetailModal
        upazila={selectedUpazila}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        lang={lang}
        useBnNumerals={useBnNumerals}
        goal={goal}
        onCompare={handleAddToCompare}
      />

      {/* Demo Tour Modal */}
      <DemoTourModal
        isOpen={isDemoTourOpen}
        onClose={() => setIsDemoTourOpen(false)}
        lang={lang}
        onSelectStory={handleLoadDemoStory}
      />

      {/* Global Disclaimer Footer */}
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 py-6 text-xs text-gray-500 dark:text-gray-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2 text-center">
          <p className="font-semibold text-gray-700 dark:text-gray-300">
            {t.disclaimerShort}
          </p>
          <p className="max-w-3xl mx-auto text-[11px] leading-relaxed text-gray-600 dark:text-gray-400">
            {t.disclaimerFull}
          </p>
          <div className="pt-2 text-[10px] text-gray-600 dark:text-gray-400 flex justify-center items-center gap-4">
            <span>FinSphere AI • WealthPilot Track</span>
            <span>•</span>
            <span>HotZone BD v1.0.0</span>
            <span>•</span>
            <span>Coverage: 507 Upazilas of Bangladesh</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
export default App;
