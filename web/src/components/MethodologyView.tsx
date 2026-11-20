import React, { useState } from 'react';
import { BookOpen, Calculator, Sliders, ShieldCheck } from 'lucide-react';
import { translations } from '../translations';

interface MethodologyViewProps {
  lang: 'bn' | 'en';
}

export const MethodologyView: React.FC<MethodologyViewProps> = ({ lang }) => {
  const t = translations[lang];

  // Editable assumption sliders for user exploration
  const [safetyWeight, setSafetyWeight] = useState(40);
  const [amenityWeight, setAmenityWeight] = useState(35);
  const [momentumWeight, setMomentumWeight] = useState(25);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
          <Calculator className="w-7 h-7 text-emerald-600" />
          {t.methodologyTab} (Transparent Scoring & Forecast Framework)
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {lang === 'bn' 
            ? 'হটজোন বিডি-এর সকল স্কোর ও ভবিষ্যৎ দৃশ্যপট শতভাগ গাণিতিক সূত্রে নির্ধারিত — কোনো এআই হ্যালুসিনেশন বা অনুমাননির্ভর সংখ্যা নয়।'
            : 'All HotZone BD scores and scenario forecasts are strictly deterministic and rule-based — zero AI hallucinations or fabricated valuations.'
          }
        </p>

        {/* Ethical Rule Notice */}
        <div className="mt-4 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-xs text-blue-900 dark:text-blue-300 space-y-1">
            <strong>{lang === 'bn' ? 'কেন আমরা কোনো বর্তমান ফ্ল্যাট বা জমির মূল্য দেখাই না?' : 'Why We Do Not Show Current Land or Flat Prices:'}</strong>
            <p className="leading-relaxed">
              {lang === 'bn'
                ? 'বাংলাদেশে কোনো উন্মুক্ত ও নিয়মিতভাবে হালনাগাদ হওয়া প্রকৃত জমি বিক্রয় রেজিস্ট্রি ডেটাসেট নেই। লিস্টিং সাইট স্ক্র্যাপ করা বেআইনি এবং তা অবাস্তব তালিকা-মূল্য তৈরি করে। তাই হটজোন বিডি কোনো কাল্পনিক বা ভিত্তিহীন টাকা/শতাংশ দর প্রদর্শন করে না। পরিবর্তে আমরা প্রকৃত জনসংখ্যা প্রবাহ, নগরায়ণ মোমেন্টাম ও প্রাকৃতিক ঝুঁকি থেকে ৩, ৫, ১০ ও ২০ বছরের আপেক্ষিক মূল্য চাপ (Scenario Estimate in Real Terms) প্রক্ষেপণ করি।'
                : 'Bangladesh lacks an open, authenticated public land-transaction price registry. Scraping property portals violates terms of service and yields manipulated listing quotes. Following strict project ethics, HotZone BD never fabricates per-katha or per-sqft currency numbers. Instead, we project relative price pressure percentage changes (Low/Base/High) in inflation-adjusted real terms.'
              }
            </p>
          </div>
        </div>
      </div>

      {/* Core Mathematical Formulas */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm space-y-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-600" />
          {lang === 'bn' ? 'গাণিতিক সূত্রসমূহ' : 'Mathematical Formulation'}
        </h3>

        {/* Formula 1: Combined Risk */}
        <div className="p-4 bg-gray-50 dark:bg-gray-900/60 rounded-xl border border-gray-100 dark:border-gray-800 space-y-2">
          <span className="text-xs font-bold text-purple-600 dark:text-purple-400 block uppercase tracking-wider">
            1. Combined Natural Disaster Risk (0-100)
          </span>
          <div className="p-3 bg-white dark:bg-gray-800 rounded-lg font-mono text-xs overflow-x-auto text-gray-800 dark:text-gray-200">
            Combined Risk = 0.50 × Max(Flood, Earthquake, Cyclone, River Erosion) + 0.50 × (0.30×Flood + 0.25×EQ + 0.25×Cyclone + 0.20×Erosion)
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            {lang === 'bn'
              ? 'এখানে ম্যাক্স-হ্যাজার্ড ডমিনেন্স (Max-Hazard Dominance) ব্যবহার করা হয়েছে যাতে কোনো একটি মারাত্মক ঝুঁকি (যেমন ৯০% নদীভাঙন বা প্লাবন) অন্য ঝুঁকিগুলো শূন্য থাকায় হালকা হয়ে না যায়।'
              : 'Incorporates a 50% max-hazard dominance term ensuring that an extreme single vulnerability (e.g. 95% flood or river erosion) cannot be diluted by low scores across other hazards.'
            }
          </p>
        </div>

        {/* Formula 2: Growth Momentum */}
        <div className="p-4 bg-gray-50 dark:bg-gray-900/60 rounded-xl border border-gray-100 dark:border-gray-800 space-y-2">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block uppercase tracking-wider">
            2. Growth Momentum Score (0-100)
          </span>
          <div className="p-3 bg-white dark:bg-gray-800 rounded-lg font-mono text-xs overflow-x-auto text-gray-800 dark:text-gray-200">
            Momentum = Clamp[ PercentileRank(10yr CAGR) + 300 × Acceleration - 0.20 × Max(0, Maturity - 50), 0, 100 ]
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            {lang === 'bn'
              ? 'জনসংখ্যা প্রবৃদ্ধির শতকরা র্যাংককে ত্বরণ (Acceleration = Late CAGR - Early CAGR) দিয়ে গুণান্বিত করা হয় এবং অতিরিক্ত পরিপক্ব ঘনবসতিপূর্ণ এলাকায় প্রবৃদ্ধি স্থবিরতার ড্র্যাগ বাদ দেওয়া হয়।'
              : 'Combines the national percentile rank of 10-year population CAGR with acceleration (late minus early CAGR) and applies a maturity drag for saturated metropolitan cores.'
            }
          </p>
        </div>

        {/* Formula 3: Relative Price Pressure Forecast */}
        <div className="p-4 bg-gray-50 dark:bg-gray-900/60 rounded-xl border border-gray-100 dark:border-gray-800 space-y-2">
          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 block uppercase tracking-wider">
            3. Relative Price Pressure Forecast (3, 5, 10, 20 Years)
          </span>
          <div className="p-3 bg-white dark:bg-gray-800 rounded-lg font-mono text-xs overflow-x-auto text-gray-800 dark:text-gray-200">
            r_annual = r_baseline + k_mom×((Momentum-50)/50) + k_acc×Accel - k_mat×((Maturity-50)/50) - k_risk×((Risk-25)/50)<br/>
            Cumulative Base(T) = (1 + r_eff)^T - 1<br/>
            Uncertainty Band Spread(T) = SpreadFactor × sqrt(T) × QualityPenalty
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            {lang === 'bn'
              ? 'সকল দৃশ্যপট বাস্তব ক্রয়ক্ষমতায় (Real Terms, মুদ্রাস্ফীতি মুক্ত) প্রদর্শিত। দীর্ঘমেয়াদী ১০ ও ২০ বছরের প্রক্ষেপণে জাতীয় গড়ের দিকে প্রত্যাবর্তনের (Mean Reversion) নিয়ম মানা হয়েছে। নিম্নমানের তথ্যের ক্ষেত্রে ব্যান্ড বেশি প্রশস্ত হয়।'
              : 'All scenario estimates are expressed in inflation-adjusted real terms. For 10 and 20 year horizons, growth rates revert toward the national baseline. Lower data confidence automatically widens the uncertainty spread.'
            }
          </p>
        </div>
      </div>

      {/* Interactive Weight Exploration Sliders */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Sliders className="w-5 h-5 text-purple-600" />
          {lang === 'bn' ? 'মডেলের ওজন ও প্যারামিটার পর্যালোচনা' : 'Model Weights & Parameter Exploration'}
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          {lang === 'bn'
            ? 'ডিফল্ট মানগুলো assumptions.json ফাইলে সংরক্ষিত। স্লাইডার পরিবর্তন করে দেখতে পারেন কীভাবে অগ্রাধিকার স্কোরে প্রভাব ফেলে:'
            : 'Default values live in assumptions.json. Explore how adjusting component weights rebalances the match score:'
          }
        </p>

        <div className="space-y-4 pt-2">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>{t.safetyScore} ({t.goalLive}):</span>
              <span className="text-emerald-600 font-bold">{safetyWeight}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="70"
              value={safetyWeight}
              onChange={(e) => setSafetyWeight(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>{t.amenityScore}:</span>
              <span className="text-blue-600 font-bold">{amenityWeight}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="60"
              value={amenityWeight}
              onChange={(e) => setAmenityWeight(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>{t.momentumScore} ({t.goalInvest}):</span>
              <span className="text-purple-600 font-bold">{momentumWeight}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="70"
              value={momentumWeight}
              onChange={(e) => setMomentumWeight(Number(e.target.value))}
              className="w-full accent-purple-600 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
