import React from 'react';
import { Download, Printer } from 'lucide-react';
import { Modal } from '../common/Modal';
import { BrandLogo } from '../common/BrandLogo';
import { StatusBadge } from '../common/StatusBadge';
import { Invoice } from '../../types';
import { useAppData } from '../../contexts/AppDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatINR, formatIndianDate } from '../../utils/format';

interface InvoicePdfModalProps {
  invoice: Invoice | null;
  onClose: () => void;
}

export const InvoicePdfModal: React.FC<InvoicePdfModalProps> = ({ invoice, onClose }) => {
  const { properties, units, tenants, getOutstandingForInvoice } = useAppData();
  const { currentOrganization } = useAuth();

  if (!invoice) return null;

  const prop = properties.find((p) => p.id === invoice.propertyId);
  const unit = units.find((u) => u.id === invoice.unitId);
  const tenant = tenants.find((t) => t.id === invoice.tenantId);
  const outstanding = getOutstandingForInvoice(invoice.id);
  const paid = invoice.totalAmount - outstanding;
  const otherChargesTotal = invoice.otherChargesTotal ?? 0;
  const discountAmount = invoice.discountAmount ?? 0;
  const taxableAmount =
    invoice.taxableAmount ?? Math.max(0, invoice.amount + otherChargesTotal - discountAmount);

  const handleDownloadCopy = () => {
    const lines = [
      'RENTARA — TAX / RENT INVOICE',
      '=============================',
      `Invoice Number: ${invoice.invoiceNumber}`,
      `Invoice Date: ${formatIndianDate(invoice.invoiceDate || invoice.createdAt)}`,
      `Billing Period: ${invoice.period}`,
      `Due Date: ${formatIndianDate(invoice.dueDate)}`,
      `Status: ${invoice.status.toUpperCase()}`,
      '',
      `Organisation / Owner: ${currentOrganization?.name || 'GreenNest Properties'}`,
      invoice.gstinOwner ? `Owner GSTIN: ${invoice.gstinOwner}` : 'Owner GSTIN: Not Registered / Exempt',
      `Property: ${prop?.name || ''} (${prop?.address || ''}, ${prop?.city || ''})`,
      `Unit: ${unit?.unitNumber || ''} (${unit?.unitType || ''})`,
      '',
      `Tenant: ${tenant?.name || ''} (${tenant?.phone || ''}, ${tenant?.email || ''})`,
      invoice.gstinTenant ? `Tenant GSTIN: ${invoice.gstinTenant}` : '',
      '',
      'BILLING BREAKDOWN:',
      `Base Rent: ${formatINR(invoice.amount)}`,
      ...(invoice.otherCharges || []).map((c) => `${c.label}: ${formatINR(c.amount)}`),
      discountAmount > 0 ? `Discount (${invoice.discountReason || 'Applied'}): -${formatINR(discountAmount)}` : '',
      `Taxable Amount: ${formatINR(taxableAmount)}`,
      `Applicable GST (${invoice.gstRate}%): ${formatINR(invoice.gstAmount)}`,
      `Total Payable: ${formatINR(invoice.totalAmount)}`,
      `Paid So Far: ${formatINR(paid)}`,
      `Remaining Balance: ${formatINR(outstanding)}`,
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${invoice.invoiceNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      open={Boolean(invoice)}
      onClose={onClose}
      title={`Invoice ${invoice.invoiceNumber}`}
      subtitle={`Billing Period: ${invoice.period} · Transparent GST Breakdown`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="p-6 border border-border rounded-2xl bg-white space-y-5 print-only-sheet">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-border">
            <div>
              <BrandLogo size="sm" />
              <div className="text-sm font-bold text-ink mt-2">{currentOrganization?.name}</div>
              <p className="text-xs text-muted">{currentOrganization?.address}</p>
              {invoice.gstinOwner && (
                <p className="text-[11px] font-mono font-semibold text-olive-dark mt-1">
                  GSTIN: {invoice.gstinOwner}
                </p>
              )}
            </div>
            <div className="sm:text-right space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-olive">
                {invoice.gstApplicable && invoice.gstRate > 0 ? 'Tax / Rent Invoice' : 'Rent Invoice'}
              </div>
              <div className="text-lg font-black text-ink">{invoice.invoiceNumber}</div>
              <div className="text-xs text-muted">
                Invoice Date: {formatIndianDate(invoice.invoiceDate || invoice.createdAt)}
              </div>
              <div className="text-xs text-muted">
                Due Date: <strong>{formatIndianDate(invoice.dueDate)}</strong>
              </div>
              <div className="pt-1">
                <StatusBadge status={invoice.status} />
              </div>
            </div>
          </div>

          {/* Parties & Property */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-canvas border border-border space-y-1">
              <div className="font-bold uppercase tracking-wider text-muted text-[10px]">Billed To (Tenant)</div>
              <div className="text-sm font-bold text-ink">{tenant?.name}</div>
              <div className="text-muted">{tenant?.phone} · {tenant?.email}</div>
              <div className="text-muted">{tenant?.permanentAddress}</div>
              {invoice.gstinTenant && (
                <div className="font-mono font-semibold text-ink pt-1">GSTIN: {invoice.gstinTenant}</div>
              )}
            </div>
            <div className="p-3.5 rounded-xl bg-canvas border border-border space-y-1">
              <div className="font-bold uppercase tracking-wider text-muted text-[10px]">Property & Tenancy</div>
              <div className="text-sm font-bold text-ink">{prop?.name}</div>
              <div className="text-muted">
                Unit {unit?.unitNumber} ({unit?.unitType}, {unit?.floor})
              </div>
              <div className="text-muted">
                {prop?.address}, {prop?.city} - {prop?.pinCode}
              </div>
              <div className="text-olive-dark font-semibold pt-1">
                Billing Period: {invoice.period}
              </div>
            </div>
          </div>

          {/* Transparent Breakdown Table */}
          <div className="border border-border rounded-xl overflow-hidden text-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-sage/70 border-b border-border text-[11px] font-bold uppercase text-muted">
                  <th className="py-2.5 px-4">Description</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-2.5 px-4 font-medium text-ink">
                    Base Monthly Rent ({invoice.period})
                  </td>
                  <td className="py-2.5 px-4 text-right font-semibold">{formatINR(invoice.amount)}</td>
                </tr>
                {(invoice.otherCharges || []).map((c, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-4 text-muted">{c.label}</td>
                    <td className="py-2.5 px-4 text-right font-semibold">{formatINR(c.amount)}</td>
                  </tr>
                ))}
                {discountAmount > 0 && (
                  <tr>
                    <td className="py-2.5 px-4 text-emerald-700">
                      Discount {invoice.discountReason ? `(${invoice.discountReason})` : ''}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold text-emerald-700">
                      - {formatINR(discountAmount)}
                    </td>
                  </tr>
                )}
                <tr className="bg-canvas/50">
                  <td className="py-2.5 px-4 font-semibold text-ink">Taxable Value</td>
                  <td className="py-2.5 px-4 text-right font-bold">{formatINR(taxableAmount)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 text-muted">
                    Applicable GST ({invoice.gstRate > 0 ? `${invoice.gstRate}%` : '0% / Exempt'})
                    {prop?.gstConfig?.hsnSacCode && invoice.gstRate > 0
                      ? ` · SAC ${prop.gstConfig.hsnSacCode}`
                      : ''}
                  </td>
                  <td className="py-2.5 px-4 text-right font-bold">{formatINR(invoice.gstAmount)}</td>
                </tr>
                <tr className="bg-olive-soft/60 text-olive-dark font-extrabold">
                  <td className="py-3 px-4">Total Payable Amount</td>
                  <td className="py-3 px-4 text-right text-base">{formatINR(invoice.totalAmount)}</td>
                </tr>
                <tr>
                  <td className="py-2 px-4 text-xs text-muted">Amount Paid</td>
                  <td className="py-2 px-4 text-right text-xs font-semibold text-emerald-700">
                    {formatINR(paid)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-4 text-xs font-bold text-ink">Remaining Balance Due</td>
                  <td
                    className={`py-2 px-4 text-right text-xs font-extrabold ${
                      outstanding > 0 ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    {formatINR(outstanding)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-muted">
            Historical invoices are immutable once issued. Subsequent GST or escalation changes apply only from their effective date on future invoices.
          </p>
        </div>

        <div className="flex flex-wrap justify-end gap-2.5 no-print">
          <button
            type="button"
            onClick={handleDownloadCopy}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-semibold hover:bg-canvas"
          >
            <Download className="w-4 h-4" /> Download Invoice
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark"
          >
            <Printer className="w-4 h-4" /> Print / Save as PDF
          </button>
        </div>
      </div>
    </Modal>
  );
};
