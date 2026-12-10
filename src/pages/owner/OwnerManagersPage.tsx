import React, { useState } from 'react';
import { Plus, ShieldAlert, UserCog, UserX } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatIndianDate } from '../../utils/format';
import { ManagerPermissions, Membership } from '../../types';

export const OwnerManagersPage: React.FC = () => {
  const { currentOrganization, allUsers, allMemberships } = useAuth();
  const { properties, assignments, auditLogs, inviteManager, updateManagerPermissions, revokeManager } =
    useAppData();

  const [openInvite, setOpenInvite] = useState(false);
  const [editingMember, setEditingMember] = useState<Membership | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<Membership | null>(null);

  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePhone, setInvitePhone] = useState('');
  const [selectedPropIds, setSelectedPropIds] = useState<string[]>(
    properties[0]?.id ? [properties[0].id] : []
  );
  const [perms, setPerms] = useState<ManagerPermissions>({
    canInviteTenants: true,
    canEditTenants: true,
    canRecordPayments: true,
    canUpdateMaintenance: true,
    canUploadDocuments: true,
  });

  const managerMemberships = allMemberships.filter(
    (m) => m.orgId === currentOrganization?.id && m.role === 'manager'
  );

  const toggleProp = (id: string, list: string[], setter: (next: string[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    inviteManager({
      name: inviteName,
      email: inviteEmail,
      phone: invitePhone,
      propertyIds: selectedPropIds,
      permissions: perms,
    });
    setInviteName('');
    setInviteEmail('');
    setInvitePhone('');
    setOpenInvite(false);
  };

  const managerLogs = auditLogs.filter((l) => l.actorRole === 'manager');

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Team Delegation"
        title="Property Managers"
        subtitle="Managers only see properties explicitly assigned to them and cannot delete properties, reverse payments, or refund deposits."
        actions={
          <button
            type="button"
            onClick={() => setOpenInvite(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
          >
            <Plus className="w-4 h-4" /> Invite Manager
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {managerMemberships.map((mem) => {
          const user = allUsers.find((u) => u.id === mem.userId);
          const assignedProps = assignments
            .filter((a) => a.membershipId === mem.id)
            .map((a) => properties.find((p) => p.id === a.propertyId))
            .filter(Boolean);

          return (
            <div key={mem.id} className="bg-white border border-border rounded-2xl p-5 shadow-card space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-ink">{user?.name || 'Manager'}</h3>
                    <StatusBadge status={mem.status} />
                  </div>
                  <p className="text-xs text-muted mt-0.5">
                    {user?.email} · {user?.phone}
                  </p>
                </div>
                {mem.status === 'active' && (
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMember(mem);
                        setPerms(
                          mem.permissions || {
                            canInviteTenants: true,
                            canEditTenants: true,
                            canRecordPayments: true,
                            canUpdateMaintenance: true,
                            canUploadDocuments: true,
                          }
                        );
                        setSelectedPropIds(
                          assignments.filter((a) => a.membershipId === mem.id).map((a) => a.propertyId)
                        );
                      }}
                      className="px-3 py-1.5 rounded-lg border border-border text-xs font-semibold hover:bg-canvas"
                    >
                      Configure
                    </button>
                    <button
                      type="button"
                      onClick={() => setRevokeTarget(mem)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50"
                    >
                      <UserX className="w-3.5 h-3.5" /> Revoke
                    </button>
                  </div>
                )}
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5">
                  Assigned Properties ({assignedProps.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {assignedProps.length === 0 ? (
                    <span className="text-xs text-muted">No properties assigned</span>
                  ) : (
                    assignedProps.map((p) => (
                      <span
                        key={p!.id}
                        className="px-2.5 py-1 rounded-lg bg-olive-soft text-olive-dark text-xs font-semibold"
                      >
                        {p!.name}
                      </span>
                    ))
                  )}
                </div>
              </div>

              {mem.permissions && (
                <div className="pt-3 border-t border-border grid grid-cols-2 gap-2 text-xs text-muted">
                  <div>Record Payments: <strong>{mem.permissions.canRecordPayments ? 'Yes' : 'No'}</strong></div>
                  <div>Invite Tenants: <strong>{mem.permissions.canInviteTenants ? 'Yes' : 'No'}</strong></div>
                  <div>Update Maintenance: <strong>{mem.permissions.canUpdateMaintenance ? 'Yes' : 'No'}</strong></div>
                  <div>Upload Documents: <strong>{mem.permissions.canUploadDocuments ? 'Yes' : 'No'}</strong></div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Manager Activity Log */}
      <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
        <div className="flex items-center gap-2 mb-3">
          <UserCog className="w-4 h-4 text-olive" />
          <h2 className="text-base font-bold text-ink">Manager Activity Log</h2>
        </div>
        {managerLogs.length === 0 ? (
          <p className="text-xs text-muted">No manager actions logged yet.</p>
        ) : (
          <div className="divide-y divide-border text-xs">
            {managerLogs.map((l) => (
              <div key={l.id} className="py-2.5 flex items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-ink">{l.actorName}</span> ·{' '}
                  <span className="font-semibold text-olive">{l.action}</span>
                  <div className="text-muted mt-0.5">{l.afterSummary}</div>
                </div>
                <span className="text-muted whitespace-nowrap">{formatIndianDate(l.timestamp.slice(0, 10))}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Invite Manager Modal */}
      <Modal open={openInvite} onClose={() => setOpenInvite(false)} title="Invite Property Manager">
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Full Name *</label>
            <input type="text" required value={inviteName} onChange={(e) => setInviteName(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Email *</label>
              <input type="email" required value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Phone *</label>
              <input type="tel" required value={invitePhone} onChange={(e) => setInvitePhone(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">Assign Properties</label>
            <div className="space-y-1.5 border border-border rounded-xl p-3">
              {properties.map((p) => (
                <label key={p.id} className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedPropIds.includes(p.id)}
                    onChange={() => toggleProp(p.id, selectedPropIds, setSelectedPropIds)}
                  />
                  <span>{p.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpenInvite(false)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold">Send Manager Invite</button>
          </div>
        </form>
      </Modal>

      {/* Configure Manager Modal */}
      <Modal
        open={Boolean(editingMember)}
        onClose={() => setEditingMember(null)}
        title="Configure Manager Access"
      >
        {editingMember && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold mb-1.5">Assigned Properties</label>
              <div className="space-y-1.5 border border-border rounded-xl p-3">
                {properties.map((p) => (
                  <label key={p.id} className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedPropIds.includes(p.id)}
                      onChange={() => toggleProp(p.id, selectedPropIds, setSelectedPropIds)}
                    />
                    <span>{p.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">Permissions</label>
              <div className="space-y-2 border border-border rounded-xl p-3 text-xs">
                {(
                  [
                    ['canRecordPayments', 'Record manual UPI/cash/bank payments'],
                    ['canInviteTenants', 'Add and invite tenants on assigned units'],
                    ['canEditTenants', 'Update tenant contact details'],
                    ['canUpdateMaintenance', 'Create & update maintenance tickets'],
                    ['canUploadDocuments', 'Upload property/tenancy documents'],
                  ] as [keyof ManagerPermissions, string][]
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={perms[key]}
                      onChange={(e) => setPerms((prev) => ({ ...prev, [key]: e.target.checked }))}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-[11px] text-amber-900">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Managers can never delete properties, reverse payments, refund deposits, or view unassigned buildings.</span>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingMember(null)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  updateManagerPermissions(editingMember.id, perms, selectedPropIds);
                  setEditingMember(null);
                }}
                className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold"
              >
                Save Permissions
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        onConfirm={() => {
          if (revokeTarget) revokeManager(revokeTarget.id);
        }}
        title="Revoke Manager Access?"
        description="Removing a manager terminates their access and active sessions immediately."
        confirmLabel="Revoke Access"
        danger
      />
    </div>
  );
};
