import React from 'react';
import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const DemoBanner: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="mb-5 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-olive-soft/75 border border-olive/20 text-xs text-olive-dark no-print">
      <Info className="w-4 h-4 shrink-0 text-olive" />
      <span className="font-medium">{t('common.demoBanner')}</span>
    </div>
  );
};
