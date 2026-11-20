export interface TranslationStrings {
  // Navigation & Header
  appTitle: string;
  appSubtitle: string;
  finderTab: string;
  mapTab: string;
  compareTab: string;
  checklistTab: string;
  methodologyTab: string;
  sourcesTab: string;
  demoTourBtn: string;
  langSwitch: string;
  numeralSwitch: string;

  // Goals & Filters
  goalLabel: string;
  goalLive: string;
  goalLiveDesc: string;
  goalInvest: string;
  goalInvestDesc: string;
  maxRiskLabel: string;
  maxRiskTooltip: string;
  filterDivision: string;
  filterDistrict: string;
  allDivisions: string;
  allDistricts: string;
  avoidMatureLabel: string;
  avoidMatureDesc: string;
  earlyHotOnlyLabel: string;
  searchPlaceholder: string;
  resetFilters: string;
  foundCount: string;

  // Badges & Metrics
  earlyHotZoneBadge: string;
  earlyHotZoneDesc: string;
  matchScore: string;
  momentumScore: string;
  safetyScore: string;
  amenityScore: string;
  combinedRisk: string;
  densityLabel: string;
  cagr10yrLabel: string;
  accelerationLabel: string;
  popHistoryProj: string;
  confidenceHigh: string;
  confidenceMedium: string;
  confidenceLow: string;
  insufficientData: string;

  // Hazards
  hazardFlood: string;
  hazardEarthquake: string;
  hazardCyclone: string;
  hazardErosion: string;

  // Forecast Card
  forecastTitle: string;
  forecastNotice: string;
  forecastRealTerms: string;
  horizon3y: string;
  horizon5y: string;
  horizon10y: string;
  horizon20y: string;
  lowScenario: string;
  baseScenario: string;
  highScenario: string;

  // Upazila Card & Details
  viewOnMap: string;
  viewDetails: string;
  addToCompare: string;
  whyThisScore: string;
  topDrivers: string;
  keyRisks: string;
  middleClassAdvisory: string;
  factorContributions: string;
  censusCrossCheck: string;
  censusPop2022: string;
  modelPop2022: string;
  errorMargin: string;

  // Compare Tab
  compareTitle: string;
  compareSubtitle: string;
  selectAreaA: string;
  selectAreaB: string;
  vs: string;
  comparisonVerdict: string;
  growthComparison: string;
  safetyComparison: string;
  forecastComparison: string;

  // Checklist
  checklistTitle: string;
  checklistSubtitle: string;
  checklistNotice: string;

  // Demo Tours
  demoStory1Title: string;
  demoStory1Desc: string;
  demoStory2Title: string;
  demoStory2Desc: string;
  demoStory3Title: string;
  demoStory3Desc: string;
  exitDemo: string;

  // Common & Disclaimers
  disclaimerShort: string;
  disclaimerFull: string;
  close: string;
}

