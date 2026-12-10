import React from 'react';
import { BarChart3, Building2, TrendingUp, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { AdminGrowthChart } from '../../components/charts/PortalCharts';
import { ADMIN_PLATFORM_TREND } from '../../data/mockData';

export const AdminAnalyticsPage: React.FC = () => {
  const { allUsers, allOrganizations } = useAuth();
  const { allPropertiesCount, allUnitsCount } = useAppData();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Aggregate Telemetry"
        title="Platform Analytics"
        subtitle="Aggregate growth metrics only. One organisation's private rental ledger is never exposed to another."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Registered Users" value={allUsers.length} icon={Users} tone="olive" />
        <StatCard label="Organisations" value={allOrganizations.length} icon={Building2} />
        <StatCard label="Properties" value={allPropertiesCount} icon={BarChart3} />
        <StatCard label="Units" value={allUnitsCount} icon={TrendingUp} tone="olive" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <h2 className="text-sm font-bold text-ink mb-3">Platform Adoption Trend (Sample)</h2>
          <AdminGrowthChart data={ADMIN_PLATFORM_TREND} mode="growth" />
        </div>
        <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
          <h2 className="text-sm font-bold text-ink mb-3">Illustrative Subscription Revenue</h2>
          <AdminGrowthChart data={ADMIN_PLATFORM_TREND} mode="revenue" />
        </div>
      </div>
    </div>
  );
};
