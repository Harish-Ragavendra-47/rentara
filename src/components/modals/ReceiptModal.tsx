import React from 'react';
import { Printer, Download } from 'lucide-react';
import { Modal } from '../common/Modal';
import { BrandLogo } from '../common/BrandLogo';
import { Payment } from '../../types';
import { useAppData } from '../../contexts/AppDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatINR, formatIndianDate } from '../../utils/format';

interface ReceiptModalProps {
  payment: Payment | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ payment, onClose }) => {
  const { properties, units, tenants, invoices, getOutstandingForInvoice } = useAppData();
  const { currentOrganization } = useAuth();

  if (!payment) return null;

  const prop = properties.find((p) => p.id === payment.propertyId);
  const unit = units.find((u) => u.id === payment.unitId);
  const tenant = tenants.find((t) => t.id === payment.tenantId);

  const tenancyInvoices = invoices.filter((i) => i.tenancyId === payment.tenancyId);
  const remainingBalance = tenancyInvoices.reduce((s, inv) => s + getOutstandingForInvoice(inv.id), 0);

  const handleDownloadTextReceipt = () => {
    const lines = [
      'RENTARA — OFFICIAL RENT PAYMENT RECEIPT (DEMO)',
      '==============================================',
      `Receipt Number: ${payment.receiptNumber}`,
      `Date Received: ${formatIndianDate(payment.receivedOn)}`,
      `Tenant: ${tenant?.name || '—'} (${tenant?.phone || ''})`,
      `Property / Unit: ${prop?.name || '—'} · Unit ${unit?.unitNumber || '—'}`,
      `Amount Received: ${formatINR(payment.amount)}`,
      `Payment Method: ${payment.method.replace('_', ' ').toUpperCase()}`,
      `Transaction Reference: ${payment.reference}`,
      `Remaining Tenancy Balance: ${formatINR(remainingBalance)}`,
      `Owner / Organisation: ${currentOrganization?.name || 'GreenNest Properties'}`,
      `Status: ${payment.verificationStatus}`,
      `Remarks: ${payment.remarks || '—'}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${payment.receiptNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      open={Boolean(payment)}
      onClose={onClose}
      title="Payment Receipt"
      subtitle={`Receipt #${payment.receiptNumber}`}
      maxWidthClass="max-w-2xl"
    >
      <div className="border border-border rounded-2xl p-6 bg-white space-y-6 print-only-sheet">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-border">
          <div>
            <BrandLogo size="md" />
            <p className="text-xs text-muted mt-2">
              {currentOrganization?.name || 'GreenNest Properties'}
              <br />
              {currentOrganization?.address || 'Coimbatore, Tamil Nadu'}
            </p>
          </div>
          <div className="sm:text-right">
            <div className="text-[11px] font-bold uppercase tracking-wider text-olive">
              {payment.isReversal ? 'Reversal Entry' : 'Rent Payment Receipt'}
            </div>
            <div className="text-lg font-extrabold text-ink mt-0.5">{payment.receiptNumber}</div>
            <div className="text-xs text-muted">Date: {formatIndianDate(payment.receivedOn)}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-3.5 rounded-xl bg-canvas border border-border">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted">Received From</div>
            <div className="font-bold text-ink mt-1">{tenant?.name}</div>
            <div className="text-xs text-muted mt-0.5">{tenant?.phone} · {tenant?.email}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-canvas border border-border">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted">Property & Unit</div>
            <div className="font-bold text-ink mt-1">{prop?.name}</div>
            <div className="text-xs text-muted mt-0.5">
              Unit {unit?.unitNumber} ({unit?.unitType}) · {prop?.city}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <tbody className="divide-y divide-border">
              <tr>
                <td className="px-4 py-3 text-muted">Amount Received</td>
                <td className="px-4 py-3 font-extrabold text-right text-ink text-base">
                  {formatINR(payment.amount)}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-muted">Payment Mode</td>
                <td className="px-4 py-3 font-semibold text-right uppercase">
                  {payment.method.replace('_', ' ')}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-muted">Transaction Reference</td>
                <td className="px-4 py-3 font-mono text-xs font-semibold text-right">{payment.reference}</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-muted">Remaining Balance</td>
                <td
                  className={`px-4 py-3 font-extrabold text-right ${
                    remainingBalance > 0 ? 'text-amber-700' : 'text-emerald-700'
                  }`}
                >
                  {formatINR(remainingBalance)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {payment.remarks && (
          <div className="text-xs text-muted bg-sage p-3 rounded-xl border border-border">
            <span className="font-bold text-ink">Remarks:</span> {payment.remarks}
          </div>
        )}

        <div className="flex items-center justify-between text-[11px] text-muted pt-3 border-t border-border">
          <span>Recorded by: {payment.recordedByName} ({payment.recordedByRole})</span>
          <span>Demonstration receipt · Generated by Rentara</span>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2.5 mt-5 no-print">
        <button
          type="button"
          onClick={handleDownloadTextReceipt}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-semibold text-ink hover:bg-canvas"
        >
          <Download className="w-4 h-4" /> Download Copy
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark"
        >
          <Printer className="w-4 h-4" /> Print / Save as PDF
        </button>
      </div>
    </Modal>
  );
};
