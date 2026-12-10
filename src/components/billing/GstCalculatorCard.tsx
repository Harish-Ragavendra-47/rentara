import React, { useState } from 'react';
import { Calculator, Info } from 'lucide-react';
import { calculateGstBreakdown } from '../../utils/calculations';
import { formatINR } from '../../utils/format';

interface GstCalculatorCardProps {
  initialBaseRent?: number;
  initialGstApplicable?: boolean;
  initialGstRate?: number;
}

export const GstCalculatorCard: React.FC<GstCalculatorCardProps> = ({
  initialBaseRent = 10000,
  initialGstApplicable = true,
  initialGstRate = 18,
}) => {
  const [baseRent, setBaseRent] = useState(initialBaseRent);
  const [gstApplicable, setGstApplicable] = useState(initialGstApplicable);
  const [gstRate, setGstRate] = useState(initialGstRate);
  const [otherCharge, setOtherCharge] = useState(0);
  const [discount, setDiscount] = useState(0);

  const result = calculateGstBreakdown({
    baseRent,
    gstApplicable,
    gstRate,
    otherCharges: otherCharge > 0 ? [{ label: 'Additional Charge', amount: otherCharge }] : [],
    discountAmount: discount,
  });

  return (
    <div className="bg-white border border-border rounded-2xl p-6 shadow-card space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-olive-soft text-olive-dark flex items-center justify-center">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-ink">GST Percentage Calculator</h3>
            <p className="text-xs text-muted">
              Verify base rent, taxable value, and configurable GST rates before billing.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setBaseRent(10000);
            setGstApplicable(true);
            setGstRate(18);
            setOtherCharge(0);
            setDiscount(0);
          }}
          className="px-3 py-1.5 rounded-xl border border-border text-xs font-bold text-olive-dark hover:bg-canvas self-start sm:self-auto"
        >
          Load ₹10,000 @ 18% Example
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">Base Rent (₹)</label>
            <input
              type="number"
              min={0}
              value={baseRent}
              onChange={(e) => setBaseRent(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">GST Eligibility</label>
            <select
              value={gstApplicable ? 'yes' : 'no'}
              onChange={(e) => setGstApplicable(e.target.value === 'yes')}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white focus:border-olive focus:outline-none"
            >
              <option value="yes">GST Applicable (Verified Eligibility)</option>
              <option value="no">GST Not Applicable / Exempt</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">GST Rate (%)</label>
            <div className="flex gap-2">
              <select
                disabled={!gstApplicable}
                value={[0, 5, 12, 18, 28].includes(gstRate) ? gstRate : 'custom'}
                onChange={(e) => {
                  if (e.target.value !== 'custom') setGstRate(Number(e.target.value));
                }}
                className="flex-1 px-3 py-2.5 text-sm border border-border rounded-xl bg-white disabled:opacity-50"
              >
                <option value={0}>0% (Exempt)</option>
                <option value={5}>5%</option>
                <option value={12}>12%</option>
                <option value={18}>18%</option>
                <option value={28}>28%</option>
                <option value="custom">Custom</option>
              </select>
              <input
                type="number"
                disabled={!gstApplicable}
                min={0}
                max={50}
                step="0.5"
                value={gstApplicable ? gstRate : 0}
                onChange={(e) => setGstRate(Number(e.target.value))}
                aria-label="Custom GST percentage"
                className="w-20 px-3 py-2.5 text-sm border border-border rounded-xl disabled:opacity-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">Other Charges (₹)</label>
            <input
              type="number"
              min={0}
              value={otherCharge}
              onChange={(e) => setOtherCharge(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-ink mb-1.5">Discount (₹)</label>
            <input
              type="number"
              min={0}
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
            />
          </div>
        </div>

        {/* Calculation Breakdown */}
        <div className="lg:col-span-5 bg-sage border border-border rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5 text-sm">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-olive">
              Calculation Breakdown
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Base Rent Amount</span>
              <span className="font-bold text-ink">{formatINR(result.baseRent)}</span>
            </div>
            {result.otherChargesTotal > 0 && (
              <div className="flex justify-between">
                <span className="text-muted">Other Charges</span>
                <span className="font-semibold text-ink">+ {formatINR(result.otherChargesTotal)}</span>
              </div>
            )}
            {result.discountAmount > 0 && (
              <div className="flex justify-between">
                <span className="text-muted">Discount</span>
                <span className="font-semibold text-emerald-700">- {formatINR(result.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-border">
              <span className="text-muted">Taxable Value</span>
              <span className="font-bold text-ink">{formatINR(result.taxableAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">
                Applicable GST ({result.gstApplicable ? `${result.gstRate}%` : 'Exempt'})
              </span>
              <span className="font-bold text-amber-800">{formatINR(result.gstAmount)}</span>
            </div>
          </div>

          <div className="pt-3 border-t border-border flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-olive-dark">
              Total Payable
            </span>
            <span className="text-2xl font-black text-olive-dark">
              {formatINR(result.totalPayable)}
            </span>
          </div>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
        <span>
          <strong>Indian GST Compliance Notice:</strong> Residential dwellings let for residence are generally exempt unless specific commercial/registered-tenant rules apply. Only enable GST after confirming property usage and owner GST registration eligibility.
        </span>
      </div>
    </div>
  );
};
