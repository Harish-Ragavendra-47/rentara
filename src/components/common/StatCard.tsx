import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  tone?: 'default' | 'olive' | 'warning' | 'danger';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'default',
  onClick,
}) => {
  const iconBg =
    tone === 'danger'
      ? 'bg-rose-50 text-rose-700'
      : tone === 'warning'
      ? 'bg-amber-50 text-amber-700'
      : tone === 'olive'
      ? 'bg-olive-soft text-olive-dark'
      : 'bg-sage text-olive-dark';

  const valueColor =
    tone === 'danger'
      ? 'text-rose-700'
      : tone === 'warning'
      ? 'text-amber-700'
      : 'text-ink';

  return (
    <div
      onClick={onClick}
      className={`bg-white border border-border rounded-2xl p-5 shadow-card transition-all ${
        onClick ? 'cursor-pointer hover:border-olive/50 hover:shadow-md' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted">{label}</span>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className={`text-2xl font-extrabold tracking-tight mt-2.5 ${valueColor}`}>{value}</div>
      {subtext && <p className="text-xs text-muted mt-1.5 leading-snug">{subtext}</p>}
    </div>
  );
};
