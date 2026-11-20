import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  FileText, 
  Building2, 
  Waves, 
  Compass, 
  Scale, 
  AlertOctagon,
  ShieldCheck,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { translations } from '../translations';

interface ChecklistViewProps {
  lang: 'bn' | 'en';
}

export const ChecklistView: React.FC<ChecklistViewProps> = ({ lang }) => {
  const t = translations[lang];
  const [completed, setCompleted] = useState<Record<number, boolean>>({});
  const [expanded, setExpanded] = useState<Record<number, boolean>>({ 0: true, 1: true });

  const toggleCheck = (id: number) => {
    setCompleted(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleExpand = (id: number) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const steps = [
    {
      id: 0,
      icon: FileText,
      title_en: "1. Deed & Title Chain Verification (মূল দলিল ও বায়া দলিল)",
      title_bn: "১. মূল দলিল ও ২৫ বছরের বায়া দলিল যাচাই",
      desc_en: "Inspect original registered title deeds (Mool Dolil) and obtain certified copies of all previous deeds (Baya Dolil) covering at least a 25-year uninterrupted chain of title.",
      desc_bn: "বিক্রেতার মূল রেজিস্ট্রিকৃত দলিল এবং বিগত ন্যূনতম ২৫ বছরের বায়া দলিলের সার্টিফাইড কপি সংগ্রহ করুন। দলিলের ভলিউম নম্বর, পেজ নম্বর ও রেজিস্ট্রি অফিস মিলিয়ে নিশ্চিত হোন কোনো যোগসূত্রে ঘাটতি নেই।",
      action_en: "Verify the Sub-Registry office volume book, registration serial number, and check for counterfeit stamps or impersonation.",
      action_bn: "সংশ্লিষ্ট সাব-রেজিস্ট্রি অফিসে ভলিউম তল্লাশি দিয়ে দলিলের সত্যতা ও বালাম বইয়ের এন্ট্রি মিলিয়ে দেখুন।"
    },
    {
      id: 1,
      icon: Building2,
      title_en: "2. Online Mutation & DCR Check (অনলাইন নামজারি ও ডিসিআর)",
      title_bn: "২. অনলাইন নামজারি (e-Namjari), ডিসিআর ও দাখিলা",
      desc_en: "Ensure the seller has completed mutation (Namjari) in their own name. Never buy land based merely on inheritance or an unmutated title deed.",
      desc_bn: "জমি বিক্রেতার নিজ নামে নামজারি (ই-নামজারি) সম্পন্ন হয়েছে কি না নিশ্চিত হোন। নামজারি খতিয়ান, ডিসিআর (DCR) রসিদ এবং চলতি ১৪৩১-১৪৩২ বঙ্গাব্দের ভূমি উন্নয়ন কর (খাজনা দাখিলা) হালনাগাদ থাকতে হবে।",
      action_en: "Cross-check the e-mutation QR code and record directly on the official land portal (mutation.land.gov.bd).",
      action_bn: "ভূমি মন্ত্রণালয়ের অফিসিয়াল পোর্টাল (mutation.land.gov.bd)-এ কিউআর কোড বা খতিয়ান নম্বর দিয়ে অনলাইনে রেকর্ড নিশ্চিত করুন।"
    },
    {
      id: 2,
      icon: Scale,
      title_en: "3. Survey Records Chain: CS -> SA -> RS -> BS/City Jarip",
      title_bn: "৩. চার জরিপের খতিয়ান ধারাবাহিকতা (CS, SA, RS, BS)",
      desc_en: "Trace the ownership chain across all historical government surveys: Cadastral Survey (CS), State Acquisition (SA), Revisional Survey (RS), and Bangladesh Survey (BS) or City Jarip.",
      desc_bn: "সিএস (CS), এসএ (SA), আরএস (RS) এবং হাল বিএস (BS) বা সিটি জরিপ খতিয়ানের ধারাবাহিকতা মিলিয়ে দেখুন। খতিয়ানের দাগ নম্বর পরিবর্তন কীভাবে হয়েছে তা মিল থাকা আবশ্যক।",
      action_en: "Confirm the property is NOT classified as Government Khas, Enemy/Vested Property (অর্পিত সম্পত্তি), Forest, or Waqf estate.",
      action_bn: "জমিটি কোনোভাবেই সরকারি খাস জমি, অর্পিত সম্পত্তি (ক/খ তালিকা), পরিত্যক্ত বা ওয়াকফ এস্টেটের অন্তর্ভুক্ত নয় তা নিশ্চিত হোন।"
    },
    {
      id: 3,
      icon: Waves,
      title_en: "4. Master Plan & Flood-Flow Zone Restrictions (মাস্টারপ্ল্যান ও বন্যা প্রবাহ অঞ্চল)",
      title_bn: "৪. মাস্টারপ্ল্যান ও জলাশয়/বন্যা প্রবাহ অঞ্চল বিধিনিষেধ",
      desc_en: "Verify with development authorities (RAJUK, CDA, RDA, KDA, KCC, or local Paurashava) whether the plot falls into a designated conservation zone.",
      desc_bn: "প্লটটি রাজউক, সিডিএ বা স্থানীয় উন্নয়ন কর্তৃপক্ষের ডিটেইলড এরিয়া প্ল্যান (DAP) অনুযায়ী 'বন্যা প্রবাহ অঞ্চল (Flood Flow Zone)', 'প্রধান জলাধার' বা সরকারি অধিগ্রহণ বলয়ে পড়েছে কি না যাচাই করুন।",
      action_en: "Private housing projects must hold approved layout clearance under the Private Residential Land Development Rules 2004.",
      action_bn: "আবাসন প্রকল্পের ক্ষেত্রে আবাসন প্রকল্প অনুমোদন এবং পরিবেশ অধিদপ্তরের ছাড়পত্র আছে কি না দেখুন।"
    },
    {
      id: 4,
      icon: Compass,
      title_en: "5. Peak Monsoon Physical Inspection (বর্ষাকালে সরেজমিনে পরিদর্শন)",
      title_bn: "৫. বর্ষা মৌসুমে সরেজমিনে পরিদর্শন ও নিচু জমি পরীক্ষা",
      desc_en: "Never finalize a land purchase during dry winter months. Physically visit the land during peak monsoon (July–September) to evaluate real water levels.",
      desc_bn: "শুকনো শীতে দেখে জমি কেনা মারাত্মক ভুল হতে পারে। জুলাই থেকে সেপ্টেম্বর মাসের প্রবল বর্ষায় জমি সরেজমিনে দেখুন—এলাকাটি প্লাবিত হয় কি না এবং সংলগ্ন রাস্তাঘাট ডুবে যায় কি না।",
      action_en: "Measure the elevation relative to the nearest public highway and assess municipal drainage outfall paths.",
      action_bn: "মূল সড়ক থেকে জমির উচ্চতা এবং পানি নিষ্কাশনের ড্রেনেজ চ্যানেল পরীক্ষা করুন।"
    },
    {
      id: 5,
      icon: ShieldCheck,
      title_en: "6. Physical Possession & Boundary Demarcation (সরেজমিনে দখল ও আমিন দ্বারা পরিমাপ)",
      title_bn: "৬. শারীরিক দখল ও মৌজা ম্যাপ অনুযায়ী সীমানা নির্ধারণ",
      desc_en: "Verify the seller's actual, undisputed physical possession on the ground. Paper ownership without peaceful possession leads to protracted litigation.",
      desc_bn: "কাগজের দলিলের সাথে বিক্রেতার বাস্তব শারীরিক দখল (Possession) আছে কি না প্রতিবেশীদের সাথে কথা বলে যাচাই করুন। সরকারি অনুমোদিত সার্ভেয়ার (আমিন) দিয়ে মৌজা নকশা মিলিয়ে সীমানা মেপে নিন।",
      action_en: "Check boundary pillars against official Mouza sheets to prevent overlap disputes with adjoining landholders.",
      action_bn: "পাশের দাগের মালিকদের সীমানা জটিলতা বা জবরদখলের কোনো বিতর্ক আছে কি না খতিয়ে দেখুন।"
    },
    {
      id: 6,
      icon: AlertOctagon,
      title_en: "7. Non-Encumbrance Certificate (NEC) & Court Litigation Search",
      title_bn: "৭. তল্লাশি ও দায়মুক্তি সনদ (NEC) এবং মামলা সংক্রান্ত খোঁজ",
      desc_en: "Apply for a 12-year Search and Non-Encumbrance Certificate (NEC / ফর্ম ১২) at the Sub-Registry office.",
      desc_bn: "সাব-রেজিস্ট্রি অফিসে বিগত ১২ বছরের বালাম বই তল্লাশি দিয়ে 'দায়মুক্তি সনদ (NEC)' সংগ্রহ করুন। জমিটি কোনো ব্যাংক বা আর্থিক প্রতিষ্ঠানে বন্ধক রাখা নেই তা নিশ্চিত করুন।",
      action_en: "Verify that the seller has not executed an irrevocable General Power of Attorney to another party, and confirm absence of civil court injunctions.",
      action_bn: "বিক্রেতা কাউকে পাওয়ার অব অ্যাটর্নি দিয়ে আগেই জমি বিক্রি করেছেন কি না বা কোনো দেওয়ানি আদালতে স্বত্ব মামলা বা নিষেধাজ্ঞা (Injunction) ঝুলছে কি না যাচাই করুন।"
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-7 h-7 text-emerald-600" />
          {t.checklistTitle}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {t.checklistSubtitle}
        </p>

        {/* Legal Disclaimer Box */}
        <div className="mt-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-start gap-3">
          <AlertOctagon className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
            {t.checklistNotice}
          </p>
        </div>
      </div>

      {/* Checklist Accordion / Items */}
      <div className="space-y-4">
        {steps.map((s) => {
          const Icon = s.icon;
          const isDone = !!completed[s.id];
          const isExp = !!expanded[s.id];
          const title = lang === 'bn' ? s.title_bn : s.title_en;
          const desc = lang === 'bn' ? s.desc_bn : s.desc_en;
          const action = lang === 'bn' ? s.action_bn : s.action_en;

          return (
            <div 
              key={s.id} 
              className={`bg-white dark:bg-gray-800 rounded-2xl border transition-all ${
                isDone 
                  ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/20 dark:bg-emerald-950/10' 
                  : 'border-gray-200 dark:border-gray-700 shadow-sm'
              }`}
            >
              <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
                <button
                  onClick={() => toggleCheck(s.id)}
                  className="mt-0.5 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors shrink-0"
                >
                  {isDone ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 fill-emerald-100 dark:fill-emerald-950" />
                  ) : (
                    <Circle className="w-6 h-6 text-gray-400" />
                  )}
                </button>

                <div className="flex-1 cursor-pointer" onClick={() => toggleExpand(s.id)}>
                  <div className="flex items-center justify-between">
                    <h3 className={`text-base font-bold flex items-center gap-2 ${
                      isDone ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-white'
                    }`}>
                      <Icon className={`w-4 h-4 ${isDone ? 'text-gray-400' : 'text-emerald-600'}`} />
                      <span>{title}</span>
                    </h3>
                    <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                      {isExp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    {desc}
                  </p>
                </div>
              </div>

              {/* Collapsible Actionable Steps */}
              {isExp && (
                <div className="px-5 pb-5 pt-1 text-xs border-t border-gray-100 dark:border-gray-800/80 text-gray-700 dark:text-gray-300">
                  <div className="bg-gray-50 dark:bg-gray-900/60 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                    <strong className="text-emerald-700 dark:text-emerald-400 block mb-1">
                      {lang === 'bn' ? 'কীভাবে যাচাই করবেন:' : 'Actionable Verification Step:'}
                    </strong>
                    <p className="leading-relaxed">{action}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
