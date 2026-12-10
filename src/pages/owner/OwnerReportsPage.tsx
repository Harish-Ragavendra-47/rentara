import React from 'react';
import { BarChart3, Download, ShieldCheck } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import {
  BuildingCollectionChart,
  IncomeVsExpenseChart,
  MonthlyCollectionChart,
} from '../../components/charts/PortalCharts';
import { MONTHLY_ANALYTICS_SERIES } from '../../data/mockData';
import { downloadCSV, formatINR } from '../../utils/format';
import { getTenancyDepositSummary } from '../../utils/calculations';

export const ReportsPage: React.FC = () => {
  const { currentMembership } = useAuth();
  const isOwner = currentMembership?.role === 'owner';
  const { properties, units, tenancies, invoices, deposits, expenses, getOutstandingForInvoice } =
    useAppData();

  const totalRentBilled = invoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalPending = invoices.reduce((s, i) => s + getOutstandingForInvoice(i.id), 0);
  const totalRentCollected = totalRentBilled - totalPending;
  const totalExpenses = isOwner
    ? expenses.filter((e) => e.approvalStatus === 'approved').reduce((s, e) => s + e.amount, 0)
    : 0;
  const depositsHeld = tenancies.reduce(
    (s, t) => s + getTenancyDepositSummary(t.id, deposits).refundableBalance,
    0
  );

  const buildingData = properties.map((p) => {
    const pInvs = invoices.filter((i) => i.propertyId === p.id && i.period === '2026-12');
    const billed = pInvs.reduce((s, i) => s + i.totalAmount, 0);
    const pending = pInvs.reduce((s, i) => s + getOutstandingForInvoice(i.id), 0);
    return {
      name: p.name.split('–')[0].trim(),
      collected: Math.max(0, billed - pending),
      pending,
    };
  });

  const handleExportSummary = () => {
    downloadCSV(
      'rentara_property_report.csv',
      ['Property', 'City', 'Units', 'Occupied', 'Dec Billed (INR)', 'Dec Pending (INR)'],
      properties.map((p) => {
        const pUnits = units.filter((u) => u.propertyId === p.id);
        const occ = pUnits.filter((u) => u.status === 'occupied').length;
        const pInvs = invoices.filter((i) => i.propertyId === p.id && i.period === '2026-12');
        const billed = pInvs.reduce((s, i) => s + i.totalAmount, 0);
        const pending = pInvs.reduce((s, i) => s + getOutstandingForInvoice(i.id), 0);
        return [p.name, p.city, pUnits.length, occ, billed, pending];
      })
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Financial & Occupancy Analytics"
        title={isOwner ? 'Reports & Analytics' : 'Assigned Property Reports'}
        subtitle="Rental income is reported separately from refundable security deposits."
        actions={
          <button
            type="button"
            onClick={handleExportSummary}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
          >
            <Download className="w-4 h-4" /> Export Portfolio CSV
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Rent Collected" value={formatINR(totalRentCollected)} subtext="All active periods" icon={BarChart3} tone="olive" />
        <StatCard label="Total Pending Dues" value={formatINR(totalPending)} subtext="Includes opening balances" icon={BarChart3} tone="warning" />
        {isOwner && (
          <StatCard label="Approved Expenses" value={formatINR(totalExpenses)} subtext="Operating costs" icon={BarChart3} />
        )}
        <StatCard label="Deposits Held (Separate)" value={formatINR(depositsHeld)} subtext="Excluded from rental income" icon={ShieldCheck} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <h2 className="text-sm font-bold text-ink mb-3">Building-wise Rent Performance (Dec 2026)</h2>
          <BuildingCollectionChart data={buildingData} />
        </div>
        {isOwner ? (
          <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
            <h2 className="text-sm font-bold text-ink mb-3">6-Month Income vs Expenses</h2>
            <IncomeVsExpenseChart data={MONTHLY_ANALYTICS_SERIES} />
          </div>
        ) : (
          <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
            <h2 className="text-sm font-bold text-ink mb-3">Monthly Collection Trend</h2>
            <MonthlyCollectionChart data={MONTHLY_ANALYTICS_SERIES} />
          </div>
        )}
      </div>
    </div>
  );
};
