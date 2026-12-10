import React, { useMemo, useState } from 'react';
import {
  BellRing,
  Calculator,
  CalendarClock,
  CheckCircle2,
  Edit3,
  Play,
  Plus,
  Percent,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { GstCalculatorCard } from '../../components/billing/GstCalculatorCard';
import { EscalationRuleModal } from '../../components/modals/EscalationRuleModal';
import { evaluateEscalationDates } from '../../utils/calculations';
import { formatINR, formatIndianDate } from '../../utils/format';
import { EscalationRule, PropertyUsageType } from '../../types';

export const OwnerEscalationsPage: React.FC = () => {
  const {
    properties,
    units,
    tenancies,
    escalationRules,
    getTenantForTenancy,
    updatePropertyGstConfig,
    updateTenancyBillingConfig,
    applyEscalationRule,
    cancelEscalationRule,
    processScheduledEscalations,
  } = useAppData();

  const [activeTab, setActiveTab] = useState<'rules' | 'gst-config' | 'calculator'>('rules');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [openCreate, setOpenCreate] = useState(false);
  const [editingRule, setEditingRule] = useState<EscalationRule | null>(null);
  const [applyTarget, setApplyTarget] = useState<EscalationRule | null>(null);
  const [cancelTarget, setCancelTarget] = useState<EscalationRule | null>(null);

  // Selected property & tenancy for GST Config tab
  const [selectedPropId, setSelectedPropId] = useState(properties[0]?.id || '');
  const selectedProp = properties.find((p) => p.id === (selectedPropId || properties[0]?.id));
  const [propGstApp, setPropGstApp] = useState(Boolean(selectedProp?.gstConfig?.gstApplicable));
  const [propOwnerElig, setPropOwnerElig] = useState(Boolean(selectedProp?.gstConfig?.ownerEligibleForGst));
  const [propUsage, setPropUsage] = useState<PropertyUsageType>(
    selectedProp?.gstConfig?.propertyUsage || 'residential_dwelling'
  );
  const [propGstRate, setPropGstRate] = useState(selectedProp?.gstConfig?.gstRate ?? 0);
  const [propSac, setPropSac] = useState(selectedProp?.gstConfig?.hsnSacCode || '997211');
  const [propTaxNote, setPropTaxNote] = useState(selectedProp?.gstConfig?.taxNote || '');

  const activeTenancies = tenancies.filter((t) => t.status === 'active');
  const [selectedTenancyId, setSelectedTenancyId] = useState(activeTenancies[0]?.id || '');
  const selectedTenancy = activeTenancies.find(
    (t) => t.id === (selectedTenancyId || activeTenancies[0]?.id)
  );
  const [tenGstApp, setTenGstApp] = useState(Boolean(selectedTenancy?.billingConfig?.gstApplicable));
  const [tenGstRate, setTenGstRate] = useState(selectedTenancy?.billingConfig?.gstRate ?? 0);
  const [tenGstin, setTenGstin] = useState(selectedTenancy?.billingConfig?.tenantGstin || '');
  const [tenIncDate, setTenIncDate] = useState(selectedTenancy?.billingConfig?.rentIncreaseDate || '2027-01-01');
  const [tenIncType, setTenIncType] = useState<'percentage' | 'fixed'>(
    selectedTenancy?.billingConfig?.rentIncreaseType || 'percentage'
  );
  const [tenIncVal, setTenIncVal] = useState(selectedTenancy?.billingConfig?.rentIncreaseValue ?? 5);
  const [tenRevDate, setTenRevDate] = useState(
    selectedTenancy?.billingConfig?.agreementReviewDate || '2026-12-20'
  );
  const [tenNextRevDate, setTenNextRevDate] = useState(
    selectedTenancy?.billingConfig?.nextReviewDate || '2027-12-01'
  );

  const syncPropForm = (pid: string) => {
    setSelectedPropId(pid);
    const p = properties.find((x) => x.id === pid);
    setPropGstApp(Boolean(p?.gstConfig?.gstApplicable));
    setPropOwnerElig(Boolean(p?.gstConfig?.ownerEligibleForGst));
    setPropUsage(p?.gstConfig?.propertyUsage || 'residential_dwelling');
    setPropGstRate(p?.gstConfig?.gstRate ?? 0);
    setPropSac(p?.gstConfig?.hsnSacCode || '997211');
    setPropTaxNote(p?.gstConfig?.taxNote || '');
  };

  const syncTenancyForm = (tid: string) => {
    setSelectedTenancyId(tid);
    const t = activeTenancies.find((x) => x.id === tid);
    setTenGstApp(Boolean(t?.billingConfig?.gstApplicable));
    setTenGstRate(t?.billingConfig?.gstRate ?? 0);
    setTenGstin(t?.billingConfig?.tenantGstin || '');
    setTenIncDate(t?.billingConfig?.rentIncreaseDate || '2027-01-01');
    setTenIncType(t?.billingConfig?.rentIncreaseType || 'percentage');
    setTenIncVal(t?.billingConfig?.rentIncreaseValue ?? 5);
    setTenRevDate(t?.billingConfig?.agreementReviewDate || '2026-12-20');
    setTenNextRevDate(t?.billingConfig?.nextReviewDate || '2027-12-01');
  };

  const evalSummary = useMemo(
    () => evaluateEscalationDates(escalationRules, '2026-12-10', 30),
    [escalationRules]
  );

  const filteredRules = useMemo(() => {
    return escalationRules.filter((r) => statusFilter === 'all' || r.status === statusFilter);
  }, [escalationRules, statusFilter]);

  const upcomingCount = escalationRules.filter((r) => r.status === 'upcoming').length;
  const activeCount = escalationRules.filter((r) => r.status === 'active').length;
  const gstEnabledTenancies = activeTenancies.filter((t) => t.billingConfig?.gstApplicable).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Billing Governance"
        title="GST, Billing & Escalation Rules"
        subtitle="Manage property/tenancy GST eligibility, rent increases, agreement review dates, and scheduled rule execution."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => processScheduledEscalations('2026-12-10')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-white text-xs font-bold text-olive-dark hover:bg-canvas"
            >
              <Play className="w-3.5 h-3.5" /> Run Automation Check
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingRule(null);
                setOpenCreate(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
            >
              <Plus className="w-4 h-4" /> Create Escalation Rule
            </button>
          </div>
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Upcoming Rules" value={upcomingCount} subtext="Scheduled future changes" icon={CalendarClock} tone="warning" />
        <StatCard label="Active Rules" value={activeCount} subtext="Currently governing tenancies" icon={CheckCircle2} tone="olive" />
        <StatCard label="Reviews Due (30 Days)" value={evalSummary.upcomingReviews.length} subtext="Upcoming agreement reviews" icon={BellRing} />
        <StatCard label="GST-Enabled Tenancies" value={gstEnabledTenancies} subtext={`of ${activeTenancies.length} active tenancies`} icon={Percent} />
      </div>

      {/* Upcoming Changes & Reviews Alert Strip */}
      {(evalSummary.upcomingChanges.length > 0 || evalSummary.upcomingReviews.length > 0) && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CalendarClock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 space-y-1">
              <div className="font-bold text-sm">Upcoming Escalations & Review Dates Detected</div>
              {evalSummary.upcomingChanges.map(({ rule, daysToEffective }) => (
                <div key={`eff-${rule.id}`}>
                  • <strong>{rule.id}</strong>: {rule.revisedValue} takes effect in{' '}
                  <strong>{daysToEffective} day(s)</strong> ({formatIndianDate(rule.effectiveDate)})
                </div>
              ))}
              {evalSummary.upcomingReviews.map(({ rule, daysToReview }) => (
                <div key={`rev-${rule.id}`}>
                  • <strong>{rule.id}</strong>: Agreement review date in{' '}
                  <strong>{daysToReview} day(s)</strong> ({formatIndianDate(rule.reviewDate)})
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => processScheduledEscalations('2026-12-10')}
            className="px-4 py-2 rounded-xl bg-amber-700 text-white text-xs font-bold shrink-0"
          >
            Send Reminder Alerts
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('rules')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'rules' ? 'bg-olive text-white' : 'bg-white border border-border text-ink hover:bg-canvas'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" /> Escalation Rules ({escalationRules.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('gst-config')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'gst-config' ? 'bg-olive text-white' : 'bg-white border border-border text-ink hover:bg-canvas'
          }`}
        >
          <Percent className="w-3.5 h-3.5" /> Property & Tenancy GST Config
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('calculator')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'calculator' ? 'bg-olive text-white' : 'bg-white border border-border text-ink hover:bg-canvas'
          }`}
        >
          <Calculator className="w-3.5 h-3.5" /> GST Calculator
        </button>
      </div>

      {/* TAB 1: CENTRALIZED ESCALATION RULES */}
      {activeTab === 'rules' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(['all', 'upcoming', 'active', 'completed', 'cancelled'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize border ${
                    statusFilter === st
                      ? 'bg-olive text-white border-olive'
                      : 'bg-white text-ink border-border hover:bg-canvas'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <span className="text-xs text-muted">
              Completed and cancelled rules are preserved in audit history.
            </span>
          </div>

          <div className="bg-white border border-border rounded-2xl overflow-x-auto shadow-card">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-sage/60 text-[11px] font-bold uppercase text-muted">
                  <th className="py-3 px-4">Rule ID & Type</th>
                  <th className="py-3 px-4">Property / Tenant</th>
                  <th className="py-3 px-4">Current → Revised</th>
                  <th className="py-3 px-4">Effective & Review Dates</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRules.map((rule) => {
                  const prop = properties.find((p) => p.id === rule.propertyId);
                  const ten = getTenantForTenancy(rule.tenancyId);
                  const tenancy = tenancies.find((t) => t.id === rule.tenancyId);
                  const unit = units.find((u) => u.id === tenancy?.unitId);
                  return (
                    <tr key={rule.id} className="hover:bg-canvas/50">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-ink">{rule.id}</div>
                        <div className="text-[11px] text-olive font-semibold capitalize">
                          {rule.ruleType.replace(/_/g, ' ')}
                        </div>
                        <div className="text-[10px] text-muted mt-0.5">
                          Updated {formatIndianDate(rule.updatedAt)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <div className="font-semibold text-ink">{ten?.name}</div>
                        <div className="text-muted">
                          {prop?.name.split('–')[0]} · {unit?.unitNumber}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <div className="text-muted line-through">{rule.currentValue}</div>
                        <div className="font-bold text-olive-dark mt-0.5">{rule.revisedValue}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <div>
                          Effective: <strong>{formatIndianDate(rule.effectiveDate)}</strong>
                        </div>
                        <div className="text-muted">
                          Review: {formatIndianDate(rule.reviewDate)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={rule.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {(rule.status === 'upcoming' || rule.status === 'active') && (
                            <>
                              <button
                                type="button"
                                onClick={() => setApplyTarget(rule)}
                                className="px-2.5 py-1 rounded-lg bg-olive text-white text-xs font-bold hover:bg-olive-dark"
                              >
                                Apply Rule
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingRule(rule);
                                  setOpenCreate(true);
                                }}
                                className="p-1.5 rounded-lg border border-border hover:bg-canvas"
                                title="Edit rule"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setCancelTarget(rule)}
                                className="p-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50"
                                title="Cancel rule"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: PROPERTY & TENANCY GST / REVIEW CONFIG */}
      {activeTab === 'gst-config' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Property-Level GST Eligibility */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!selectedProp) return;
              updatePropertyGstConfig(selectedProp.id, {
                gstApplicable: propGstApp,
                ownerEligibleForGst: propOwnerElig,
                propertyUsage: propUsage,
                gstRate: propGstApp ? propGstRate : 0,
                hsnSacCode: propSac,
                taxNote: propTaxNote,
              });
            }}
            className="bg-white border border-border rounded-2xl p-6 shadow-card space-y-4"
          >
            <div>
              <h2 className="text-base font-bold text-ink">1. Property-Level GST Eligibility</h2>
              <p className="text-xs text-muted">
                Configure tax rules per property based on usage and owner GST registration.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Select Property</label>
              <select
                value={selectedProp?.id || ''}
                onChange={(e) => syncPropForm(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Property Usage</label>
                <select
                  value={propUsage}
                  onChange={(e) => setPropUsage(e.target.value as PropertyUsageType)}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white"
                >
                  <option value="residential_dwelling">Residential Dwelling</option>
                  <option value="commercial">Commercial Premises</option>
                  <option value="mixed">Mixed Usage</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Owner GST Registered?</label>
                <select
                  value={propOwnerElig ? 'yes' : 'no'}
                  onChange={(e) => setPropOwnerElig(e.target.value === 'yes')}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white"
                >
                  <option value="no">No</option>
                  <option value="yes">Yes (Registered)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Apply GST by Default?</label>
                <select
                  value={propGstApp ? 'yes' : 'no'}
                  onChange={(e) => setPropGstApp(e.target.value === 'yes')}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white"
                >
                  <option value="no">No (Exempt / Manual Check)</option>
                  <option value="yes">Yes (Eligibility Verified)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Default GST Rate (%)</label>
                <input
                  type="number"
                  disabled={!propGstApp}
                  value={propGstApp ? propGstRate : 0}
                  onChange={(e) => setPropGstRate(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">SAC / HSN Code</label>
                <input
                  type="text"
                  value={propSac}
                  onChange={(e) => setPropSac(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Tax Rule Note</label>
              <textarea
                rows={2}
                value={propTaxNote}
                onChange={(e) => setPropTaxNote(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
            >
              Save Property GST Configuration
            </button>
          </form>

          {/* Tenancy-Level GST, Rent Increase & Review Date Config */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!selectedTenancy) return;
              updateTenancyBillingConfig(selectedTenancy.id, {
                gstApplicable: tenGstApp,
                gstRate: tenGstApp ? tenGstRate : 0,
                tenantGstin: tenGstin || undefined,
                billingCycle: 'monthly',
                rentIncreaseDate: tenIncDate,
                rentIncreaseType: tenIncType,
                rentIncreaseValue: tenIncVal,
                agreementReviewDate: tenRevDate,
                nextReviewDate: tenNextRevDate,
                autoApplyApprovedEscalations: true,
              });
            }}
            className="bg-white border border-border rounded-2xl p-6 shadow-card space-y-4"
          >
            <div>
              <h2 className="text-base font-bold text-ink">2. Tenancy Billing, Rent Increase & Review Dates</h2>
              <p className="text-xs text-muted">
                Configure tenant-specific GST, rent escalation schedule, and review dates.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Select Active Tenancy</label>
              <select
                value={selectedTenancy?.id || ''}
                onChange={(e) => syncTenancyForm(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white"
              >
                {activeTenancies.map((tcy) => {
                  const p = properties.find((pr) => pr.id === tcy.propertyId);
                  const u = units.find((un) => un.id === tcy.unitId);
                  const ten = getTenantForTenancy(tcy.id);
                  return (
                    <option key={tcy.id} value={tcy.id}>
                      {ten?.name} — {p?.name.split('–')[0]} ({u?.unitNumber})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Tenancy GST Applicable?</label>
                <select
                  value={tenGstApp ? 'yes' : 'no'}
                  onChange={(e) => {
                    const yes = e.target.value === 'yes';
                    setTenGstApp(yes);
                    if (yes && tenGstRate === 0) setTenGstRate(18);
                  }}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white"
                >
                  <option value="no">No (Exempt)</option>
                  <option value="yes">Yes</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">GST Rate (%)</label>
                <input
                  type="number"
                  disabled={!tenGstApp}
                  value={tenGstApp ? tenGstRate : 0}
                  onChange={(e) => setTenGstRate(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl disabled:opacity-50"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Tenant GSTIN (if registered business)</label>
                <input
                  type="text"
                  value={tenGstin}
                  onChange={(e) => setTenGstin(e.target.value)}
                  placeholder="Optional 15-character GSTIN"
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Rent Increase Date</label>
                <input
                  type="date"
                  value={tenIncDate}
                  onChange={(e) => setTenIncDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold mb-1">Mode</label>
                  <select
                    value={tenIncType}
                    onChange={(e) => setTenIncType(e.target.value as 'percentage' | 'fixed')}
                    className="w-full px-2.5 py-2.5 text-sm border border-border rounded-xl bg-white"
                  >
                    <option value="percentage">%</option>
                    <option value="fixed">₹</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Value</label>
                  <input
                    type="number"
                    value={tenIncVal}
                    onChange={(e) => setTenIncVal(Number(e.target.value))}
                    className="w-full px-2.5 py-2.5 text-sm border border-border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Agreement Review Date</label>
                <input
                  type="date"
                  value={tenRevDate}
                  onChange={(e) => setTenRevDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Next Review Date</label>
                <input
                  type="date"
                  value={tenNextRevDate}
                  onChange={(e) => setTenNextRevDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
            >
              Save Tenancy Billing & Review Dates
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: GST CALCULATOR */}
      {activeTab === 'calculator' && <GstCalculatorCard />}

      <EscalationRuleModal
        open={openCreate}
        onClose={() => {
          setOpenCreate(false);
          setEditingRule(null);
        }}
        editingRule={editingRule}
      />

      <ConfirmDialog
        open={Boolean(applyTarget)}
        onClose={() => setApplyTarget(null)}
        onConfirm={() => {
          if (applyTarget) applyEscalationRule(applyTarget.id);
        }}
        title={`Apply Escalation Rule ${applyTarget?.id || ''}?`}
        description={`This will update future billing terms to "${applyTarget?.revisedValue}" effective ${applyTarget?.effectiveDate} and notify the tenant. Historical invoices will NOT be modified.`}
        confirmLabel="Confirm & Apply"
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) cancelEscalationRule(cancelTarget.id, 'Cancelled by owner');
        }}
        title={`Cancel Escalation Rule ${cancelTarget?.id || ''}?`}
        description="The rule will be marked Cancelled and retained in audit history."
        confirmLabel="Cancel Rule"
        danger
      />
    </div>
  );
};
