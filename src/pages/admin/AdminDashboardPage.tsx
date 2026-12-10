import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Building2,
  CreditCard,
  DoorOpen,
  LifeBuoy,
  TrendingUp,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { AdminGrowthChart, OccupancyChart } from '../../components/charts/PortalCharts';
import { ADMIN_PLATFORM_TREND } from '../../data/mockData';
import { formatINR, formatIndianDate } from '../../utils/format';

export const AdminDashboardPage: React.FC = () => {
  const { allUsers, allMemberships, allOrganizations } = useAuth();
  const {
    allPropertiesCount,
    allUnitsCount,
    platformTransactions,
    supportTickets,
    auditLogs,
    plans,
  } = useAppData();

  const ownersCount = allMemberships.filter((m) => m.role === 'owner').length;
  const managersCount = allMemberships.filter((m) => m.role === 'manager').length;
  const tenantsCount = allMemberships.filter((m) => m.role === 'tenant').length;
  const activeSubs = allOrganizations.filter((o) => o.subscriptionStatus === 'active').length;
  const sampleRevenue = platformTransactions
    .filter((t) => t.status === 'paid')
    .reduce((s, t) => s + t.amount, 0);

  const roleDist = [
    { name: 'Owners', value: ownersCount },
    { name: 'Managers', value: managersCount },
    { name: 'Tenants', value: tenantsCount },
    { name: 'Admins', value: allMemberships.filter((m) => m.role === 'admin').length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Rentara Platform Operations"
        title="Platform Admin Dashboard"
        subtitle="Aggregate platform health, organisations, support requests, and illustrative subscription metrics. Private tenant documents remain inaccessible by default."
      />

      {/* 9 Platform KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total Users" value={allUsers.length} icon={Users} tone="olive" />
        <StatCard label="Total Organizations" value={allOrganizations.length} icon={Building2} />
        <StatCard label="Total Owners" value={ownersCount} icon={UserCheck} />
        <StatCard label="Total Tenants" value={tenantsCount} icon={Users} />
        <StatCard label="Total Property Managers" value={managersCount} icon={UserCog} />
        <StatCard label="Registered Properties" value={allPropertiesCount} icon={Building2} tone="olive" />
        <StatCard label="Total Units" value={allUnitsCount} icon={DoorOpen} />
        <StatCard label="Active Subscriptions" value={activeSubs} icon={TrendingUp} tone="olive" />
        <StatCard
          label="Platform Revenue (Sample)"
          value={formatINR(sampleRevenue)}
          subtext="Illustrative subscription totals only"
          icon={CreditCard}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card lg:col-span-1">
          <h2 className="text-sm font-bold text-ink mb-3">User, Org & Property Growth</h2>
          <AdminGrowthChart data={ADMIN_PLATFORM_TREND} mode="growth" />
        </div>
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card lg:col-span-1">
          <h2 className="text-sm font-bold text-ink mb-3">Monthly Subscription Revenue (Sample)</h2>
          <AdminGrowthChart data={ADMIN_PLATFORM_TREND} mode="revenue" />
        </div>
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card lg:col-span-1">
          <h2 className="text-sm font-bold text-ink mb-3">User Role Distribution</h2>
          <OccupancyChart data={roleDist} />
        </div>
      </div>

      {/* Operational Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-ink">Recent Registrations</h2>
            <Link to="/admin/users" className="text-xs font-bold text-olive hover:underline">
              All users →
            </Link>
          </div>
          <div className="divide-y divide-border text-xs">
            {allUsers.slice(0, 5).map((u) => {
              const mem = allMemberships.find((m) => m.userId === u.id);
              return (
                <div key={u.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-ink">{u.name}</div>
                    <div className="text-muted">{u.email} · Joined {formatIndianDate(u.createdAt)}</div>
                  </div>
                  <StatusBadge status={mem?.role || 'user'} label={mem?.role || 'user'} />
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-ink">Pending Support Tickets</h2>
            <Link to="/admin/support" className="text-xs font-bold text-olive hover:underline">
              Support queue →
            </Link>
          </div>
          <div className="divide-y divide-border text-xs">
            {supportTickets.map((tkt) => (
              <div key={tkt.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-ink">
                    {tkt.ticketNumber} · {tkt.orgName}
                  </div>
                  <div className="text-muted">{tkt.subject}</div>
                </div>
                <StatusBadge status={tkt.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-olive" />
              <h2 className="text-base font-bold text-ink">Recent Platform Activities</h2>
            </div>
            <Link to="/admin/audit-logs" className="text-xs font-bold text-olive hover:underline">
              Audit logs →
            </Link>
          </div>
          <div className="divide-y divide-border text-xs">
            {auditLogs.slice(0, 4).map((l) => (
              <div key={l.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-ink">{l.actorName} · {l.action}</div>
                  <div className="text-muted">{l.afterSummary}</div>
                </div>
                <span className="text-muted">{formatIndianDate(l.timestamp.slice(0, 10))}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <LifeBuoy className="w-4 h-4 text-olive" />
              <h2 className="text-base font-bold text-ink">Subscription Plans Overview</h2>
            </div>
            <Link to="/admin/subscriptions" className="text-xs font-bold text-olive hover:underline">
              Configure →
            </Link>
          </div>
          <div className="divide-y divide-border text-xs">
            {plans.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-ink">{p.name}</div>
                  <div className="text-muted">
                    Properties: {p.propertyLimit} · Units: {p.unitLimit}
                  </div>
                </div>
                <span className="font-extrabold text-olive-dark">
                  {p.monthlyPriceInr === 0 ? 'Free' : `${formatINR(p.monthlyPriceInr)}/mo`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
