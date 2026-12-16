import { Heart, Brain, Thermometer, Activity, Leaf, Moon, Wind, Droplets, MapPin, PhoneCall, X } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../i18n/translations';

const iconMap: Record<string, React.ReactNode> = {
  Thermometer: <Thermometer size={16} />,
  Droplets: <Droplets size={16} />,
  Brain: <Brain size={16} />,
  Heart: <Heart size={16} />,
  Activity: <Activity size={16} />,
  Leaf: <Leaf size={16} />,
  Wind: <Wind size={16} />,
  Moon: <Moon size={16} />,
};

interface Props {
  language: Language;
  onTopicSelect: (prompt: string, topicId: string) => void;
  activeTopic: string | null;
  onOpenHospitals: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({
  language,
  onTopicSelect,
  activeTopic,
  onOpenHospitals,
  isMobileOpen = false,
  onCloseMobile,
}: Props) {
  const t = translations[language];

  const sidebarContent = (
    <aside className="w-72 max-w-[85vw] bg-white border-r border-slate-100 flex flex-col h-full overflow-hidden shrink-0">
      {/* Topics Header */}
      <div className="px-4 pt-4 pb-3 border-b border-slate-100 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.commonTopics}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{t.clickTopicHint}</p>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close menu"
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Hospital Quick Banner */}
      <div className="px-3 pt-3">
        <button
          onClick={() => {
            onOpenHospitals();
            onCloseMobile?.();
          }}
          className="w-full flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-sm hover:shadow transition-all group active:scale-98"
        >
          <div className="flex items-center gap-2.5 text-left">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <MapPin size={16} className="text-white group-hover:scale-110 transition-transform" />
            </div>
            <div>
              <p className="text-xs font-bold leading-tight">{t.nearbyHospitals}</p>
              <p className="text-[10px] text-rose-100 leading-tight mt-0.5">GPS Location & Emergency</p>
            </div>
          </div>
          <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">MAP</span>
        </button>
      </div>

      {/* Topics List */}
      <div className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
        {t.topics.map(topic => (
          <button
            key={topic.id}
            onClick={() => {
              onTopicSelect(topic.prompt, topic.id);
              onCloseMobile?.();
            }}
            className={`w-full text-left px-3 py-2.5 rounded-xl transition-all duration-150 group flex items-start gap-3 ${
              activeTopic === topic.id
                ? 'bg-teal-50 border border-teal-200'
                : 'hover:bg-slate-50 border border-transparent'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                activeTopic === topic.id
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 text-slate-500 group-hover:bg-teal-100 group-hover:text-teal-600'
              }`}
            >
              {iconMap[topic.icon]}
            </div>
            <div className="min-w-0">
              <p className={`text-sm font-medium leading-tight ${activeTopic === topic.id ? 'text-teal-800' : 'text-slate-700'}`}>
                {topic.title}
              </p>
              <p className="text-xs text-slate-400 mt-0.5 leading-tight truncate">{topic.description}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Emergency Footer */}
      <div className="p-3 border-t border-slate-100 bg-slate-50">
        <div className="bg-gradient-to-br from-rose-600 to-rose-700 rounded-2xl p-3 text-white shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-bold">{t.emergencyTitle}</p>
            <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-bold">24x7</span>
          </div>
          <p className="text-xs text-rose-100 leading-snug">
            {t.emergencyDesc}
          </p>
          <div className="mt-2 pt-2 border-t border-white/20 flex items-center justify-between">
            <span className="text-[11px] text-rose-100">{t.crisisLifeline}</span>
            <a
              href="tel:112"
              className="inline-flex items-center gap-1 bg-white text-rose-700 px-2 py-0.5 rounded-lg text-xs font-bold hover:bg-rose-50 transition-colors"
            >
              <PhoneCall size={10} /> 112
            </a>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden md:flex h-full shrink-0">{sidebarContent}</div>

      {/* Mobile slide-over drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
