import React from 'react';
import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';
import { setAppLanguage } from '../../i18n';

interface LanguageSwitcherProps {
  compact?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ compact = false }) => {
  const { i18n } = useTranslation();
  const current = i18n.language === 'ta' ? 'ta' : 'en';

  const toggle = (lang: 'en' | 'ta') => {
    setAppLanguage(lang);
  };

  return (
    <div
      className="inline-flex items-center rounded-xl border border-border bg-white p-0.5 text-xs font-semibold shadow-sm"
      role="group"
      aria-label="Language selector"
    >
      {!compact && <Languages className="w-3.5 h-3.5 text-olive ml-2 mr-1 hidden sm:block" />}
      <button
        type="button"
        onClick={() => toggle('en')}
        className={`px-2.5 py-1.5 rounded-lg transition-colors ${
          current === 'en'
            ? 'bg-olive text-white'
            : 'text-muted hover:text-ink'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => toggle('ta')}
        className={`px-2.5 py-1.5 rounded-lg transition-colors ${
          current === 'ta'
            ? 'bg-olive text-white'
            : 'text-muted hover:text-ink'
        }`}
      >
        தமிழ்
      </button>
    </div>
  );
};
