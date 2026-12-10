import React, { useMemo, useState } from 'react';
import { ShieldOff, UserCheck, UserX } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { User, UserRole } from '../../types';
import { formatIndianDate } from '../../utils/format';

interface AdminUsersPageProps {
  defaultRole?: UserRole | 'all';
  title?: string;
}

export const AdminUsersPage: React.FC<AdminUsersPageProps> = ({
  defaultRole = 'all',
  title = 'User Management',
}) => {
  const { allUsers, allMemberships, allOrganizations, setAllUsers } = useAuth();
  const { addToast } = useToast();
  const [roleFilter, setRoleFilter] = useState<string>(defaultRole);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  React.useEffect(() => {
    setRoleFilter(defaultRole);
  }, [defaultRole]);

  const filtered = useMemo(() => {
    return allUsers.filter((u) => {
      if (roleFilter === 'all') return true;
      return allMemberships.some((m) => m.userId === u.id && m.role === roleFilter);
    });
  }, [allUsers, allMemberships, roleFilter]);

  const toggleActive = (user: User) => {
    setAllUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, isActive: !u.isActive } : u))
    );
    addToast({
      type: user.isActive ? 'warning' : 'success',
      title: user.isActive ? 'Account deactivated' : 'Account activated',
      message: user.name,
    });
  };

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'User',
      sortable: true,
      sortValue: (u) => u.name,
      render: (u) => (
        <div>
          <div className="font-bold text-ink">{u.name}</div>
          <div className="text-xs text-muted">{u.email} · {u.phone}</div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Membership & Role',
      render: (u) => {
        const mem = allMemberships.find((m) => m.userId === u.id);
        const org = allOrganizations.find((o) => o.id === mem?.orgId);
        return (
          <div className="text-xs">
            <span className="font-bold capitalize text-olive-dark">{mem?.role || 'user'}</span>
            <div className="text-muted">{org?.name || 'Rentara Platform'}</div>
          </div>
        );
      },
    },
    {
      key: 'joined',
      header: 'Registered',
      render: (u) => <span className="text-xs text-muted">{formatIndianDate(u.createdAt)}</span>,
    },
    {
      key: 'status',
      header: 'Account Status',
      render: (u) => <StatusBadge status={u.isActive ? 'active' : 'revoked'} label={u.isActive ? 'Active' : 'Deactivated'} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (u) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedUser(u)}
            className="px-2.5 py-1 rounded-lg border border-border text-xs font-semibold hover:bg-canvas"
          >
            Profile
          </button>
          <button
            type="button"
            onClick={() => toggleActive(u)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
              u.isActive
                ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            {u.isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
            {u.isActive ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      ),
    },
  ];

  const selectedMem = selectedUser ? allMemberships.find((m) => m.userId === selectedUser.id) : null;
  const selectedOrg = selectedMem ? allOrganizations.find((o) => o.id === selectedMem.orgId) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Directory"
        title={title}
        subtitle="Manage platform accounts and membership statuses. Tenant identity documents are never exposed to platform admins by default."
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyField={(u) => u.id}
        searchPlaceholder="Search name, email, phone..."
        searchFilter={(u, q) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.phone.toLowerCase().includes(q)
        }
        headerRight={
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold border border-border rounded-xl bg-white"
          >
            <option value="all">All Roles</option>
            <option value="owner">Owners</option>
            <option value="manager">Property Managers</option>
            <option value="tenant">Tenants</option>
            <option value="admin">Admins</option>
          </select>
        }
      />

      <Modal
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title={selectedUser?.name || 'User Profile'}
      >
        {selectedUser && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm bg-canvas p-4 rounded-xl border border-border">
              <div><span className="text-xs text-muted block">Email</span><strong>{selectedUser.email}</strong></div>
              <div><span className="text-xs text-muted block">Phone</span><strong>{selectedUser.phone}</strong></div>
              <div><span className="text-xs text-muted block">Role</span><strong className="capitalize">{selectedMem?.role}</strong></div>
              <div><span className="text-xs text-muted block">Organisation</span><strong>{selectedOrg?.name || 'Platform'}</strong></div>
            </div>
            <div className="p-3 rounded-xl bg-olive-soft/60 border border-olive/20 flex items-start gap-2 text-xs text-olive-dark">
              <ShieldOff className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Privacy safeguard: Private tenant identity documents and private landlord files are withheld from admin views.</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
