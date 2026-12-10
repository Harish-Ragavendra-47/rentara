import React, { useState } from 'react';
import { FileText, Info, Plus } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { RecordPaymentModal } from '../../components/modals/RecordPaymentModal';
import { InvoicePdfModal } from '../../components/modals/InvoicePdfModal';
import { formatINR, formatIndianDate } from '../../utils/format';
import { Invoice } from '../../types';

export const TenantPaymentsPage: React.FC = () => {
  const { invoices, payments, tenancies, escalationRules, getOutstandingForInvoice } = useAppData();
  const [openReport, setOpenReport] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const tenancy = tenancies[0];
  const activeRules = escalationRules.filter((r) => r.status === 'active' || r.status === 'upcoming');

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Rent, GST Breakdown & Offline Reporting"
        title="Rent & Payments"
        subtitle="View itemized invoices (base rent, GST, charges, discounts) and report direct UPI/cash/bank payments for verification."
        actions={
          <button
            type="button"
            onClick={() => setOpenReport(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
          >
            <Plus className="w-4 h-4" /> Report Offline Payment
          </button>
        }
      />

      <div className="p-4 rounded-xl bg-olive-soft/70 border border-olive/20 flex items-start gap-2.5 text-xs text-olive-dark">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <strong>No Online Gateway Fees in MVP:</strong> Pay your landlord directly via UPI, NEFT/IMPS, or cash, then submit the transaction reference here. Reported payments remain <strong>Pending Verification</strong> until confirmed by your Owner or Manager.
        </span>
      </div>

      {/* Monthly Rent Dues with GST Breakdown */}
      <div className="bg-white border border-border rounded-2xl overflow-x-auto shadow-card">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-bold text-ink">My Rent Invoices & Dues</h2>
          <span className="text-xs text-muted">Click Invoice PDF for full GST & charge breakdown</span>
        </div>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-sage/60 text-[11px] font-bold uppercase text-muted">
              <th className="py-3 px-4">Invoice</th>
              <th className="py-3 px-4">Period</th>
              <th className="py-3 px-4">Base Rent</th>
              <th className="py-3 px-4">GST</th>
              <th className="py-3 px-4">Total Payable</th>
              <th className="py-3 px-4">Paid</th>
              <th className="py-3 px-4">Pending</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">PDF</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {invoices.map((inv) => {
              const due = getOutstandingForInvoice(inv.id);
              const paid = inv.totalAmount - due;
              return (
                <tr key={inv.id}>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-ink">{inv.invoiceNumber}</div>
                    <div className="text-[11px] text-muted">Due {formatIndianDate(inv.dueDate)}</div>
                  </td>
                  <td className="py-3.5 px-4 text-muted">{inv.period}</td>
                  <td className="py-3.5 px-4 font-semibold">{formatINR(inv.amount)}</td>
                  <td className="py-3.5 px-4 text-xs text-muted">
                    {inv.gstRate > 0 ? `${formatINR(inv.gstAmount)} (${inv.gstRate}%)` : 'Exempt (0%)'}
                  </td>
                  <td className="py-3.5 px-4 font-bold">{formatINR(inv.totalAmount)}</td>
                  <td className="py-3.5 px-4 font-semibold text-emerald-700">{formatINR(paid)}</td>
                  <td className="py-3.5 px-4 font-extrabold text-amber-700">{formatINR(due)}</td>
                  <td className="py-3.5 px-4"><StatusBadge status={inv.status} /></td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedInvoice(inv)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border text-xs font-semibold hover:bg-canvas"
                    >
                      <FileText className="w-3.5 h-3.5" /> PDF
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Active / Upcoming Escalation Rules */}
      {activeRules.length > 0 && (
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card space-y-3">
          <h2 className="text-base font-bold text-ink">Active & Upcoming Escalation Rules</h2>
          <div className="divide-y divide-border text-xs">
            {activeRules.map((r) => (
              <div key={r.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-ink">{r.id}</span> ·{' '}
                  <span className="text-olive font-semibold capitalize">{r.ruleType.replace(/_/g, ' ')}</span>
                  <div className="text-muted mt-0.5">
                    {r.currentValue} → <strong>{r.revisedValue}</strong> (Effective {formatIndianDate(r.effectiveDate)})
                  </div>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reported & Verified Payments */}
      <div className="bg-white border border-border rounded-2xl overflow-x-auto shadow-card">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-base font-bold text-ink">Payment Submissions & History</h2>
        </div>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-sage/60 text-[11px] font-bold uppercase text-muted">
              <th className="py-3 px-4">Reference / Receipt</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Method</th>
              <th className="py-3 px-4">Amount</th>
              <th className="py-3 px-4">Verification Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="py-3.5 px-4">
                  <div className="font-bold text-ink">{p.receiptNumber}</div>
                  <div className="text-xs font-mono text-muted">{p.reference}</div>
                </td>
                <td className="py-3.5 px-4 text-xs text-muted">{formatIndianDate(p.receivedOn)}</td>
                <td className="py-3.5 px-4 text-xs font-semibold uppercase">{p.method.replace('_', ' ')}</td>
                <td className="py-3.5 px-4 font-bold">{formatINR(p.amount)}</td>
                <td className="py-3.5 px-4"><StatusBadge status={p.verificationStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <RecordPaymentModal
        open={openReport}
        onClose={() => setOpenReport(false)}
        defaultTenancyId={tenancy?.id}
        asTenantReport
      />
      <InvoicePdfModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
};
