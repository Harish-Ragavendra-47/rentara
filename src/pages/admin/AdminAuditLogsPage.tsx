import React, { useMemo, useState } from 'react';
import { useAppData } from '../../contexts/AppDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { AuditLog } from '../../types';
import { formatDateTime } from '../../utils/format';

export const AdminAuditLogsPage: React.FC = () => {
  const { auditLogs } = useAppData();
  const { allOrganizations } = useAuth();
  const [roleFilter, setRoleFilter] = useState('all');
  const [selected, setSelected] = useState<AuditLog | null>(null);

  const filtered = useMemo(
    () => auditLogs.filter((l) => roleFilter === 'all' || l.actorRole === roleFilter),
    [auditLogs, roleFilter]
  );

  const columns: Column<AuditLog>[] = [
    {
      key: 'actor',
      header: 'Actor / Role',
      render: (l) => (
        <div className="text-xs">
          <div className="font-bold text-ink">{l.actorName}</div>
          <div className="text-muted capitalize">{l.actorRole}</div>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (l) => <span className="font-mono text-xs font-bold text-olive-dark">{l.action}</span>,
    },
    {
      key: 'resource',
      header: 'Resource',
      render: (l) => <span className="text-xs text-ink">{l.resource}</span>,
    },
    {
      key: 'org',
      header: 'Organisation',
      render: (l) => {
        const org = allOrganizations.find((o) => o.id === l.orgId);
        return <span className="text-xs text-muted">{org?.name || l.orgId}</span>;
      },
    },
    {
      key: 'timestamp',
      header: 'Timestamp',
      sortable: true,
      sortValue: (l) => l.timestamp,
      render: (l) => <span className="text-xs text-muted">{formatDateTime(l.timestamp)}</span>,
    },
    {
      key: 'result',
      header: 'Result',
      render: (l) => (
        <StatusBadge status={l.result === 'success' ? 'verified' : 'rejected'} label={l.result} />
      ),
    },
    {
      key: 'view',
      header: 'Details',
      className: 'text-right',
      render: (l) => (
        <button
          type="button"
          onClick={() => setSelected(l)}
          className="px-2.5 py-1 rounded-lg border border-border text-xs font-semibold hover:bg-canvas"
        >
          Inspect
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Security & Compliance"
        title="Audit Logs"
        subtitle="Append-only event log across platform actions without exposing personal identity documents."
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyField={(l) => l.id}
        searchPlaceholder="Search action, actor, resource..."
        searchFilter={(l, q) =>
          l.action.toLowerCase().includes(q) ||
          l.actorName.toLowerCase().includes(q) ||
          l.resource.toLowerCase().includes(q)
        }
        headerRight={
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold border border-border rounded-xl bg-white"
          >
            <option value="all">All Roles</option>
            <option value="owner">Owner</option>
            <option value="manager">Manager</option>
            <option value="tenant">Tenant</option>
            <option value="admin">Admin</option>
          </select>
        }
      />

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Audit Event Details">
        {selected && (
          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-canvas border border-border space-y-1.5">
              <div><strong>Actor:</strong> {selected.actorName} ({selected.actorRole})</div>
              <div><strong>Action:</strong> {selected.action}</div>
              <div><strong>Resource:</strong> {selected.resource} ({selected.resourceId})</div>
              <div><strong>Timestamp:</strong> {formatDateTime(selected.timestamp)}</div>
            </div>
            {selected.beforeSummary && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <strong>Before:</strong> {selected.beforeSummary}
              </div>
            )}
            {selected.afterSummary && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <strong>After:</strong> {selected.afterSummary}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
