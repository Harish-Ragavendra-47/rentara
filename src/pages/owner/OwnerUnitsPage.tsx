import React, { useMemo, useState } from 'react';
import { DoorOpen, Edit3, Plus } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { AddUnitModal } from '../../components/modals/PropertyUnitModals';
import { formatINR } from '../../utils/format';
import { Unit, UnitStatus } from '../../types';

export const UnitsPage: React.FC = () => {
  const { currentMembership } = useAuth();
  const isOwner = currentMembership?.role === 'owner';
  const { units, properties, getTenancyForUnit, getTenantForTenancy, updateUnit } = useAppData();

  const [propertyFilter, setPropertyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [openAdd, setOpenAdd] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);

  const filtered = useMemo(() => {
    return units.filter((u) => {
      const okProp = propertyFilter === 'all' || u.propertyId === propertyFilter;
      const okStatus = statusFilter === 'all' || u.status === statusFilter;
      return okProp && okStatus;
    });
  }, [units, propertyFilter, statusFilter]);

  const columns: Column<Unit>[] = [
    {
      key: 'unitNumber',
      header: 'Unit Number',
      sortable: true,
      sortValue: (u) => u.unitNumber,
      render: (u) => <span className="font-bold text-ink">{u.unitNumber}</span>,
    },
    {
      key: 'property',
      header: 'Property',
      render: (u) => {
        const p = properties.find((pr) => pr.id === u.propertyId);
        return <span className="text-xs font-medium text-ink">{p?.name || '—'}</span>;
      },
    },
    {
      key: 'floor',
      header: 'Floor / Type',
      render: (u) => (
        <span className="text-xs text-muted">
          {u.floor} · {u.unitType} ({u.bedrooms} BR)
        </span>
      ),
    },
    {
      key: 'rent',
      header: 'Monthly Rent',
      sortable: true,
      sortValue: (u) => u.monthlyRent,
      render: (u) => <span className="font-bold text-ink">{formatINR(u.monthlyRent)}</span>,
    },
    {
      key: 'status',
      header: 'Occupancy Status',
      render: (u) => <StatusBadge status={u.status} />,
    },
    {
      key: 'tenant',
      header: 'Current Tenant',
      render: (u) => {
        const tcy = getTenancyForUnit(u.id);
        const tenant = tcy ? getTenantForTenancy(tcy.id) : undefined;
        return tenant ? (
          <span className="text-xs font-semibold text-olive-dark">{tenant.name}</span>
        ) : (
          <span className="text-xs text-muted">—</span>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (u) =>
        isOwner ? (
          <button
            type="button"
            onClick={() => setEditingUnit(u)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border text-xs font-semibold hover:bg-canvas"
          >
            <Edit3 className="w-3 h-3" /> Edit
          </button>
        ) : (
          <span className="text-[11px] text-muted">View only</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Unit Inventory"
        title="Rental Units"
        subtitle="Each unit supports at most one active tenancy at a time to prevent overlapping occupants."
        actions={
          isOwner ? (
            <button
              type="button"
              onClick={() => setOpenAdd(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
            >
              <Plus className="w-4 h-4" /> Add Unit
            </button>
          ) : undefined
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyField={(u) => u.id}
        searchPlaceholder="Search unit number, floor, type..."
        searchFilter={(u, q) =>
          u.unitNumber.toLowerCase().includes(q) ||
          u.floor.toLowerCase().includes(q) ||
          u.unitType.toLowerCase().includes(q)
        }
        headerRight={
          <div className="flex flex-wrap gap-2">
            <select
              value={propertyFilter}
              onChange={(e) => setPropertyFilter(e.target.value)}
              className="px-3 py-2 text-xs font-semibold border border-border rounded-xl bg-white"
            >
              <option value="all">All Properties</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs font-semibold border border-border rounded-xl bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="occupied">Occupied</option>
              <option value="vacant">Vacant</option>
              <option value="reserved">Reserved</option>
              <option value="under_maintenance">Under Maintenance</option>
            </select>
          </div>
        }
      />

      <AddUnitModal open={openAdd} onClose={() => setOpenAdd(false)} />

      {editingUnit && (
        <Modal open={Boolean(editingUnit)} onClose={() => setEditingUnit(null)} title={`Edit Unit ${editingUnit.unitNumber}`}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              updateUnit(editingUnit.id, {
                monthlyRent: Number(fd.get('monthlyRent')),
                floor: String(fd.get('floor')),
                status: fd.get('status') as UnitStatus,
              });
              setEditingUnit(null);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold mb-1">Floor</label>
              <input name="floor" defaultValue={editingUnit.floor} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Monthly Rent (₹)</label>
              <input name="monthlyRent" type="number" defaultValue={editingUnit.monthlyRent} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Occupancy Status</label>
              <select name="status" defaultValue={editingUnit.status} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
                <option value="occupied">Occupied</option>
                <option value="vacant">Vacant</option>
                <option value="reserved">Reserved</option>
                <option value="under_maintenance">Under Maintenance</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingUnit(null)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold">Save Changes</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