export const translations: { bn: TranslationStrings; en: TranslationStrings } = {
  bn: {
    appTitle: "হটজোন বিডি",
    appSubtitle: "বাংলাদেশের মধ্যবিত্ত ফ্ল্যাট, বাড়ি ও প্লট ক্রেতাদের জন্য প্রবৃদ্ধি ও প্রাকৃতিক ঝুঁকি উপদেষ্টা",
    finderTab: "ফাইন্ডার",
    mapTab: "মানচিত্র",
    compareTab: "তুলনা",
    checklistTab: "জমি ক্রয়ের চেকলিস্ট",
    methodologyTab: "হিসাব পদ্ধতি",
    sourcesTab: "উৎসসমূহ",
    demoTourBtn: "ভিডিও ডেমো ট্যুর",
    langSwitch: "English",
    numeralSwitch: "সংখ্যা রূপান্তর",

    goalLabel: "আপনার উদ্দেশ্য বেছে নিন:",
    goalLive: "বাসস্থান",
    goalLiveDesc: "পরিবারের নিরাপত্তা, উন্নত নাগরিক সুযোগ-সুবিধা ও কম দুর্যোগ ঝুঁকিকে অগ্রাধিকার",
    goalInvest: "বিনিয়োগ",
    goalInvestDesc: "দ্রুত প্রবৃদ্ধি, জনসংখ্যা প্রবাহ ও ভবিষ্যৎ মূল্যবৃদ্ধির সম্ভাবনাকে অগ্রাধিকার",
    maxRiskLabel: "সর্বোচ্চ দুর্যোগ ঝুঁকি সীমা:",
    maxRiskTooltip: "প্লাবন, নদীভাঙন, ভূমিকম্প ও ঘূর্ণিঝড়ের সম্মিলিত ঝুঁকি এই স্কোরের নিচে থাকবে",
    filterDivision: "বিভাগ",
    filterDistrict: "জেলা",
    allDivisions: "সকল বিভাগ",
    allDistricts: "সকল জেলা",
    avoidMatureLabel: "অতি-ঘনবসতিপূর্ণ এলাকা এড়িয়ে চলুন",
    avoidMatureDesc: "যেখানে জমি ইতোমধ্যে অত্যন্ত ব্যয়বহুল এবং প্রবৃদ্ধির সুযোগ সীমিত",
    earlyHotOnlyLabel: "শুধু 'আর্লি হট জোন' দেখুন",
    searchPlaceholder: "উপজেলা বা জেলার নাম লিখুন (বাংলা বা ইংরেজি)...",
    resetFilters: "ফিল্টার মুছুন",
    foundCount: "টি উপজেলা পাওয়া গেছে",

    earlyHotZoneBadge: "আর্লি হট জোন",
    earlyHotZoneDesc: "কম ঘনত্বে দ্রুত জনসংখ্যা বৃদ্ধি ও নিয়ন্ত্রিত দুর্যোগ ঝুঁকি সম্পন্ন সম্ভাবনাময় এলাকা",
    matchScore: "ম্যাচ স্কোর",
    momentumScore: "প্রবৃদ্ধি মোমেন্টাম",
    safetyScore: "নিরাপত্তা স্কোর",
    amenityScore: "নাগরিক সুবিধা",
    combinedRisk: "সম্মিলিত ঝুঁকি",
    densityLabel: "জনঘনত্ব (প্রতি বর্গকিমি)",
    cagr10yrLabel: "১০ বছরের বার্ষিক প্রবৃদ্ধি (CAGR)",
    accelerationLabel: "প্রবৃদ্ধির গতিশীলতা (Acceleration)",
    popHistoryProj: "জনসংখ্যা ইতিহাস ও প্রক্ষেপণ (২০১৫-২০৩০)",
    confidenceHigh: "উচ্চ নির্ভরযোগ্যতা",
    confidenceMedium: "মাঝারি নির্ভরযোগ্যতা",
    confidenceLow: "তথ্য ঘাটতি / নতুন উপজেলা",
    insufficientData: "তথ্য অপর্যাপ্ত",

    hazardFlood: "বন্যা / প্লাবন ঝুঁকি",
    hazardEarthquake: "ভূমিকম্প ঝুঁকি (BNBC 2020)",
    hazardCyclone: "ঘূর্ণিঝড় ও জলোচ্ছ্বাস",
    hazardErosion: "নদীভাঙন ঝুঁকি",

    forecastTitle: "আপেক্ষিক মূল্য চাপ প্রক্ষেপণ (Scenario Estimate)",
    forecastNotice: "জনসংখ্যা বৃদ্ধি ও ঝুঁকি সংকেত থেকে প্রাক্কলিত দৃশ্যপট – কোনো নিশ্চিত মূল্য বা আর্থিক নিশ্চয়তা নয়।",
    forecastRealTerms: "মুদ্রাস্ফীতি সমন্বিত (বাস্তব ক্রয়ক্ষমতা বা Real Terms-এ)",
    horizon3y: "৩ বছর",
    horizon5y: "৫ বছর",
    horizon10y: "১০ বছর",
    horizon20y: "২০ বছর",
    lowScenario: "মন্থর (Low)",
    baseScenario: "স্বাভাবিক (Base)",
    highScenario: "দ্রুত (High)",

    viewOnMap: "মানচিত্রে দেখুন",
    viewDetails: "পূর্ণাঙ্গ বিশ্লেষণ",
    addToCompare: "তুলনায় যোগ করুন",
    whyThisScore: "এই স্কোরের পেছনের কারণ",
    topDrivers: "মূল প্রবৃদ্ধির নিয়ামক",
    keyRisks: "দুর্যোগ ও প্রতিবন্ধকতা",
    middleClassAdvisory: "মধ্যবিত্ত ক্রেতাদের জন্য পরামর্শ",
    factorContributions: "নিয়ামক অবদান সূচক",
    censusCrossCheck: "আদমশুমারি ২০২২ যাচাই",
    censusPop2022: "বিবিএস শুমারি ২০২২:",
    modelPop2022: "ওয়ার্ল্ডপপ ২০২২ গ্রিড:",
    errorMargin: "পার্থক্য মার্জিন:",

    compareTitle: "যেকোনো দুটি এলাকার মুখোমুখি তুলনা",
    compareSubtitle: "বিনিয়োগের সম্ভাবনা বনাম প্রাকৃতিক ঝুঁকি ও নাগরিক জীবনের বাস্তব চিত্র",
    selectAreaA: "প্রথম এলাকা নির্বাচন করুন",
    selectAreaB: "দ্বিতীয় এলাকা নির্বাচন করুন",
    vs: "বনাম",
    comparisonVerdict: "তুলনামূলক সিদ্ধান্ত ও বিশ্লেষণ",
    growthComparison: "প্রবৃদ্ধি ও সম্ভাবনার তুলনা",
    safetyComparison: "দুর্যোগ ও ঝুঁকি তুলনা",
    forecastComparison: "ভবিষ্যৎ প্রক্ষেপণ তুলনা",

    checklistTitle: "জমি বা ফ্ল্যাট কেনার আগে ৭ দফা যাচাই নির্দেশিকা",
    checklistSubtitle: "কষ্টের সঞ্চয় সুরক্ষায় মধ্যবিত্ত ক্রেতাদের জন্য অপরিহার্য আইনি ও সরেজমিন ধাপ",
    checklistNotice: "এটি সাধারণ আইনি সচেতনতামূলক পরামর্শ। চুক্তি সম্পাদন বা বায়না করার আগে অবশ্যই সাব-রেজিস্ট্রি অফিসে রেকর্ড তল্লাশি ও বিজ্ঞ আইনজীবীর মতামত নিন।",

    demoStory1Title: "কেস ১: উদীয়মান 'আর্লি হট জোন' (পাবনা/সাভার পেরি-আরবান ফ্রন্ট)",
    demoStory1Desc: "মেগা-কানেক্টিভিটি ও শিল্পায়নে মানুষ দ্রুত আসছে, মাঝারি জনঘনত্ব ও সহনশীল দুর্যোগ ঝুঁকি।",
    demoStory2Title: "কেস ২: ঝুঁকিপূর্ণ এলাকা (নড়িয়া / চরফ্যাশন নদীভাঙন ও জলোচ্ছ্বাস)",
    demoStory2Desc: "জমি সস্তা হলেও তীব্র নদীভাঙন বা জলোচ্ছ্বাসের স্থায়ী ঝুঁকি মূলধন ধ্বংস করতে পারে।",
    demoStory3Title: "কেস ৩: প্রতিষ্ঠিত স্যাচুরেটেড কেন্দ্র (ধানমন্ডি / কোতোয়ালী)",
    demoStory3Desc: "সর্বোচ্চ নাগরিক সুবিধা ও নিরাপত্তা, কিন্তু জমি আগেই সর্বোচ্চ মূল্যে পৌঁছানোয় বড় গুণের বৃদ্ধি সীমিত।",
    exitDemo: "ট্যুর সমাপ্ত করুন",

    disclaimerShort: "সতর্কবার্তা: এটি জনসংখ্যা প্রবাহ ও প্রাকৃতিক দুর্যোগ তথ্যের ভিত্তিতে প্রস্তুতকৃত দৃশ্যপট প্রাক্কলন, কোনো আর্থিক বা আইনি নিশ্চয়তা নয়।",
    disclaimerFull: "HotZone BD একটি ওপেন-সায়েন্স ভিত্তিক গবেষণা টুল। বাংলাদেশে কোনো সরকারি জমি কেনাবেচার মূল্য ডেটাসেট উন্মুক্ত নেই, ফলে আমরা কোনো মিথ্যা বাজারমূল্য বা স্কয়ারফুট দর প্রদর্শন করি না। সিদ্ধান্ত নেওয়ার আগে সাব-রেজিস্ট্রি অফিস ও এসিল্যান্ড থেকে দলিল-খতিয়ান যাচাই করুন।",
    close: "বন্ধ করুন"
  },
  en: {
    appTitle: "HotZone BD",
    appSubtitle: "Early-Growth & Disaster-Risk Advisor for Middle-Class Property Buyers in Bangladesh",
    finderTab: "Finder",
    mapTab: "Map View",
    compareTab: "Compare",
    checklistTab: "Buyer's Checklist",
    methodologyTab: "How We Estimate",
    sourcesTab: "Data Sources",
    demoTourBtn: "Guided Demo Tour",
    langSwitch: "বাংলা",
    numeralSwitch: "Toggle Numerals",

    goalLabel: "Select Your Goal:",
    goalLive: "Live There",
    goalLiveDesc: "Prioritizes family safety, civic amenities, and low natural hazard risk",
    goalInvest: "Invest",
    goalInvestDesc: "Prioritizes population inflow, momentum, and long-term capital appreciation",
    maxRiskLabel: "Maximum Acceptable Risk:",
    maxRiskTooltip: "Blended index of flood, river erosion, earthquake, and cyclone hazards",
    filterDivision: "Division",
    filterDistrict: "District",
    allDivisions: "All Divisions",
    allDistricts: "All Districts",
    avoidMatureLabel: "Avoid Mature / Already-Expensive Areas",
    avoidMatureDesc: "Filters out high-density metropolitan cores with saturated pricing",
    earlyHotOnlyLabel: "Early Hot Zones Only",
    searchPlaceholder: "Search upazila or district (English or Bangla)...",
    resetFilters: "Reset Filters",
    foundCount: "upazilas found",

    earlyHotZoneBadge: "Early Hot Zone",
    earlyHotZoneDesc: "Low-density frontier with accelerating population inflow and manageable hazard risk",
    matchScore: "Match Score",
    momentumScore: "Momentum Score",
    safetyScore: "Safety Score",
    amenityScore: "Amenities & Access",
    combinedRisk: "Combined Risk",
    densityLabel: "Density (people / sq km)",
    cagr10yrLabel: "10-Year Annual Growth (CAGR)",
    accelerationLabel: "Growth Acceleration",
    popHistoryProj: "Population History & Projections (2015-2030)",
    confidenceHigh: "High Confidence",
    confidenceMedium: "Medium Confidence",
    confidenceLow: "Low Confidence / Boundary Split",
    insufficientData: "Insufficient data",

    hazardFlood: "Flood Inundation Risk",
    hazardEarthquake: "Seismic Hazard (BNBC 2020)",
    hazardCyclone: "Cyclone & Storm Surge",
    hazardErosion: "Riverbank Erosion Risk",

    forecastTitle: "Relative Price Pressure Scenario Forecast",
    forecastNotice: "Scenario estimate from population, growth and risk signals – not a guaranteed prediction or financial advice.",
    forecastRealTerms: "Real terms (inflation-adjusted purchasing power)",
    horizon3y: "3 Years",
    horizon5y: "5 Years",
    horizon10y: "10 Years",
    horizon20y: "20 Years",
    lowScenario: "Low (Pessimistic)",
    baseScenario: "Base (Expected)",
    highScenario: "High (Optimistic)",

    viewOnMap: "View on Map",
    viewDetails: "Full Analysis",
    addToCompare: "Compare Area",
    whyThisScore: "Why This Score",
    topDrivers: "Key Growth Drivers",
    keyRisks: "Hazards & Drawbacks",
    middleClassAdvisory: "Advisory for Middle-Class Buyers",
    factorContributions: "Factor Contribution Breakdown",
    censusCrossCheck: "2022 Census Cross-Check",
    censusPop2022: "BBS Census 2022:",
    modelPop2022: "WorldPop 2022 Grid:",
    errorMargin: "Difference Margin:",

    compareTitle: "Side-by-Side Area Comparison",
    compareSubtitle: "Evaluate growth upside against environmental hazards and livability",
    selectAreaA: "Select First Area",
    selectAreaB: "Select Second Area",
    vs: "VS",
    comparisonVerdict: "Comparative Verdict",
    growthComparison: "Growth & Urbanization Comparison",
    safetyComparison: "Disaster Risk Comparison",
    forecastComparison: "Long-Term Scenario Comparison",

    checklistTitle: "7-Point Pre-Purchase Verification Checklist",
    checklistSubtitle: "Essential legal and on-site steps for middle-class property buyers in Bangladesh",
    checklistNotice: "This checklist is general educational guidance and does not constitute formal legal counsel. Always verify land records at the local Sub-Registry and AC Land office before paying a deposit.",

    demoStory1Title: "Story 1: The Early Hot Zone (Pabna / Savar Peri-Urban Corridor)",
    demoStory1Desc: "Transit connectivity and rapid residential inflow with manageable disaster exposure.",
    demoStory2Title: "Story 2: The Risky Frontier (Naria / Char Fasson Erosion & Surge)",
    demoStory2Desc: "Low nominal prices, but active erosion or storm surge risks threatening severe capital loss.",
    demoStory3Title: "Story 3: The Saturated Core (Dhanmondi / Kotwali)",
    demoStory3Desc: "Exceptional amenities and safety, but saturated density with limited early-growth upside.",
    exitDemo: "Exit Demo Tour",

    disclaimerShort: "Disclaimer: Scenario estimate derived from demographic and environmental signals, not guaranteed returns or financial advice.",
    disclaimerFull: "HotZone BD is an open-science platform for everyday savers. As no authentic public land-sale dataset exists in Bangladesh, we never fabricate per-katha valuations or exact prices. Outputs are real-term scenario estimates. Verify deed, mutation, and zoning with legal professionals before investing.",
    close: "Close"
  }
};
