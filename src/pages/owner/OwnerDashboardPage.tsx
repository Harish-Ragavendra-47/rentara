import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  DoorOpen,
  FilePlus2,
  Home,
  Plus,
  Receipt,
  ShieldCheck,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  BuildingCollectionChart,
  IncomeVsExpenseChart,
  MonthlyCollectionChart,
  OccupancyChart,
} from '../../components/charts/PortalCharts';
import { MONTHLY_ANALYTICS_SERIES } from '../../data/mockData';
import { formatINR, formatIndianDate } from '../../utils/format';
import { getTenancyDepositSummary } from '../../utils/calculations';
import { AddPropertyModal, AddTenantModal } from '../../components/modals/PropertyUnitModals';
import { RecordPaymentModal } from '../../components/modals/RecordPaymentModal';
import { UploadAgreementModal } from '../../components/modals/AgreementModals';

export const OwnerDashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const {
    properties,
    units,
    tenancies,
    invoices,
    payments,
    deposits,
    agreements,
    tickets,
    auditLogs,
    escalationRules,
    getTenantForTenancy,
    getOutstandingForInvoice,
    addExpense,
  } = useAppData();

  const [dateRange, setDateRange] = useState<'3m' | '6m'>('6m');
  const [openAddProp, setOpenAddProp] = useState(false);
  const [openAddTenant, setOpenAddTenant] = useState(false);
  const [openPayModal, setOpenPayModal] = useState(false);
  const [openUploadAgr, setOpenUploadAgr] = useState(false);
  const [openExpenseQuick, setOpenExpenseQuick] = useState(false);

  const occupiedUnits = units.filter((u) => u.status === 'occupied').length;
  const vacantUnits = units.filter((u) => u.status === 'vacant').length;

  const currentMonthInvoices = invoices.filter((i) => i.period === '2026-12');
  const totalMonthlyRent = currentMonthInvoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalPendingRent = invoices.reduce((s, inv) => s + getOutstandingForInvoice(inv.id), 0);
  const rentCollectedThisMonth = currentMonthInvoices.reduce(
    (s, inv) => s + (inv.totalAmount - getOutstandingForInvoice(inv.id)),
    0
  );

  // Security deposits held (strictly separated from rental income)
  const totalDepositsHeld = useMemo(() => {
    return tenancies.reduce((sum, tcy) => {
      return sum + getTenancyDepositSummary(tcy.id, deposits).refundableBalance;
    }, 0);
  }, [tenancies, deposits]);

  const chartSeries = dateRange === '3m' ? MONTHLY_ANALYTICS_SERIES.slice(-3) : MONTHLY_ANALYTICS_SERIES;

  const occupancyData = [
    { name: 'Occupied', value: occupiedUnits },
    { name: 'Vacant', value: vacantUnits },
    {
      name: 'Maintenance / Reserved',
      value: units.filter((u) => u.status === 'under_maintenance' || u.status === 'reserved').length,
    },
  ];

  const buildingCollectionData = properties.map((prop) => {
    const propInvs = currentMonthInvoices.filter((i) => i.propertyId === prop.id);
    const expected = propInvs.reduce((s, i) => s + i.totalAmount, 0);
    const pending = propInvs.reduce((s, i) => s + getOutstandingForInvoice(i.id), 0);
    return {
      name: prop.name.split('–')[0].trim(),
      collected: Math.max(0, expected - pending),
      pending,
    };
  });

  const expiringAgreements = agreements.filter(
    (a) => a.status === 'expiring_soon' || a.status === 'renewal_in_progress' || a.status === 'expired'
  );
  const pendingInvoices = invoices
    .map((inv) => ({ ...inv, outstanding: getOutstandingForInvoice(inv.id) }))
    .filter((inv) => inv.outstanding > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Owner Portfolio Overview"
        title={`${t('dashboard.goodMorning')}, ${currentUser?.name || 'Owner'}`}
        subtitle="Track monthly rent dues, agreement expiries, maintenance requests, and held deposits in one view."
        actions={
          <div className="flex items-center gap-2 bg-white border border-border rounded-xl p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setDateRange('3m')}
              className={`px-3 py-1.5 rounded-lg ${dateRange === '3m' ? 'bg-olive text-white' : 'text-muted'}`}
            >
              Last 3 Months
            </button>
            <button
              type="button"
              onClick={() => setDateRange('6m')}
              className={`px-3 py-1.5 rounded-lg ${dateRange === '6m' ? 'bg-olive text-white' : 'text-muted'}`}
            >
              Last 6 Months
            </button>
          </div>
        }
      />

      {/* 8 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label={t('dashboard.totalProperties')} value={properties.length} subtext="Tamil Nadu portfolio" icon={Building2} tone="olive" />
        <StatCard label={t('dashboard.totalUnits')} value={units.length} subtext="Across all buildings" icon={DoorOpen} />
        <StatCard label={t('dashboard.occupiedUnits')} value={occupiedUnits} subtext={`${Math.round((occupiedUnits / Math.max(1, units.length)) * 100)}% occupancy rate`} icon={Home} tone="olive" />
        <StatCard label={t('dashboard.vacantUnits')} value={vacantUnits} subtext="Ready for onboarding" icon={Users} />
        <StatCard label={t('dashboard.totalMonthlyRent')} value={formatINR(totalMonthlyRent)} subtext="December 2026 billed" icon={Receipt} />
        <StatCard label={t('dashboard.rentCollected')} value={formatINR(rentCollectedThisMonth)} subtext="Verified receipts this month" icon={CheckCircle2} tone="olive" />
        <StatCard label={t('dashboard.pendingRent')} value={formatINR(totalPendingRent)} subtext={`${pendingInvoices.length} invoice(s) with balance`} icon={AlertTriangle} tone={totalPendingRent > 0 ? 'warning' : 'olive'} />
        <StatCard label={t('dashboard.totalDepositsHeld')} value={formatINR(totalDepositsHeld)} subtext="Held funds (excluded from income)" icon={ShieldCheck} />
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-border rounded-2xl p-4 sm:p-5 shadow-card">
        <div className="text-xs font-extrabold uppercase tracking-wider text-muted mb-3">
          {t('dashboard.quickActions')}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <button
            type="button"
            onClick={() => setOpenAddProp(true)}
            className="flex items-center gap-2.5 p-3 rounded-xl border border-border hover:border-olive hover:bg-canvas text-left transition-colors"
          >
            <Plus className="w-4 h-4 text-olive shrink-0" />
            <span className="text-xs font-bold text-ink">{t('dashboard.addProperty')}</span>
          </button>
          <button
            type="button"
            onClick={() => setOpenAddTenant(true)}
            className="flex items-center gap-2.5 p-3 rounded-xl border border-border hover:border-olive hover:bg-canvas text-left transition-colors"
          >
            <Users className="w-4 h-4 text-olive shrink-0" />
            <span className="text-xs font-bold text-ink">{t('dashboard.addTenant')}</span>
          </button>
          <button
            type="button"
            onClick={() => setOpenPayModal(true)}
            className="flex items-center gap-2.5 p-3 rounded-xl border border-border hover:border-olive hover:bg-canvas text-left transition-colors"
          >
            <Wallet className="w-4 h-4 text-olive shrink-0" />
            <span className="text-xs font-bold text-ink">{t('dashboard.recordPayment')}</span>
          </button>
          <button
            type="button"
            onClick={() => setOpenUploadAgr(true)}
            className="flex items-center gap-2.5 p-3 rounded-xl border border-border hover:border-olive hover:bg-canvas text-left transition-colors"
          >
            <FilePlus2 className="w-4 h-4 text-olive shrink-0" />
            <span className="text-xs font-bold text-ink">{t('dashboard.uploadAgreement')}</span>
          </button>
          <button
            type="button"
            onClick={() => setOpenExpenseQuick(true)}
            className="flex items-center gap-2.5 p-3 rounded-xl border border-border hover:border-olive hover:bg-canvas text-left transition-colors col-span-2 sm:col-span-1"
          >
            <Wrench className="w-4 h-4 text-olive shrink-0" />
            <span className="text-xs font-bold text-ink">{t('dashboard.createExpense')}</span>
          </button>
        </div>
      </div>

      {/* 4 Interactive Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-ink">Monthly Rental Collection</h2>
            <span className="text-[11px] text-muted">Expected vs Collected</span>
          </div>
          <MonthlyCollectionChart data={chartSeries} />
        </div>

        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-ink">Income vs Expenses</h2>
            <span className="text-[11px] text-muted">Deposits excluded</span>
          </div>
          <IncomeVsExpenseChart data={chartSeries} />
        </div>

        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-ink">Property Occupancy</h2>
            <span className="text-[11px] text-muted">{units.length} total units</span>
          </div>
          <OccupancyChart data={occupancyData} />
        </div>

        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-ink">Building-wise Rent Collection</h2>
            <span className="text-[11px] text-muted">Dec 2026</span>
          </div>
          <BuildingCollectionChart data={buildingCollectionData} />
        </div>
      </div>

      {/* 6 Operational Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pending Rent Dues */}
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink">{t('dashboard.pendingDues')}</h2>
            <Link to="/owner/rent" className="text-xs font-bold text-olive hover:underline">
              View ledger →
            </Link>
          </div>
          <div className="divide-y divide-border">
            {pendingInvoices.slice(0, 4).map((inv) => {
              const unit = units.find((u) => u.id === inv.unitId);
              const tenant = getTenantForTenancy(inv.tenancyId);
              return (
                <div key={inv.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-ink">{tenant?.name}</div>
                    <div className="text-xs text-muted">
                      Unit {unit?.unitNumber} · {inv.period} · Due {formatIndianDate(inv.dueDate)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-extrabold text-amber-700">{formatINR(inv.outstanding)}</div>
                    <StatusBadge status={inv.status} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Agreement Expiries */}
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink">{t('dashboard.upcomingExpiries')}</h2>
            <Link to="/owner/agreements" className="text-xs font-bold text-olive hover:underline">
              Manage agreements →
            </Link>
          </div>
          <div className="divide-y divide-border">
            {expiringAgreements.length === 0 ? (
              <p className="text-xs text-muted py-6 text-center">No agreements expiring soon.</p>
            ) : (
              expiringAgreements.map((agr) => {
                const unit = units.find((u) => u.id === agr.unitId);
                const prop = properties.find((p) => p.id === agr.propertyId);
                const tenant = getTenantForTenancy(agr.tenancyId);
                return (
                  <div key={agr.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-ink">
                        {prop?.name.split('–')[0]} · {unit?.unitNumber}
                      </div>
                      <div className="text-xs text-muted">
                        {tenant?.name} · Ends {formatIndianDate(agr.endDate)}
                      </div>
                    </div>
                    <StatusBadge status={agr.status} />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Payments */}
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink">{t('dashboard.recentPayments')}</h2>
            <Link to="/owner/payments" className="text-xs font-bold text-olive hover:underline">
              All payments →
            </Link>
          </div>
          <div className="divide-y divide-border">
            {payments.slice(0, 4).map((p) => {
              const unit = units.find((u) => u.id === p.unitId);
              const tenant = getTenantForTenancy(p.tenancyId);
              return (
                <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-ink">{tenant?.name}</div>
                    <div className="text-xs text-muted">
                      Unit {unit?.unitNumber} · {p.method.toUpperCase()} · {formatIndianDate(p.receivedOn)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-extrabold text-ink">{formatINR(p.amount)}</div>
                    <StatusBadge status={p.verificationStatus} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Maintenance Requests */}
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink">{t('dashboard.recentMaintenance')}</h2>
            <Link to="/owner/maintenance" className="text-xs font-bold text-olive hover:underline">
              All tickets →
            </Link>
          </div>
          <div className="divide-y divide-border">
            {tickets.slice(0, 4).map((tkt) => {
              const unit = units.find((u) => u.id === tkt.unitId);
              return (
                <div key={tkt.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-ink">
                      {tkt.ticketNumber} · {tkt.category}
                    </div>
                    <div className="text-xs text-muted line-clamp-1">
                      Unit {unit?.unitNumber} — {tkt.description}
                    </div>
                  </div>
                  <StatusBadge status={tkt.status} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Property Overview */}
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink">{t('dashboard.propertyOverview')}</h2>
            <Link to="/owner/properties" className="text-xs font-bold text-olive hover:underline">
              View properties →
            </Link>
          </div>
          <div className="space-y-3">
            {properties.map((p) => {
              const pUnits = units.filter((u) => u.propertyId === p.id);
              const occ = pUnits.filter((u) => u.status === 'occupied').length;
              return (
                <div key={p.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-canvas border border-border">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={p.imageUrl} alt={p.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-ink truncate">{p.name}</div>
                      <div className="text-xs text-muted">{p.city}, {p.state}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-extrabold text-olive-dark">
                      {occ} / {pUnits.length} occupied
                    </div>
                    <div className="text-[11px] text-muted">{p.type}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink">{t('dashboard.recentActivity')}</h2>
            <Link to="/owner/settings" className="text-xs font-bold text-olive hover:underline">
              Audit log →
            </Link>
          </div>
          <div className="divide-y divide-border">
            {auditLogs.slice(0, 4).map((log) => (
              <div key={log.id} className="py-2.5 flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-ink">
                    {log.actorName} · <span className="text-olive">{log.action}</span>
                  </div>
                  <div className="text-xs text-muted mt-0.5">{log.afterSummary || log.resource}</div>
                </div>
                <span className="text-[11px] text-muted whitespace-nowrap">
                  {formatIndianDate(log.timestamp.slice(0, 10))}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Escalation Rules & Upcoming Rent / Review Dates */}
      <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-ink">Escalation Rules, GST & Upcoming Review Dates</h2>
            <p className="text-xs text-muted">
              Track scheduled rent increases, agreement review dates, and GST configuration changes.
            </p>
          </div>
          <Link to="/owner/escalations" className="text-xs font-bold text-olive hover:underline shrink-0">
            Manage rules & GST calculator →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {escalationRules
            .filter((r) => r.status === 'upcoming' || r.status === 'active')
            .slice(0, 3)
            .map((rule) => {
              const ten = getTenantForTenancy(rule.tenancyId);
              const prop = properties.find((p) => p.id === rule.propertyId);
              return (
                <div key={rule.id} className="p-4 rounded-xl bg-canvas border border-border space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-olive-dark">{rule.id}</span>
                    <StatusBadge status={rule.status} />
                  </div>
                  <div className="text-sm font-bold text-ink">{ten?.name}</div>
                  <div className="text-xs text-muted">{prop?.name}</div>
                  <div className="text-xs font-semibold text-olive-dark">{rule.revisedValue}</div>
                  <div className="text-[11px] text-muted pt-1 border-t border-border">
                    Effective: <strong>{formatIndianDate(rule.effectiveDate)}</strong> · Review:{' '}
                    {formatIndianDate(rule.reviewDate)}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Modals */}
      <AddPropertyModal open={openAddProp} onClose={() => setOpenAddProp(false)} />
      <AddTenantModal open={openAddTenant} onClose={() => setOpenAddTenant(false)} />
      <RecordPaymentModal open={openPayModal} onClose={() => setOpenPayModal(false)} />
      <UploadAgreementModal open={openUploadAgr} onClose={() => setOpenUploadAgr(false)} />

      {openExpenseQuick && (
        <QuickExpenseModal
          onClose={() => setOpenExpenseQuick(false)}
          properties={properties}
          onSave={(data) => {
            addExpense(data);
            setOpenExpenseQuick(false);
          }}
        />
      )}
    </div>
  );
};

const QuickExpenseModal: React.FC<{
  onClose: () => void;
  properties: { id: string; name: string }[];
  onSave: (d: {
    propertyId: string;
    category: 'maintenance' | 'repairs' | 'cleaning' | 'utilities' | 'property_tax' | 'other';
    amount: number;
    date: string;
    description: string;
  }) => void;
}> = ({ onClose, properties, onSave }) => {
  const [propertyId, setPropertyId] = useState(properties[0]?.id || '');
  const [category, setCategory] = useState<'maintenance' | 'repairs' | 'cleaning' | 'utilities' | 'property_tax' | 'other'>('repairs');
  const [amount, setAmount] = useState(1500);
  const [date, setDate] = useState('2026-12-10');
  const [description, setDescription] = useState('');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest/60 p-4">
      <div className="bg-white rounded-2xl border border-border max-w-md w-full p-6 space-y-4">
        <h3 className="text-lg font-bold">Record Property Expense</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave({ propertyId, category, amount, date, description });
          }}
          className="space-y-3"
        >
          <div>
            <label className="block text-xs font-bold mb-1">Property</label>
            <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="w-full px-3 py-2 text-sm border border-border rounded-xl bg-white">
              {properties.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as any)} className="w-full px-3 py-2 text-sm border border-border rounded-xl bg-white">
                <option value="maintenance">Maintenance</option>
                <option value="repairs">Repairs</option>
                <option value="cleaning">Cleaning</option>
                <option value="utilities">Utilities</option>
                <option value="property_tax">Property Tax</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Amount (₹)</label>
              <input type="number" required value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-border rounded-xl" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Date</label>
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 text-sm border border-border rounded-xl" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Description</label>
            <input type="text" required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Gate light repair" className="w-full px-3 py-2 text-sm border border-border rounded-xl" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-olive text-white text-sm font-bold">Save Expense</button>
          </div>
        </form>
      </div>
    </div>
  );
};
