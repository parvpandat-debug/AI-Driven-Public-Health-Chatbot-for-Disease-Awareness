import { AlertTriangle, X } from 'lucide-react';
import { useState } from 'react';
import { Language } from '../types';
import { translations } from '../i18n/translations';

interface Props {
  language: Language;
}

export default function DisclaimerBanner({ language }: Props) {
  const [dismissed, setDismissed] = useState(false);
  const t = translations[language];

  if (dismissed) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 shrink-0">
      <div className="max-w-6xl mx-auto flex items-start gap-2.5">
        <AlertTriangle className="text-amber-600 mt-0.5 shrink-0" size={15} />
        <p className="text-amber-800 text-xs leading-relaxed flex-1">
          <span className="font-semibold">{t.medicalDisclaimerTitle} </span>
          {t.medicalDisclaimerText}
        </p>
        <button
          onClick={() => setDismissed(true)}
          className="text-amber-500 hover:text-amber-700 transition-colors shrink-0 mt-0.5"
          aria-label="Dismiss disclaimer"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
