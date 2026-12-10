import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';

export const AdminSettingsPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        eyebrow="Governance"
        title="Platform Settings"
        subtitle="Security controls, compliance readiness, and interface language configuration."
      />

      <div className="bg-white border border-border rounded-2xl p-6 shadow-card space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div>
            <h2 className="text-base font-bold text-ink">Interface Language</h2>
            <p className="text-xs text-muted">Switch admin console between English and தமிழ்.</p>
          </div>
          <LanguageSwitcher />
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-canvas border border-border">
            <ShieldCheck className="w-5 h-5 text-olive shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-ink">DPDP Act & Privacy Readiness</div>
              <p className="text-xs text-muted mt-1">
                Aadhaar and PAN numbers are excluded from MVP data collection. Support access requires an explicit reason, time limit, and audit log entry.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-xl bg-canvas border border-border">
            <ShieldCheck className="w-5 h-5 text-olive shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-ink">Django Backend Security Target</div>
              <p className="text-xs text-muted mt-1">
                Configured for HttpOnly session cookies, CSRF protection, composite org-scoped queries, and private signed storage URLs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
