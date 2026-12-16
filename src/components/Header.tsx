import { useState, useRef, useEffect } from 'react';
import { ShieldPlus, Activity, Sparkles, MapPin, Globe, ChevronDown, Check, LogOut, User as UserIcon, Menu } from 'lucide-react';
import { fetchServerAIStatus, isGeminiConfigured } from '../services/aiService';
import { AuthUser, Language } from '../types';
import { languages, translations } from '../i18n/translations';

interface Props {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenHospitals: () => void;
  onToggleMobileMenu?: () => void;
  user: AuthUser;
  onLogout: () => Promise<void> | void;
}

export default function Header({
  language,
  onLanguageChange,
  onOpenHospitals,
  onToggleMobileMenu,
  user,
  onLogout,
}: Props) {
  const [isConnected, setIsConnected] = useState<boolean>(() => isGeminiConfigured());
  const t = translations[language];
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetchServerAIStatus().then(configured => {
      if (active) setIsConnected(configured);
    });
    return () => {
      active = false;
    };
  }, []);

  const currentLang = languages.find(l => l.code === language) || languages[0];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-800 text-white px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 shrink-0 shadow-sm border-b border-teal-600/30">
      {/* Brand */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Open health topics menu"
            className="md:hidden w-9 h-9 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center border border-white/15 shrink-0 transition-colors"
          >
            <Menu size={18} className="text-white" />
          </button>
        )}
        <div className="w-8 h-8 sm:w-9 sm:h-9 bg-white/15 backdrop-blur-md rounded-xl flex items-center justify-center shadow-inner border border-white/20 shrink-0">
          <ShieldPlus size={19} className="text-white" />
        </div>
        <div className="min-w-0">
          <h1 className="text-xs sm:text-base font-bold leading-tight tracking-tight flex items-center gap-2">
            <span className="truncate">{t.appTitle}</span>
            <span className="hidden md:inline-flex text-[10px] bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 px-1.5 py-0.2 rounded-md font-medium shrink-0">
              v2.0
            </span>
          </h1>
          <p className="text-[11px] text-teal-100 hidden sm:block truncate">{t.appSubtitle}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Nearby Hospitals Button */}
        <button
          onClick={onOpenHospitals}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-100 border border-rose-300/30 transition-all text-xs font-semibold shadow-sm active:scale-95 group"
          title={t.nearbyHospitals}
        >
          <MapPin size={14} className="text-rose-300 group-hover:animate-bounce shrink-0" />
          <span className="hidden sm:inline">{t.findHospitalsBtn}</span>
        </button>

        {/* Language Selector Dropdown */}
        <div className="relative" ref={langRef}>
          <button
            onClick={() => setLangMenuOpen(v => !v)}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-teal-100 border border-white/20 text-xs font-medium transition-all"
            title="Change language / भाषा बदलें"
          >
            <Globe size={13} className="text-teal-200 shrink-0" />
            <span className="font-semibold max-w-[56px] sm:max-w-none truncate">{currentLang.nativeName}</span>
            <ChevronDown size={11} className={`text-teal-200 transition-transform shrink-0 ${langMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {langMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 animate-fadeIn">
              <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-slate-400 tracking-wider border-b border-slate-100 mb-1">
                Choose Language / भाषा
              </div>
              {languages.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => {
                    onLanguageChange(lang.code);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2 text-xs transition-colors ${
                    language === lang.code
                      ? 'bg-teal-50 text-teal-800 font-semibold'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{lang.flag}</span>
                    <div className="text-left">
                      <p className="leading-tight font-medium">{lang.nativeName}</p>
                      <p className="text-[10px] text-slate-400 leading-tight">{lang.name}</p>
                    </div>
                  </div>
                  {language === lang.code && <Check size={14} className="text-teal-600" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* AI Status Badge */}
        <div
          className={`hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all ${
            isConnected
              ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-100'
              : 'bg-white/10 border-white/15 text-teal-100'
          }`}
          title={isConnected ? 'Google Gemini API Connected' : 'Offline knowledge base active'}
        >
          {isConnected ? (
            <Sparkles size={13} className="text-emerald-300" />
          ) : (
            <Activity size={13} className="text-teal-300" />
          )}
          <span className="text-xs font-medium">
            {isConnected ? t.aiActive : t.offlineMode}
          </span>
          <span
            className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-teal-300/70'
            }`}
          />
        </div>

        {/* User Badge & Sign Out */}
        <div className="flex items-center gap-2 pl-1 border-l border-white/15">
          <div
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs text-teal-50"
            title={`${user.name} (${user.email})`}
          >
            <UserIcon size={12} className="text-emerald-200" />
            <span className="max-w-[110px] truncate font-medium">{user.name}</span>
          </div>
          <button
            onClick={() => void onLogout()}
            title={t.authSignOut}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-rose-500/30 text-teal-50 hover:text-white border border-white/20 text-xs font-medium transition-all"
          >
            <LogOut size={13} />
            <span className="hidden sm:inline">{t.authSignOut}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
