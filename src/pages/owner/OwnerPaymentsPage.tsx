import React, { useState } from 'react';
import { Check, Plus, Receipt, RotateCcw, ShieldAlert, X } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { RecordPaymentModal } from '../../components/modals/RecordPaymentModal';
import { ReceiptModal } from '../../components/modals/ReceiptModal';
import { formatINR, formatIndianDate } from '../../utils/format';
import { Payment } from '../../types';
import { useToast } from '../../contexts/ToastContext';

export const OwnerPaymentsPage: React.FC = () => {
  const { currentMembership } = useAuth();
  const isOwner = currentMembership?.role === 'owner';
  const { payments, properties, units, tenants, verifyReportedPayment, reversePayment } = useAppData();
  const { addToast } = useToast();

  const [openRecord, setOpenRecord] = useState(false);
  const [receiptPayment, setReceiptPayment] = useState<Payment | null>(null);
  const [reverseTarget, setReverseTarget] = useState<Payment | null>(null);
  const [reverseReason, setReverseReason] = useState('');

  const pendingApprovals = payments.filter((p) => p.verificationStatus === 'pending_verification');

  const handleReverse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reverseTarget || !reverseReason.trim()) return;
    const res = reversePayment(reverseTarget.id, reverseReason.trim());
    if (!res.ok) {
      addToast({ type: 'error', title: 'Cannot reverse', message: res.error });
    }
    setReverseTarget(null);
    setReverseReason('');
  };

  const columns: Column<Payment>[] = [
    {
      key: 'receipt',
      header: 'Receipt #',
      render: (p) => (
        <div>
          <div className="font-bold text-ink">{p.receiptNumber}</div>
          <div className="text-[11px] text-muted font-mono">{p.reference}</div>
        </div>
      ),
    },
    {
      key: 'tenant',
      header: 'Tenant & Unit',
      render: (p) => {
        const tenant = tenants.find((t) => t.id === p.tenantId);
        const prop = properties.find((pr) => pr.id === p.propertyId);
        const unit = units.find((u) => u.id === p.unitId);
        return (
          <div>
            <div className="font-semibold text-ink">{tenant?.name}</div>
            <div className="text-xs text-muted">{prop?.name.split('–')[0]} · {unit?.unitNumber}</div>
          </div>
        );
      },
    },
    {
      key: 'amount',
      header: 'Amount',
      sortable: true,
      sortValue: (p) => p.amount,
      render: (p) => (
        <span className={`font-extrabold ${p.amount < 0 ? 'text-rose-700' : 'text-ink'}`}>
          {formatINR(p.amount)}
        </span>
      ),
    },
    {
      key: 'method',
      header: 'Mode / Date',
      render: (p) => (
        <div className="text-xs">
          <div className="font-semibold uppercase">{p.method.replace('_', ' ')}</div>
          <div className="text-muted">{formatIndianDate(p.receivedOn)}</div>
        </div>
      ),
    },
    {
      key: 'recordedBy',
      header: 'Recorded By',
      render: (p) => (
        <span className="text-xs text-muted">
          {p.recordedByName} ({p.recordedByRole})
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => <StatusBadge status={p.verificationStatus} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (p) => {
        const alreadyReversed = payments.some((x) => x.reversesPaymentId === p.id);
        return (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setReceiptPayment(p)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border text-xs font-semibold hover:bg-canvas"
            >
              <Receipt className="w-3.5 h-3.5" /> Receipt
            </button>
            {isOwner && !p.isReversal && !alreadyReversed && p.verificationStatus === 'verified' && (
              <button
                type="button"
                onClick={() => setReverseTarget(p)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50"
              >
                <RotateCcw className="w-3 h-3" /> Reverse
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Immutable Ledger"
        title="Payment History & Receipts"
        subtitle="Original payments are never silently deleted. Corrections use formal reversal entries that reopen invoice balances."
        actions={
          <button
            type="button"
            onClick={() => setOpenRecord(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
          >
            <Plus className="w-4 h-4" /> Record Payment
          </button>
        }
      />

      {pendingApprovals.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
            <ShieldAlert className="w-4 h-4 text-amber-700" />
            Tenant-Reported Offline Payments Awaiting Verification ({pendingApprovals.length})
          </div>
          <div className="space-y-2">
            {pendingApprovals.map((p) => {
              const tenant = tenants.find((t) => t.id === p.tenantId);
              const unit = units.find((u) => u.id === p.unitId);
              return (
                <div
                  key={p.id}
                  className="bg-white border border-amber-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-ink">
                      {tenant?.name} (Unit {unit?.unitNumber}) — {formatINR(p.amount)}
                    </div>
                    <div className="text-xs text-muted">
                      {p.method.toUpperCase()} · Ref: {p.reference} · Reported on {formatIndianDate(p.receivedOn)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => verifyReportedPayment(p.id, false)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => verifyReportedPayment(p.id, true)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-olive text-white text-xs font-bold hover:bg-olive-dark"
                    >
                      <Check className="w-3.5 h-3.5" /> Confirm & Allocate
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <DataTable
        data={payments}
        columns={columns}
        keyField={(p) => p.id}
        searchPlaceholder="Search receipt number, reference, method..."
        searchFilter={(p, q) =>
          p.receiptNumber.toLowerCase().includes(q) ||
          p.reference.toLowerCase().includes(q) ||
          p.method.toLowerCase().includes(q)
        }
      />

      <RecordPaymentModal open={openRecord} onClose={() => setOpenRecord(false)} />
      <ReceiptModal payment={receiptPayment} onClose={() => setReceiptPayment(null)} />

      <Modal
        open={Boolean(reverseTarget)}
        onClose={() => setReverseTarget(null)}
        title="Create Payment Reversal Entry"
        subtitle="Original payment remains preserved in audit history."
        maxWidthClass="max-w-md"
      >
        {reverseTarget && (
          <form onSubmit={handleReverse} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900">
              Reversing <strong>{reverseTarget.receiptNumber}</strong> ({formatINR(reverseTarget.amount)}) will create a negative reversal entry and reopen the allocated invoice balance.
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Reason for Reversal *</label>
              <input
                type="text"
                required
                value={reverseReason}
                onChange={(e) => setReverseReason(e.target.value)}
                placeholder="e.g. Incorrect UPI reference / bounced transfer"
                className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReverseTarget(null)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-rose-700 text-white text-sm font-bold">
                Record Reversal
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
