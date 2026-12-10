import React, { useMemo, useState } from 'react';
import { CalendarClock, Download, FilePlus2, FileText, Upload } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { GenerateAgreementModal, UploadAgreementModal } from '../../components/modals/AgreementModals';
import { formatINR, formatIndianDate, daysUntil } from '../../utils/format';
import { Agreement } from '../../types';
import { useToast } from '../../contexts/ToastContext';

export const AgreementsPage: React.FC = () => {
  const { currentMembership } = useAuth();
  const isOwner = currentMembership?.role === 'owner';
  const { agreements, properties, units, tenants, updateAgreementStatus } = useAppData();
  const { addToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('all');
  const [openUpload, setOpenUpload] = useState(false);
  const [openGenerate, setOpenGenerate] = useState(false);
  const [viewing, setViewing] = useState<Agreement | null>(null);

  const filtered = useMemo(() => {
    return agreements.filter((a) => statusFilter === 'all' || a.status === statusFilter);
  }, [agreements, statusFilter]);

  const expiringCount = agreements.filter((a) => a.status === 'expiring_soon' || a.status === 'expired').length;

  const columns: Column<Agreement>[] = [
    {
      key: 'agreementNumber',
      header: 'Agreement / Version',
      render: (a) => (
        <div>
          <div className="font-bold text-ink">{a.agreementNumber}</div>
          <div className="text-[11px] text-muted">v{a.version} · {a.templateName}</div>
        </div>
      ),
    },
    {
      key: 'tenant',
      header: 'Tenant & Unit',
      render: (a) => {
        const tenant = tenants.find((t) => t.id === a.tenantId);
        const prop = properties.find((p) => p.id === a.propertyId);
        const unit = units.find((u) => u.id === a.unitId);
        return (
          <div>
            <div className="font-semibold text-ink">{tenant?.name}</div>
            <div className="text-xs text-muted">{prop?.name.split('–')[0]} · {unit?.unitNumber}</div>
          </div>
        );
      },
    },
    {
      key: 'dates',
      header: 'Start & End Date',
      sortable: true,
      sortValue: (a) => a.endDate,
      render: (a) => {
        const days = daysUntil(a.endDate);
        return (
          <div>
            <div className="text-xs font-medium text-ink">
              {formatIndianDate(a.startDate)} – {formatIndianDate(a.endDate)}
            </div>
            <div className="text-[11px] text-muted">
              {days >= 0 ? `${days} days left` : `${Math.abs(days)} days past expiry`}
            </div>
          </div>
        );
      },
    },
    {
      key: 'financials',
      header: 'Rent / Deposit',
      render: (a) => (
        <div className="text-xs">
          <div className="font-bold text-ink">{formatINR(a.monthlyRent)}/mo</div>
          <div className="text-muted">Dep: {formatINR(a.depositAmount)}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (a) => <StatusBadge status={a.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (a) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewing(a)}
            className="px-2.5 py-1 rounded-lg border border-border text-xs font-semibold hover:bg-canvas"
          >
            View
          </button>
          <button
            type="button"
            onClick={() =>
              addToast({
                type: 'info',
                title: 'Signed PDF download initiated (demo)',
                message: a.fileName,
              })
            }
            className="p-1.5 rounded-lg border border-border text-olive-dark hover:bg-canvas"
            title="Download Agreement PDF"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tenancy Documentation"
        title="Rental Agreements"
        subtitle="Track agreement versions, expiry alerts, Tamil Nadu Rent Authority registration, and configurable PDF drafts."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setOpenUpload(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-white text-xs font-bold text-olive-dark hover:bg-canvas"
            >
              <Upload className="w-4 h-4" /> Upload Agreement PDF
            </button>
            {isOwner && (
              <button
                type="button"
                onClick={() => setOpenGenerate(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
              >
                <FilePlus2 className="w-4 h-4" /> Generate Agreement PDF
              </button>
            )}
          </div>
        }
      />

      {expiringCount > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CalendarClock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-amber-900">
                {expiringCount} agreement(s) expiring soon or expired
              </div>
              <p className="text-xs text-amber-800">
                Prepare renewal agreements before expiry to prevent uncontracted holdover tenancies.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatusFilter('expiring_soon')}
            className="px-3.5 py-2 rounded-xl bg-amber-700 text-white text-xs font-bold shrink-0"
          >
            Filter Expiring Soon
          </button>
        </div>
      )}

      <DataTable
        data={filtered}
        columns={columns}
        keyField={(a) => a.id}
        searchPlaceholder="Search agreement number or file..."
        searchFilter={(a, q) =>
          a.agreementNumber.toLowerCase().includes(q) || a.fileName.toLowerCase().includes(q)
        }
        headerRight={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold border border-border rounded-xl bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="expiring_soon">Expiring Soon</option>
            <option value="renewal_in_progress">Renewal in Progress</option>
            <option value="expired">Expired</option>
          </select>
        }
      />

      <UploadAgreementModal open={openUpload} onClose={() => setOpenUpload(false)} />
      <GenerateAgreementModal open={openGenerate} onClose={() => setOpenGenerate(false)} />

      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.agreementNumber || 'Agreement Details'}
        subtitle={viewing ? `${viewing.templateName} · Version ${viewing.version}` : ''}
      >
        {viewing && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm bg-canvas p-4 rounded-xl border border-border">
              <div><span className="text-xs text-muted block">Start Date</span><strong>{formatIndianDate(viewing.startDate)}</strong></div>
              <div><span className="text-xs text-muted block">End Date</span><strong>{formatIndianDate(viewing.endDate)}</strong></div>
              <div><span className="text-xs text-muted block">Monthly Rent</span><strong>{formatINR(viewing.monthlyRent)}</strong></div>
              <div><span className="text-xs text-muted block">Deposit Held</span><strong>{formatINR(viewing.depositAmount)}</strong></div>
              <div><span className="text-xs text-muted block">TN Rent Authority Reg.</span><strong>{viewing.registrationNo || 'Pending entry'}</strong></div>
              <div><span className="text-xs text-muted block">Status</span><StatusBadge status={viewing.status} /></div>
            </div>
            <div className="p-3.5 rounded-xl border border-border flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-xs">
                <FileText className="w-4 h-4 text-olive" />
                <span className="font-semibold text-ink">{viewing.fileName}</span>
              </div>
              <button
                type="button"
                onClick={() => addToast({ type: 'info', title: 'Downloading private PDF (demo)', message: viewing.fileName })}
                className="text-xs font-bold text-olive hover:underline"
              >
                Download
              </button>
            </div>
            {isOwner && (
              <div className="flex flex-wrap justify-between gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => {
                    updateAgreementStatus(viewing.id, 'renewal_in_progress');
                    setViewing(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-bold hover:bg-canvas"
                >
                  Mark Renewal in Progress
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateAgreementStatus(viewing.id, 'active');
                    setViewing(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-olive text-white text-xs font-bold"
                >
                  Mark Active
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
