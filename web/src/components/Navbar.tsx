import React from 'react';
import { 
  Compass, 
  Map as MapIcon, 
  GitCompare, 
  CheckSquare, 
  BookOpen, 
  Database, 
  PlayCircle, 
  Moon, 
  Sun, 
  Languages, 
  Binary
} from 'lucide-react';
import { translations } from '../translations';

interface NavbarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  lang: 'bn' | 'en';
  setLang: (lang: 'bn' | 'en') => void;
  useBnNumerals: boolean;
  setUseBnNumerals: (val: boolean) => void;
  isDark: boolean;
  setIsDark: (val: boolean) => void;
  onOpenDemoTour: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setTab,
  lang,
  setLang,
  useBnNumerals,
  setUseBnNumerals,
  isDark,
  setIsDark,
  onOpenDemoTour,
}) => {
  const t = translations[lang];

  const navItems = [
    { id: 'finder', label: t.finderTab, icon: Compass },
    { id: 'map', label: t.mapTab, icon: MapIcon },
    { id: 'compare', label: t.compareTab, icon: GitCompare },
    { id: 'checklist', label: t.checklistTab, icon: CheckSquare },
    { id: 'methodology', label: t.methodologyTab, icon: BookOpen },
    { id: 'sources', label: t.sourcesTab, icon: Database },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors shadow-xs">
      {/* Top Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer shrink-0" onClick={() => setTab('finder')}>
            <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-emerald-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <span className="font-extrabold text-xl tracking-tighter">HZ</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-black text-xl text-gray-900 dark:text-white tracking-tight">
                  {t.appTitle}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 rounded-full border border-emerald-300 dark:border-emerald-800">
                  FinSphere AI
                </span>
              </div>
              <p className="hidden md:block text-xs text-gray-500 dark:text-gray-400 max-w-sm truncate">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center space-x-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/20'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-2 shrink-0">
            {/* Guided Tour Demo Button */}
            <button
              onClick={onOpenDemoTour}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-linear-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-md shadow-cyan-600/20 transition-all active:scale-95"
              title="Record video demo stories"
            >
              <PlayCircle className="w-4 h-4" />
              <span>{t.demoTourBtn}</span>
            </button>

            {/* Language Toggle */}
            <button
              onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center space-x-1"
              title={t.langSwitch}
            >
              <Languages className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{lang === 'bn' ? 'ENG' : 'বাংলা'}</span>
            </button>

            {/* Numerals Toggle */}
            <button
              onClick={() => setUseBnNumerals(!useBnNumerals)}
              className={`hidden sm:flex items-center px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                useBnNumerals
                  ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-300'
                  : 'text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
              title={t.numeralSwitch}
            >
              <Binary className="w-3.5 h-3.5 mr-1" />
              <span>{useBnNumerals ? '১২৩' : '123'}</span>
            </button>

            {/* Dark / Light Toggle */}
            <button
              onClick={() => setIsDark(!isDark)}
              className="p-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-gray-600" />}
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Sub-Navigation Bar */}
        <div className="flex md:hidden overflow-x-auto space-x-2 py-2 border-t border-gray-100 dark:border-gray-800 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap font-bold transition-all ${
                  isActive
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'text-gray-600 dark:text-gray-400 bg-gray-100/70 dark:bg-gray-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
