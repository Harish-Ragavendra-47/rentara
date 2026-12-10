import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  FileText,
  Home,
  Receipt,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { RecordPaymentModal } from '../../components/modals/RecordPaymentModal';
import { formatINR, formatIndianDate } from '../../utils/format';

export const TenantDashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const {
    properties,
    units,
    tenancies,
    rentTerms,
    invoices,
    payments,
    agreements,
    tickets,
    escalationRules,
    getOutstandingForInvoice,
  } = useAppData();

  const [openReport, setOpenReport] = useState(false);

  const tenancy = tenancies[0];
  const property = properties.find((p) => p.id === tenancy?.propertyId);
  const unit = units.find((u) => u.id === tenancy?.unitId);
  const rentTerm = rentTerms.find((rt) => rt.tenancyId === tenancy?.id);
  const agreement = agreements[0];

  const monthlyRent = rentTerm?.amount ?? unit?.monthlyRent ?? 0;
  const totalPending = invoices.reduce((s, inv) => s + getOutstandingForInvoice(inv.id), 0);
  const currentInvoice = invoices.find((i) => i.period === '2026-12') || invoices[0];
  const currentDue = currentInvoice ? getOutstandingForInvoice(currentInvoice.id) : 0;
  const currentPaid = currentInvoice ? currentInvoice.totalAmount - currentDue : 0;
  const paidPercent = currentInvoice
    ? Math.round((currentPaid / Math.max(1, currentInvoice.totalAmount)) * 100)
    : 100;

  const verifiedPayments = payments.filter((p) => p.verificationStatus === 'verified' && !p.isReversal);
  const lastPayment = verifiedPayments[0];
  const gstApplicable = Boolean(
    tenancy?.billingConfig ? tenancy.billingConfig.gstApplicable : property?.gstConfig?.gstApplicable
  );
  const gstRate = gstApplicable
    ? tenancy?.billingConfig?.gstRate ?? property?.gstConfig?.gstRate ?? 0
    : 0;
  const currentBaseRent = currentInvoice?.amount ?? monthlyRent;
  const currentGstAmount = currentInvoice?.gstAmount ?? (gstApplicable ? Math.round((currentBaseRent * gstRate) / 100) : 0);
  const currentTotalPayable = currentInvoice?.totalAmount ?? currentBaseRent + currentGstAmount;
  const upcomingEscalations = escalationRules.filter(
    (r) => r.status === 'upcoming' || r.status === 'active'
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tenant Home"
        title={`${t('dashboard.goodMorning')}, ${currentUser?.name || 'Tenant'}`}
        subtitle={property && unit ? `${property.name} · Unit ${unit.unitNumber}` : 'Your rental overview'}
        actions={
          <button
            type="button"
            onClick={() => setOpenReport(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
          >
            <Wallet className="w-4 h-4" /> Report Offline Payment
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard
          label={t('sidebar.myProperty')}
          value={unit ? `Unit ${unit.unitNumber}` : '—'}
          subtext={property?.name}
          icon={Home}
          tone="olive"
        />
        <StatCard
          label="Monthly Rent"
          value={formatINR(monthlyRent)}
          subtext={`Due on ${rentTerm?.dueDay || 5}th of month`}
          icon={Wallet}
        />
        <StatCard
          label="Next Due Date"
          value={currentInvoice ? formatIndianDate(currentInvoice.dueDate) : '05 Jan 2027'}
          subtext={currentInvoice ? currentInvoice.invoiceNumber : 'No pending invoice'}
          icon={CalendarClock}
        />
        <StatCard
          label="Pending Balance"
          value={formatINR(totalPending)}
          subtext={totalPending > 0 ? 'Partial/unpaid balance' : 'All dues cleared'}
          icon={AlertCircle}
          tone={totalPending > 0 ? 'warning' : 'olive'}
        />
        <StatCard
          label="Agreement Expiry"
          value={agreement ? formatIndianDate(agreement.endDate) : '—'}
          subtext={agreement?.status.replace('_', ' ')}
          icon={FileText}
        />
        <StatCard
          label="Last Verified Payment"
          value={lastPayment ? formatINR(lastPayment.amount) : '—'}
          subtext={lastPayment ? `${formatIndianDate(lastPayment.receivedOn)} · ${lastPayment.method.toUpperCase()}` : 'No payments yet'}
          icon={Receipt}
          tone="olive"
        />
      </div>

      {/* Visual Rent Payment Status Card */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-olive">
              Current Billing Cycle ({currentInvoice?.period || '2026-12'})
            </div>
            <h2 className="text-lg font-bold text-ink mt-0.5">Rent Payment Status</h2>
          </div>
          {currentInvoice && <StatusBadge status={currentInvoice.status} />}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-4">
          <div className="p-4 rounded-xl bg-canvas border border-border">
            <div className="text-xs text-muted">Base Rent</div>
            <div className="text-xl font-black text-ink mt-1">{formatINR(currentBaseRent)}</div>
          </div>
          <div className="p-4 rounded-xl bg-canvas border border-border">
            <div className="text-xs text-muted">
              Applicable GST ({gstApplicable ? `${gstRate}%` : 'Exempt'})
            </div>
            <div className="text-xl font-black text-ink mt-1">{formatINR(currentGstAmount)}</div>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <div className="text-xs text-emerald-800">Total Payable / Paid</div>
            <div className="text-xl font-black text-emerald-800 mt-1">
              {formatINR(currentTotalPayable)} / {formatINR(currentPaid)}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
            <div className="text-xs text-amber-800">Remaining Pending</div>
            <div className="text-xl font-black text-amber-800 mt-1">{formatINR(currentDue)}</div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-muted">
            <span>{paidPercent}% settled</span>
            <span>Pay directly to landlord UPI/Bank, then report reference</span>
          </div>
          <div className="h-3 rounded-full bg-sage overflow-hidden border border-border">
            <div
              className="h-full bg-olive rounded-full transition-all"
              style={{ width: `${paidPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/tenant/receipts"
          className="bg-white border border-border rounded-2xl p-5 shadow-card hover:border-olive transition-colors flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-olive-soft text-olive-dark flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-ink">Payment Receipts</div>
            <div className="text-xs text-muted">{verifiedPayments.length} verified receipt(s)</div>
          </div>
        </Link>

        <Link
          to="/tenant/maintenance"
          className="bg-white border border-border rounded-2xl p-5 shadow-card hover:border-olive transition-colors flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-olive-soft text-olive-dark flex items-center justify-center">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-ink">Maintenance Requests</div>
            <div className="text-xs text-muted">{tickets.length} ticket(s) logged</div>
          </div>
        </Link>

        <Link
          to="/tenant/agreement"
          className="bg-white border border-border rounded-2xl p-5 shadow-card hover:border-olive transition-colors flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-olive-soft text-olive-dark flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-ink">My Agreement</div>
            <div className="text-xs text-muted">{agreement?.agreementNumber || 'View details'}</div>
          </div>
        </Link>
      </div>

      {/* Upcoming Rent Increases, Agreement Review Dates & Escalation Rules */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-ink">Escalation Rules, Rent Increases & Review Dates</h2>
            <p className="text-xs text-muted">
              Full visibility into active and upcoming billing changes configured for your tenancy.
            </p>
          </div>
          {tenancy?.billingConfig?.agreementReviewDate && (
            <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-olive-soft text-olive-dark">
              Agreement Review: {formatIndianDate(tenancy.billingConfig.agreementReviewDate)}
            </span>
          )}
        </div>

        {upcomingEscalations.length === 0 ? (
          <p className="text-xs text-muted">No upcoming rent or GST escalation rules scheduled.</p>
        ) : (
          <div className="divide-y divide-border">
            {upcomingEscalations.map((rule) => (
              <div
                key={rule.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-ink">{rule.id}</span>
                    <span className="text-olive font-semibold capitalize">
                      {rule.ruleType.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="text-muted mt-0.5">
                    Current: {rule.currentValue} → Revised: <strong className="text-ink">{rule.revisedValue}</strong>
                  </div>
                  {rule.notes && <div className="text-muted mt-0.5">{rule.notes}</div>}
                </div>
                <div className="sm:text-right space-y-1 shrink-0">
                  <div>
                    Effective: <strong>{formatIndianDate(rule.effectiveDate)}</strong> · Review:{' '}
                    <strong>{formatIndianDate(rule.reviewDate)}</strong>
                  </div>
                  <StatusBadge status={rule.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <RecordPaymentModal
        open={openReport}
        onClose={() => setOpenReport(false)}
        defaultTenancyId={tenancy?.id}
        asTenantReport
      />
    </div>
  );
};
