import React from 'react';
import { Database, AlertTriangle, FileCode } from 'lucide-react';
import { translations } from '../translations';

interface SourcesViewProps {
  lang: 'bn' | 'en';
}

export const SourcesView: React.FC<SourcesViewProps> = ({ lang }) => {
  const t = translations[lang];

  const sources = [
    {
      name: "OCHA / HDX Common Operational Datasets (COD-AB) Bangladesh",
      provider: "UN OCHA & Bangladesh Bureau of Statistics (BBS)",
      license: "Creative Commons Attribution for IGOs (CC BY-IGO)",
      years: "2022–2023",
      resolution: "Admin Level 3 (507 Upazilas / Thanas)",
      purpose: "Official administrative boundaries, geometries, and BBS P-Codes",
      limitations: "Boundaries simplified to 2.23 MB for web rendering; small offshore char boundaries may show minor topological smoothing."
    },
    {
      name: "Bangladesh Population & Housing Census 2011 & 2022",
      provider: "Bangladesh Bureau of Statistics (BBS), Statistics and Informatics Division",
      license: "Open Government Data (OGD) Bangladesh / HDX",
      years: "2011, 2022",
      resolution: "Upazila level counts, male/female ratios, household sizes",
      purpose: "Ground-truth demographic baseline and validation anchor",
      limitations: "Recent upazilas created between 2016 and 2022 (e.g. Karnaphuli, Lalmai) lack direct 2011 census rows and require spatial reconstruction."
    },
    {
      name: "WorldPop Global Constrained Population Grids (R2025A)",
      provider: "WorldPop Research Group, University of Southampton",
      license: "Creative Commons Attribution 4.0 International (CC BY 4.0)",
      years: "2015, 2018, 2020, 2022, 2025, 2030 (Annual)",
      resolution: "1 km (30 arc-seconds) and 100 m constrained rasters",
      purpose: "Bottom-up zonal statistics, 10-year CAGR, and future projections",
      limitations: "Slightly overestimates rural char settlements while underestimating ultra-dense multi-story informal slum pockets."
    },
    {
      name: "National Hazard Risk (NHR) Inundation & River Erosion Database",
      provider: "SPARRSO & Bangladesh Agricultural Research Council (BARC)",
      license: "Public Domain / Open Research (HDX bangladesh-hazards)",
      years: "Multi-year remote sensing inventory",
      resolution: "4,440 flood polygons classified into 9 flood depth & return classes",
      purpose: "Deterministic flood vulnerability and riverbank erosion risk sub-scores",
      limitations: "Captures macro-drainage corridors; local municipal street-level waterlogging after 2-hour cloudbursts requires drainage master plan checks."
    },
    {
      name: "Bangladesh National Building Code (BNBC 2020) Seismic Hazard Map",
      provider: "Ministry of Housing and Public Works & HBRI",
      license: "Official National Regulatory Code",
      years: "2020 (Gazetted 2021)",
      resolution: "4 National Seismic Hazard Zones (Zone 1: 0.12g to Zone 4: 0.36g)",
      purpose: "Earthquake ground acceleration and building vulnerability scores",
      limitations: "Regional macro-zoning; local soil liquefaction (e.g. sand filling in reclaimed marshland) requires site-specific borehole tests."
    },
    {
      name: "Cyclone Exposure & Accessibility Indicators",
      provider: "HeiGIT & Humanitarian OpenStreetMap Team (HOT)",
      license: "Open Database License (ODbL) / CC BY",
      years: "2021–2023",
      resolution: "District / Upazila exposure to Category 1–3 tropical storms",
      purpose: "Coastal storm surge risk scoring and healthcare/road accessibility",
      limitations: "Primary exposure is concentrated along coastal districts (Chattogram, Khulna, Barishal divisions)."
    },
    {
      name: "BBS District Statistics & Civic Infrastructure Inventory",
      provider: "Bangladesh Bureau of Statistics (BBS)",
      license: "Open Government Data",
      years: "2011–2020",
      resolution: "Upazila-level count of Growth Centres, Hat/Bazars, Sub-Registry Offices",
      purpose: "Amenity and civic infrastructure scoring",
      limitations: "Captures physical institutional facilities; service quality and staffing vary across rural upazilas."
    }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Title */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
          <Database className="w-7 h-7 text-emerald-600" />
          {t.sourcesTab} (Authoritative Provenance & Licenses)
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {lang === 'bn'
            ? 'হটজোন বিডি-তে ব্যবহৃত প্রতিটি ডেটাসেট আন্তর্জাতিকভাবে স্বীকৃত ও সরকারি উন্মুক্ত তথ্যের ওপর প্রতিষ্ঠিত। কোনো অনুমান বা কপিরাইট লঙ্ঘিত উৎস ব্যবহার করা হয়নি।'
            : 'Every dataset powering HotZone BD is verifiable, public-domain or open-licensed, and sourced from official national agencies and peer-reviewed research consortia.'
          }
        </p>
      </div>

      {/* Sources Table / Cards */}
      <div className="space-y-4">
        {sources.map((src, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm hover:border-emerald-500/40 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-100 dark:border-gray-700/60">
              <div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  {src.name}
                </h3>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Provider: <strong className="text-gray-700 dark:text-gray-300">{src.provider}</strong>
                </span>
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 w-fit">
                {src.license}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-3 text-xs">
              <div>
                <span className="text-gray-600 dark:text-gray-400 block font-semibold">Year Coverage:</span>
                <span className="font-mono text-gray-800 dark:text-gray-200">{src.years}</span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400 block font-semibold">Spatial Resolution:</span>
                <span className="text-gray-800 dark:text-gray-200">{src.resolution}</span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400 block font-semibold">Analytical Purpose:</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">{src.purpose}</span>
              </div>
            </div>

            {/* Known Limitations Note */}
            <div className="mt-2 p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-800/30 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-amber-800 dark:text-amber-300">Known Limitations: </strong>
                <span className="text-gray-700 dark:text-gray-300 leading-relaxed">{src.limitations}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Known Limitations Summary Box for Demo Video */}
      <div className="bg-linear-to-br from-gray-900 to-gray-800 text-white rounded-2xl p-6 shadow-xl border border-gray-700">
        <h3 className="text-base font-bold flex items-center gap-2 mb-2 text-emerald-400">
          <FileCode className="w-5 h-5" />
          Talking Points: Known Limitations to Mention in Demo Video
        </h3>
        <ul className="text-xs space-y-2 text-gray-300 list-disc list-inside leading-relaxed">
          <li><strong>No Exact Land Price Dataset:</strong> In Bangladesh, land valuations in registered deeds are often declared at outdated mouza rates for stamp-tax avoidance, meaning declared values do not reflect real market conditions. HotZone BD responsibly forecasts relative price pressure percentage changes rather than inventing fake currency numbers.</li>
          <li><strong>Borehole & Micro-topography:</strong> While regional earthquake and flood layers capture macro-risks reliably, buyers must perform site-specific soil borehole testing for sand-filled marshland plots.</li>
          <li><strong>Recent Boundary Splits:</strong> Several upazilas created between 2016 and 2022 (e.g., Karnaphuli, Lalmai, Dasar) are assigned Medium/Low confidence bands because historical 2011 census boundaries differ from current lines.</li>
        </ul>
      </div>
    </div>
  );
};
