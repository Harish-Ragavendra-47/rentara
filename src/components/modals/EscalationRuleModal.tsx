import React, { useEffect, useState } from 'react';
import { Modal } from '../common/Modal';
import { useAppData } from '../../contexts/AppDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { EscalationRule, EscalationRuleStatus, EscalationRuleType } from '../../types';
import { calculateRevisedRent } from '../../utils/calculations';
import { formatINR } from '../../utils/format';

interface EscalationRuleModalProps {
  open: boolean;
  onClose: () => void;
  editingRule?: EscalationRule | null;
}

export const EscalationRuleModal: React.FC<EscalationRuleModalProps> = ({
  open,
  onClose,
  editingRule = null,
}) => {
  const { currentUser } = useAuth();
  const { tenancies, properties, units, rentTerms, getTenantForTenancy, createEscalationRule, updateEscalationRule } =
    useAppData();

  const activeTenancies = tenancies.filter((t) => t.status === 'active');

  const [tenancyId, setTenancyId] = useState(activeTenancies[0]?.id || '');
  const [ruleType, setRuleType] = useState<EscalationRuleType>('rent_increase');
  const [increaseMode, setIncreaseMode] = useState<'percentage' | 'fixed'>('percentage');
  const [increaseValue, setIncreaseValue] = useState(5);
  const [gstApplicable, setGstApplicable] = useState(false);
  const [gstRate, setGstRate] = useState(18);
  const [effectiveDate, setEffectiveDate] = useState('2027-01-01');
  const [reviewDate, setReviewDate] = useState('2026-12-22');
  const [nextReviewDate, setNextReviewDate] = useState('2027-12-01');
  const [status, setStatus] = useState<EscalationRuleStatus>('upcoming');
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const selectedTenancy = tenancies.find((t) => t.id === (tenancyId || activeTenancies[0]?.id));
  const activeRentTerm = rentTerms
    .filter((rt) => rt.tenancyId === selectedTenancy?.id)
    .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))[0];

  const currentRent = editingRule?.currentRent ?? activeRentTerm?.amount ?? 12000;
  const currentGstApplicable = editingRule
    ? editingRule.currentGstApplicable
    : Boolean(selectedTenancy?.billingConfig?.gstApplicable);
  const currentGstRate = editingRule
    ? editingRule.currentGstRate
    : selectedTenancy?.billingConfig?.gstRate ?? 0;

  useEffect(() => {
    if (!open) return;
    if (editingRule) {
      setTenancyId(editingRule.tenancyId);
      setRuleType(editingRule.ruleType);
      setIncreaseMode(editingRule.increaseMode || 'percentage');
      setIncreaseValue(editingRule.increaseValue ?? 5);
      setGstApplicable(editingRule.revisedGstApplicable);
      setGstRate(editingRule.revisedGstRate || 18);
      setEffectiveDate(editingRule.effectiveDate);
      setReviewDate(editingRule.reviewDate);
      setNextReviewDate(editingRule.nextReviewDate || '');
      setStatus(editingRule.status);
      setNotes(editingRule.notes || '');
      setConfirmed(false);
    } else {
      const initialTcy = activeTenancies[0];
      setTenancyId(initialTcy?.id || '');
      setRuleType('rent_increase');
      setIncreaseMode('percentage');
      setIncreaseValue(5);
      setGstApplicable(Boolean(initialTcy?.billingConfig?.gstApplicable));
      setGstRate(initialTcy?.billingConfig?.gstRate || 18);
      setEffectiveDate('2027-01-01');
      setReviewDate('2026-12-22');
      setNextReviewDate('2027-12-01');
      setStatus('upcoming');
      setNotes('');
      setConfirmed(false);
    }
  }, [open, editingRule]);

  const includesRentChange =
    ruleType === 'rent_increase' ||
    ruleType === 'agreement_review' ||
    ruleType === 'combined_billing_change';
  const includesGstChange =
    ruleType === 'gst_applicability' ||
    ruleType === 'gst_rate_change' ||
    ruleType === 'combined_billing_change';

  const rentCalc = includesRentChange
    ? calculateRevisedRent(currentRent, increaseMode, increaseValue)
    : { currentRent, increaseAmount: 0, revisedRent: currentRent };

  const revisedGstApp = includesGstChange ? gstApplicable : currentGstApplicable;
  const revisedGstRateVal = revisedGstApp ? (includesGstChange ? gstRate : currentGstRate) : 0;

  const currentSummary = `${formatINR(currentRent)} / mo · ${
    currentGstApplicable ? `GST ${currentGstRate}%` : 'GST Exempt'
  }`;
  const revisedSummary = `${formatINR(rentCalc.revisedRent)} / mo${
    rentCalc.increaseAmount > 0
      ? ` (+${increaseMode === 'percentage' ? `${increaseValue}%` : formatINR(increaseValue)})`
      : ''
  } · ${revisedGstApp ? `GST ${revisedGstRateVal}%` : 'GST Exempt'}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmed || !selectedTenancy) return;
    const tenant = getTenantForTenancy(selectedTenancy.id);
    if (!tenant) return;

    if (editingRule) {
      updateEscalationRule(editingRule.id, {
        ruleType,
        currentValue: currentSummary,
        revisedValue: revisedSummary,
        increaseMode,
        increaseValue,
        revisedRent: rentCalc.revisedRent,
        revisedGstApplicable: revisedGstApp,
        revisedGstRate: revisedGstRateVal,
        effectiveDate,
        reviewDate,
        nextReviewDate: nextReviewDate || undefined,
        status,
        notes,
      });
    } else {
      createEscalationRule({
        propertyId: selectedTenancy.propertyId,
        tenancyId: selectedTenancy.id,
        ownerId: currentUser?.id || 'user-arun',
        tenantId: tenant.id,
        ruleType,
        currentValue: currentSummary,
        revisedValue: revisedSummary,
        increaseMode,
        increaseValue,
        currentRent,
        revisedRent: rentCalc.revisedRent,
        currentGstApplicable,
        revisedGstApplicable: revisedGstApp,
        currentGstRate,
        revisedGstRate: revisedGstRateVal,
        effectiveDate,
        reviewDate,
        nextReviewDate: nextReviewDate || undefined,
        status,
        approvedByOwner: true,
        notes,
      });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingRule ? `Edit Escalation Rule (${editingRule.id})` : 'Create Escalation Rule'}
      subtitle="Configure rent increases, agreement review dates, or GST changes with effective dates."
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">Property / Tenancy *</label>
            <select
              disabled={Boolean(editingRule)}
              value={tenancyId}
              onChange={(e) => setTenancyId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white disabled:opacity-60"
            >
              {activeTenancies.map((tcy) => {
                const prop = properties.find((p) => p.id === tcy.propertyId);
                const unit = units.find((u) => u.id === tcy.unitId);
                const tenant = getTenantForTenancy(tcy.id);
                return (
                  <option key={tcy.id} value={tcy.id}>
                    {prop?.name} · {unit?.unitNumber} — {tenant?.name}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Rule Type *</label>
            <select
              value={ruleType}
              onChange={(e) => setRuleType(e.target.value as EscalationRuleType)}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white"
            >
              <option value="rent_increase">Rent Increase</option>
              <option value="agreement_review">Agreement Review & Renewal</option>
              <option value="gst_applicability">GST Applicability Change</option>
              <option value="gst_rate_change">GST Percentage Change</option>
              <option value="combined_billing_change">Combined Rent + GST Change</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Rule Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as EscalationRuleStatus)}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white"
            >
              <option value="upcoming">Upcoming</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {includesRentChange && (
            <>
              <div>
                <label className="block text-xs font-bold mb-1">Rent Increase Mode</label>
                <select
                  value={increaseMode}
                  onChange={(e) => setIncreaseMode(e.target.value as 'percentage' | 'fixed')}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">
                  {increaseMode === 'percentage' ? 'Increase Percentage (%)' : 'Fixed Increase (₹)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={increaseValue}
                  onChange={(e) => setIncreaseValue(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
                />
              </div>
            </>
          )}

          {includesGstChange && (
            <>
              <div>
                <label className="block text-xs font-bold mb-1">Revised GST Applicability</label>
                <select
                  value={gstApplicable ? 'yes' : 'no'}
                  onChange={(e) => setGstApplicable(e.target.value === 'yes')}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white"
                >
                  <option value="no">Not Applicable / Exempt</option>
                  <option value="yes">GST Applicable</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Revised GST Rate (%)</label>
                <select
                  disabled={!gstApplicable}
                  value={gstRate}
                  onChange={(e) => setGstRate(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white disabled:opacity-50"
                >
                  <option value={0}>0%</option>
                  <option value={5}>5%</option>
                  <option value={12}>12%</option>
                  <option value={18}>18%</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold mb-1">Effective Date *</label>
            <input
              type="date"
              required
              value={effectiveDate}
              onChange={(e) => setEffectiveDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Agreement Review Date *</label>
            <input
              type="date"
              required
              value={reviewDate}
              onChange={(e) => setReviewDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">Next Review Date (optional)</label>
            <input
              type="date"
              value={nextReviewDate}
              onChange={(e) => setNextReviewDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">Notes / Justification</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Scheduled annual escalation or commercial GST transition"
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
            />
          </div>
        </div>

        {/* Before / After Preview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-sage border border-border text-xs">
          <div>
            <span className="text-muted font-semibold block">Current Terms</span>
            <strong className="text-sm text-ink mt-0.5 block">{currentSummary}</strong>
          </div>
          <div>
            <span className="text-olive-dark font-semibold block">Revised Terms (From {effectiveDate})</span>
            <strong className="text-sm text-olive-dark mt-0.5 block">{revisedSummary}</strong>
          </div>
        </div>

        <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 cursor-pointer">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            <strong>Owner Confirmation Required:</strong> I confirm this escalation rule accurately reflects the tenancy terms and applicable tax rules. Both owner and tenant will be notified, and historical invoices remain unchanged.
          </span>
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
            disabled={!confirmed}
            className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark disabled:opacity-50"
          >
            {editingRule ? 'Update Escalation Rule' : 'Save & Notify Tenant'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
