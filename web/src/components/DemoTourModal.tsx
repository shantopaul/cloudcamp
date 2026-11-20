import React from 'react';
import { PlayCircle, X, Flame, ShieldAlert, Building2, ArrowRight } from 'lucide-react';
import { translations } from '../translations';

interface DemoTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'bn' | 'en';
  onSelectStory: (storyId: 1 | 2 | 3) => void;
}

export const DemoTourModal: React.FC<DemoTourModalProps> = ({
  isOpen,
  onClose,
  lang,
  onSelectStory,
}) => {
  React.useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!isOpen) return null;
  const t = translations[lang];

  const stories = [
    {
      id: 1 as const,
      icon: Flame,
      badge: "Early Hot Zone",
      badgeColor: "bg-emerald-500",
      title: t.demoStory1Title,
      desc: t.demoStory1Desc,
      pcode: "BD507633", // Faridpur (Pabna) / Savar
      sampleName: "Chatmohar / Savar Growth Frontier",
      keyStats: "Density: < 1,500/km² • Risk: 34/100 • 5Y Base Forecast: +27.4%",
      takeaway: lang === 'bn' 
        ? 'মূল্য চূড়ান্ত চূড়ায় ওঠার আগেই সাশ্রয়ী জমি বা প্লটে মধ্যবিত্ত পরিবারের স্মার্ট বিনিয়োগের আদর্শ দৃষ্টান্ত।'
        : 'Prime demonstration of smart middle-class capital accumulation before prices peak.'
    },
    {
      id: 2 as const,
      icon: ShieldAlert,
      badge: "Risky Hot Zone",
      badgeColor: "bg-red-500",
      title: t.demoStory2Title,
      desc: t.demoStory2Desc,
      pcode: "BD308665", // Naria / Shariatpur
      sampleName: "Naria / Char Fasson Corridor",
      keyStats: "Erosion Risk: 88/100 • Flood: 68/100 • 5Y Low Forecast: -1.0%",
      takeaway: lang === 'bn'
        ? 'সতর্কতা! নদীভাঙন বা জলোচ্ছ্বাসের ঝুঁকির কারণে সস্তা জমি কিনে সম্পূর্ণ মূলধন হারানোর মারাত্মক ঝুঁকি।'
        : 'Caution! High risk of total capital loss due to active riverbank erosion and storm surges.'
    },
    {
      id: 3 as const,
      icon: Building2,
      badge: "Mature Core",
      badgeColor: "bg-blue-500",
      title: t.demoStory3Title,
      desc: t.demoStory3Desc,
      pcode: "BD302614", // Dhaka core / Kotwali
      sampleName: "Dhanmondi / Dhaka Core",
      keyStats: "Density: > 25,000/km² • Amenities: 96/100 • Upside: Steady",
      takeaway: lang === 'bn'
        ? 'সর্বোচ্চ নাগরিক সুবিধা ও পারিবারিক নিরাপত্তা, কিন্তু নতুন করে অস্বাভাবিক মূল্যবৃদ্ধির সুযোগ সীমিত।'
        : 'Exceptional safety and amenities for family living, but saturated pricing limits explosive multipliers.'
    }
  ];

  return (
    <div 
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-3xl bg-white dark:bg-gray-900 rounded-3xl p-6 md:p-8 shadow-2xl border border-gray-200 dark:border-gray-800 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-cyan-100 dark:bg-cyan-950/60 text-cyan-600">
              <PlayCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white">
                {lang === 'bn' ? 'ভিডিও রেকর্ডিংয়ের জন্য নির্দেশিত ডেমো ট্যুর' : 'Guided Video Demo Tour Presets'}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {lang === 'bn' ? '৩টি বাস্তবধর্মী কেস স্টাডি দিয়ে অ্যাপের সকল ফিচার এক ক্লিকে প্রদর্শন করুন' : 'One-click presets illustrating the 3 distinct advisor scenarios for your video demo'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Stories list */}
        <div className="space-y-4 my-6">
          {stories.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.id}
                onClick={() => onSelectStory(s.id)}
                className="group p-5 rounded-2xl bg-gray-50/80 dark:bg-gray-800/60 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 border border-gray-200 dark:border-gray-700 hover:border-emerald-500/60 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white ${s.badgeColor} flex items-center shadow-xs`}>
                      <Icon className="w-3 h-3 mr-1" />
                      {s.badge}
                    </span>
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                      {s.sampleName}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {s.title}
                  </h4>

                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    {s.desc}
                  </p>

                  <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 bg-white dark:bg-gray-900 px-3 py-1.5 rounded-lg border border-gray-200/80 dark:border-gray-700 w-fit">
                    {s.keyStats}
                  </div>
                </div>

                <div className="flex md:flex-col items-center justify-end gap-2 shrink-0">
                  <button className="w-full py-2 px-4 rounded-xl font-bold bg-emerald-600 group-hover:bg-emerald-700 text-white text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all">
                    <span>{lang === 'bn' ? 'এই কেসটি লোড করুন' : 'Load This Story'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center text-xs text-gray-500">
          <span>{lang === 'bn' ? 'ডেমো ট্যুর স্বয়ংক্রিয়ভাবে ফিল্টার ও মানচিত্র সেট করবে।' : 'Selecting a preset automatically configures filters, map, and metrics.'}</span>
          <button
            onClick={onClose}
            className="py-2 px-4 rounded-xl font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
