import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useAppData } from '../../contexts/AppDataContext';
import { calculateGstBreakdown } from '../../utils/calculations';
import { formatINR } from '../../utils/format';
import { InvoiceLineCharge } from '../../types';

interface GenerateInvoiceModalProps {
  open: boolean;
  onClose: () => void;
}

export const GenerateInvoiceModal: React.FC<GenerateInvoiceModalProps> = ({ open, onClose }) => {
  const {
    tenancies,
    properties,
    units,
    rentTerms,
    getTenantForTenancy,
    generateCustomInvoice,
  } = useAppData();

  const activeTenancies = tenancies.filter((t) => t.status === 'active');

  const [tenancyId, setTenancyId] = useState(activeTenancies[0]?.id || '');
  const [period, setPeriod] = useState('2027-01');
  const [dueDate, setDueDate] = useState('2027-01-05');
  const [baseRent, setBaseRent] = useState(12000);
  const [gstApplicable, setGstApplicable] = useState(false);
  const [gstRate, setGstRate] = useState(18);
  const [otherCharges, setOtherCharges] = useState<InvoiceLineCharge[]>([]);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountReason, setDiscountReason] = useState('');
  const [sendToTenant, setSendToTenant] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const tcy = activeTenancies.find((t) => t.id === tenancyId) || activeTenancies[0];
    if (!tcy) return;
    if (!tenancyId) setTenancyId(tcy.id);

    const term = rentTerms
      .filter((rt) => rt.tenancyId === tcy.id)
      .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))[0];
    const prop = properties.find((p) => p.id === tcy.propertyId);

    setBaseRent(term?.amount ?? 12000);
    const appGst = Boolean(tcy.billingConfig ? tcy.billingConfig.gstApplicable : prop?.gstConfig?.gstApplicable);
    setGstApplicable(appGst);
    setGstRate(appGst ? tcy.billingConfig?.gstRate ?? prop?.gstConfig?.gstRate ?? 18 : 0);
    setError('');
  }, [open, tenancyId]);

  const calc = calculateGstBreakdown({
    baseRent,
    gstApplicable,
    gstRate,
    otherCharges,
    discountAmount,
  });

  const handleAddCharge = () => {
    setOtherCharges((prev) => [...prev, { label: 'Water / Maintenance', amount: 500 }]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = generateCustomInvoice({
      tenancyId: tenancyId || activeTenancies[0]?.id || '',
      period,
      dueDate,
      baseRent,
      gstApplicable,
      gstRate: gstApplicable ? gstRate : 0,
      otherCharges: otherCharges.filter((c) => c.label.trim() && c.amount > 0),
      discountAmount,
      discountReason: discountReason || undefined,
      sendToTenant,
    });
    if (!res.ok) {
      setError(res.error || 'Unable to generate invoice.');
      return;
    }
    setOtherCharges([]);
    setDiscountAmount(0);
    setDiscountReason('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Generate & Send Invoice"
      subtitle="Automatically calculates base rent, other charges, discounts, and configured GST."
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">Tenancy & Tenant *</label>
            <select
              value={tenancyId}
              onChange={(e) => setTenancyId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white"
            >
              {activeTenancies.map((tcy) => {
                const prop = properties.find((p) => p.id === tcy.propertyId);
                const unit = units.find((u) => u.id === tcy.unitId);
                const tenant = getTenantForTenancy(tcy.id);
                return (
                  <option key={tcy.id} value={tcy.id}>
                    {tenant?.name} — {prop?.name} ({unit?.unitNumber})
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Billing Period *</label>
            <input
              type="month"
              required
              value={period}
              onChange={(e) => {
                setPeriod(e.target.value);
                setDueDate(`${e.target.value}-05`);
              }}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Payment Due Date *</label>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Base Rent (₹) *</label>
            <input
              type="number"
              required
              min={0}
              value={baseRent}
              onChange={(e) => setBaseRent(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold mb-1">GST Applicable?</label>
              <select
                value={gstApplicable ? 'yes' : 'no'}
                onChange={(e) => {
                  const yes = e.target.value === 'yes';
                  setGstApplicable(yes);
                  if (yes && gstRate === 0) setGstRate(18);
                }}
                className="w-full px-3 py-2.5 text-sm border border-border rounded-xl bg-white"
              >
                <option value="no">No (Exempt)</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">GST Rate %</label>
              <input
                type="number"
                disabled={!gstApplicable}
                min={0}
                max={50}
                value={gstApplicable ? gstRate : 0}
                onChange={(e) => setGstRate(Number(e.target.value))}
                className="w-full px-3 py-2.5 text-sm border border-border rounded-xl disabled:opacity-50"
              />
            </div>
          </div>
        </div>

        {/* Other Charges */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-ink">Other Applicable Charges</label>
            <button
              type="button"
              onClick={handleAddCharge}
              className="inline-flex items-center gap-1 text-xs font-bold text-olive hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Add Charge
            </button>
          </div>
          {otherCharges.map((ch, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={ch.label}
                onChange={(e) =>
                  setOtherCharges((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x))
                  )
                }
                placeholder="Charge description"
                className="flex-1 px-3 py-2 text-xs border border-border rounded-xl"
              />
              <input
                type="number"
                value={ch.amount}
                onChange={(e) =>
                  setOtherCharges((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, amount: Number(e.target.value) } : x))
                  )
                }
                className="w-28 px-3 py-2 text-xs border border-border rounded-xl"
              />
              <button
                type="button"
                onClick={() => setOtherCharges((prev) => prev.filter((_, i) => i !== idx))}
                className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                aria-label="Remove charge"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Discounts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Discount Amount (₹)</label>
            <input
              type="number"
              min={0}
              value={discountAmount}
              onChange={(e) => setDiscountAmount(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm border border-border rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Discount Reason</label>
            <input
              type="text"
              value={discountReason}
              onChange={(e) => setDiscountReason(e.target.value)}
              placeholder="e.g. Early payment / Maintenance credit"
              className="w-full px-3.5 py-2 text-sm border border-border rounded-xl"
            />
          </div>
        </div>

        {/* Transparent Breakdown Box */}
        <div className="p-4 rounded-xl bg-sage border border-border space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span className="text-muted">Base Rent + Other Charges - Discount (Taxable Value)</span>
            <strong className="text-ink">{formatINR(calc.taxableAmount)}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">
              GST ({calc.gstApplicable ? `${calc.gstRate}%` : 'Exempt'})
            </span>
            <strong className="text-amber-800">{formatINR(calc.gstAmount)}</strong>
          </div>
          <div className="flex justify-between pt-2 border-t border-border text-sm font-extrabold text-olive-dark">
            <span>Total Payable Amount</span>
            <span>{formatINR(calc.totalPayable)}</span>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={sendToTenant}
            onChange={(e) => setSendToTenant(e.target.checked)}
          />
          <span>Send invoice & GST breakdown notification immediately to Tenant</span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-border text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark"
          >
            {sendToTenant ? 'Generate & Send Invoice' : 'Save Invoice Draft'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
