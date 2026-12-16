import { Stethoscope, ChevronRight } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../i18n/translations';

interface Props {
  language: Language;
  onSelect: (prompt: string) => void;
  onDismiss: () => void;
}

export default function SymptomCheckerGuide({ language, onSelect, onDismiss }: Props) {
  const t = translations[language];

  return (
    <div className="mx-3 sm:mx-4 my-2.5 sm:my-3 bg-gradient-to-br from-teal-50 via-sky-50 to-emerald-50 border border-teal-100/80 rounded-2xl p-3 sm:p-4 shadow-sm">
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-8 h-8 bg-teal-600 rounded-xl flex items-center justify-center shadow-sm">
          <Stethoscope size={16} className="text-white" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-teal-900">{t.symptomGuideTitle}</h3>
          <p className="text-xs text-teal-700">{t.symptomGuideSubtitle}</p>
        </div>
        <button
          onClick={onDismiss}
          className="ml-auto text-xs text-slate-400 hover:text-slate-600 font-medium px-2 py-1 rounded-lg hover:bg-white/60 transition-colors"
        >
          {t.symptomGuideDismiss}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {t.quickSymptoms.map(item => (
          <button
            key={item.label}
            onClick={() => {
              onSelect(item.prompt);
              onDismiss();
            }}
            className="flex items-center justify-between gap-1 px-3 py-2 bg-white rounded-xl border border-teal-100 hover:border-teal-300 hover:bg-teal-50/50 hover:shadow-xs transition-all text-left group"
          >
            <span className="text-xs font-medium text-slate-700 group-hover:text-teal-900 leading-snug">
              {item.label}
            </span>
            <ChevronRight size={13} className="text-slate-300 group-hover:text-teal-600 shrink-0" />
          </button>
        ))}
      </div>

      <p className="text-[11px] text-slate-400 mt-2.5 text-center">
        {t.symptomGuideFooter}
      </p>
    </div>
  );
}
