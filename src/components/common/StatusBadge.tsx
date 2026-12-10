import React from 'react';
import { useTranslation } from 'react-i18next';

type BadgeTone = 'success' | 'warning' | 'danger' | 'neutral' | 'olive';

const STATUS_TONE: Record<string, BadgeTone> = {
  occupied: 'success',
  active: 'success',
  paid: 'success',
  verified: 'success',
  resolved: 'success',
  approved: 'success',
  held: 'olive',
  vacant: 'neutral',
  closed: 'neutral',
  archived: 'neutral',
  not_received: 'neutral',
  reserved: 'warning',
  under_maintenance: 'warning',
  expiring_soon: 'warning',
  renewal_in_progress: 'olive',
  partial: 'warning',
  unpaid: 'warning',
  pending_verification: 'warning',
  pending: 'warning',
  in_progress: 'warning',
  waiting_for_user: 'warning',
  partially_settled: 'warning',
  settled: 'success',
  open: 'danger',
  overdue: 'danger',
  expired: 'danger',
  rejected: 'danger',
  waived: 'neutral',
  revoked: 'danger',
  high: 'danger',
  urgent: 'danger',
  medium: 'warning',
  low: 'neutral',
};

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
  warning: 'bg-amber-50 text-amber-800 border-amber-200/80',
  danger: 'bg-rose-50 text-rose-800 border-rose-200/80',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200/80',
  olive: 'bg-olive-soft text-olive-dark border-olive/20',
};

interface StatusBadgeProps {
  status: string;
  label?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label }) => {
  const { t } = useTranslation();
  const normalized = status.toLowerCase();
  const tone = STATUS_TONE[normalized] ?? 'neutral';
  const translated = label ?? t(`status.${normalized}`, { defaultValue: status.replace(/_/g, ' ') });

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border capitalize whitespace-nowrap ${TONE_CLASSES[tone]}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          tone === 'success'
            ? 'bg-emerald-600'
            : tone === 'warning'
            ? 'bg-amber-600'
            : tone === 'danger'
            ? 'bg-rose-600'
            : tone === 'olive'
            ? 'bg-olive'
            : 'bg-slate-500'
        }`}
      />
      {translated}
    </span>
  );
};
