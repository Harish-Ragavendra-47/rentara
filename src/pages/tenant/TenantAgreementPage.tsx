import React, { useState } from 'react';
import { Download, Eye, FileText } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DocumentPreviewModal } from '../../components/modals/DocumentPreviewModal';
import { formatINR, formatIndianDate } from '../../utils/format';
import { useToast } from '../../contexts/ToastContext';

export const TenantAgreementPage: React.FC = () => {
  const { agreements, documents, properties, units } = useAppData();
  const { addToast } = useToast();
  const [previewOpen, setPreviewOpen] = useState(false);

  const agr = agreements[0];
  const prop = properties.find((p) => p.id === agr?.propertyId);
  const unit = units.find((u) => u.id === agr?.unitId);
  const matchingDoc = documents.find((d) => d.category === 'rental_agreements') || null;

  if (!agr) {
    return (
      <div className="bg-white border border-border rounded-2xl p-8 text-sm text-muted">
        No rental agreement uploaded for your tenancy yet.
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        eyebrow="Tenancy Contract"
        title="My Agreement"
        subtitle={`${prop?.name} · Unit ${unit?.unitNumber}`}
        actions={
          <div className="flex gap-2">
            {matchingDoc && (
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-white text-xs font-bold hover:bg-canvas"
              >
                <Eye className="w-4 h-4" /> Preview PDF
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                addToast({
                  type: 'info',
                  title: 'Agreement download started (demo)',
                  message: agr.fileName,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
            >
              <Download className="w-4 h-4" /> Download PDF
            </button>
          </div>
        }
      />

      <div className="bg-white border border-border rounded-2xl p-6 shadow-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-olive-soft text-olive-dark flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-lg font-extrabold text-ink">{agr.agreementNumber}</div>
              <div className="text-xs text-muted">{agr.templateName} · Version {agr.version}</div>
            </div>
          </div>
          <StatusBadge status={agr.status} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div className="p-4 rounded-xl bg-canvas border border-border">
            <div className="text-xs text-muted">Start Date</div>
            <div className="font-bold text-ink mt-1">{formatIndianDate(agr.startDate)}</div>
          </div>
          <div className="p-4 rounded-xl bg-canvas border border-border">
            <div className="text-xs text-muted">Expiry Date</div>
            <div className="font-bold text-ink mt-1">{formatIndianDate(agr.endDate)}</div>
          </div>
          <div className="p-4 rounded-xl bg-canvas border border-border">
            <div className="text-xs text-muted">Monthly Rent</div>
            <div className="font-bold text-olive-dark mt-1">{formatINR(agr.monthlyRent)}</div>
          </div>
          <div className="p-4 rounded-xl bg-canvas border border-border">
            <div className="text-xs text-muted">Security Deposit Held</div>
            <div className="font-bold text-ink mt-1">{formatINR(agr.depositAmount)}</div>
          </div>
          <div className="p-4 rounded-xl bg-canvas border border-border">
            <div className="text-xs text-muted">Notice Period</div>
            <div className="font-bold text-ink mt-1">{agr.noticePeriod}</div>
          </div>
          <div className="p-4 rounded-xl bg-canvas border border-border">
            <div className="text-xs text-muted">TN Rent Authority Reg. No.</div>
            <div className="font-bold text-ink mt-1">{agr.registrationNo || 'In progress'}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-sage border border-border space-y-2 text-xs text-ink">
          <div className="font-bold uppercase tracking-wider text-olive-dark">Important Terms</div>
          <ul className="list-disc pl-4 space-y-1 text-muted">
            <li>Monthly rent is payable on or before the 5th of each month via UPI or bank transfer.</li>
            <li>Security deposit is refundable upon move-out subject to inspection and approved deductions.</li>
            <li>No subletting or structural alteration without written consent from the Landlord.</li>
            {agr.notes && <li>{agr.notes}</li>}
          </ul>
        </div>
      </div>

      <DocumentPreviewModal document={previewOpen ? matchingDoc : null} onClose={() => setPreviewOpen(false)} />
    </div>
  );
};
