import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatIndianDate } from '../../utils/format';
import { INITIAL_PROPERTIES } from '../../data/mockData';

export const AdminOrganizationsPage: React.FC = () => {
  const { allOrganizations, allUsers, allMemberships } = useAuth();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tenants & Landlords"
        title="Organizations"
        subtitle="Overview of registered landlord organisations and their membership counts."
      />

      <div className="bg-white border border-border rounded-2xl overflow-x-auto shadow-card">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-sage/60 text-[11px] font-bold uppercase text-muted">
              <th className="py-3 px-4">Organisation Name</th>
              <th className="py-3 px-4">Primary Owner</th>
              <th className="py-3 px-4">Registration Date</th>
              <th className="py-3 px-4">Properties</th>
              <th className="py-3 px-4">Members</th>
              <th className="py-3 px-4">Subscription Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {allOrganizations.map((org) => {
              const owner = allUsers.find((u) => u.id === org.ownerUserId);
              const propCount = INITIAL_PROPERTIES.filter((p) => p.orgId === org.id).length;
              const memCount = allMemberships.filter((m) => m.orgId === org.id).length;
              return (
                <tr key={org.id} className="hover:bg-canvas/50">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-ink">{org.name}</div>
                    <div className="text-xs text-muted">{org.city}, {org.state}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-semibold text-ink">{owner?.name || '—'}</td>
                  <td className="py-3.5 px-4 text-xs text-muted">{formatIndianDate(org.createdAt)}</td>
                  <td className="py-3.5 px-4 font-bold">{propCount}</td>
                  <td className="py-3.5 px-4 font-bold">{memCount}</td>
                  <td className="py-3.5 px-4"><StatusBadge status={org.subscriptionStatus} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
