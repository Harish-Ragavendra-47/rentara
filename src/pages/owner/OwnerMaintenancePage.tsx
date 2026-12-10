import React, { useMemo, useState } from 'react';
import { Plus, Wrench } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { formatINR, formatIndianDate } from '../../utils/format';
import { MaintenanceTicket, TicketPriority, TicketStatus } from '../../types';

export const MaintenancePage: React.FC = () => {
  const { tickets, properties, units, tenants, createTicket, updateTicket } = useAppData();

  const [statusFilter, setStatusFilter] = useState('all');
  const [openCreate, setOpenCreate] = useState(false);
  const [selected, setSelected] = useState<MaintenanceTicket | null>(null);

  const [unitId, setUnitId] = useState(units[0]?.id || '');
  const [category, setCategory] = useState('Plumbing');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [description, setDescription] = useState('');
  const [estimatedCost, setEstimatedCost] = useState('');

  const [updateStatus, setUpdateStatus] = useState<TicketStatus>('in_progress');
  const [assignedTo, setAssignedTo] = useState('');
  const [note, setNote] = useState('');

  const filtered = useMemo(
    () => tickets.filter((t) => statusFilter === 'all' || t.status === statusFilter),
    [tickets, statusFilter]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const u = units.find((un) => un.id === (unitId || units[0]?.id));
    if (!u) return;
    createTicket({
      propertyId: u.propertyId,
      unitId: u.id,
      category,
      description,
      priority,
      estimatedCost: estimatedCost ? Number(estimatedCost) : undefined,
    });
    setDescription('');
    setEstimatedCost('');
    setOpenCreate(false);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    updateTicket(selected.id, {
      status: updateStatus,
      assignedTo: assignedTo || undefined,
      note: note || `Updated status to ${updateStatus}`,
    });
    setNote('');
    setSelected(null);
  };

  const columns: Column<MaintenanceTicket>[] = [
    {
      key: 'ticketNumber',
      header: 'Ticket #',
      render: (t) => (
        <div>
          <div className="font-bold text-ink">{t.ticketNumber}</div>
          <div className="text-[11px] text-muted">{formatIndianDate(t.createdAt)}</div>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Property / Unit / Tenant',
      render: (t) => {
        const p = properties.find((pr) => pr.id === t.propertyId);
        const u = units.find((un) => un.id === t.unitId);
        const ten = tenants.find((tn) => tn.id === t.tenantId);
        return (
          <div className="text-xs">
            <div className="font-semibold text-ink">
              {p?.name.split('–')[0]} · {u?.unitNumber}
            </div>
            <div className="text-muted">{ten?.name || 'Vacant unit maintenance'}</div>
          </div>
        );
      },
    },
    {
      key: 'issue',
      header: 'Issue & Category',
      render: (t) => (
        <div>
          <span className="text-xs font-bold text-olive-dark">{t.category}</span>
          <p className="text-xs text-muted line-clamp-1 max-w-xs">{t.description}</p>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (t) => <StatusBadge status={t.priority} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (t) => <StatusBadge status={t.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (t) => (
        <button
          type="button"
          onClick={() => {
            setSelected(t);
            setUpdateStatus(t.status);
            setAssignedTo(t.assignedTo || '');
          }}
          className="px-3 py-1 rounded-lg border border-border text-xs font-semibold hover:bg-canvas"
        >
          Manage
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Property Care"
        title="Maintenance Tickets"
        subtitle="Track repair requests, assign local plumbers/electricians, and log resolution updates."
        actions={
          <button
            type="button"
            onClick={() => setOpenCreate(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
          >
            <Plus className="w-4 h-4" /> Create Ticket
          </button>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyField={(t) => t.id}
        searchPlaceholder="Search ticket number, category, description..."
        searchFilter={(t, q) =>
          t.ticketNumber.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
        }
        headerRight={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold border border-border rounded-xl bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        }
      />

      {/* Create Ticket Modal */}
      <Modal open={openCreate} onClose={() => setOpenCreate(false)} title="Create Maintenance Ticket">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Property & Unit *</label>
            <select value={unitId} onChange={(e) => setUnitId(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
              {units.map((u) => {
                const p = properties.find((pr) => pr.id === u.propertyId);
                return (
                  <option key={u.id} value={u.id}>
                    {p?.name} · {u.unitNumber}
                  </option>
                );
              })}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Issue Category *</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
                <option>Plumbing</option>
                <option>Electrical</option>
                <option>Painting</option>
                <option>Carpentry</option>
                <option>Appliance / AC</option>
                <option>Common Area</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Priority *</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Estimated Cost (₹, optional)</label>
            <input type="number" value={estimatedCost} onChange={(e) => setEstimatedCost(e.target.value)} placeholder="e.g. 1200" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Issue Description *</label>
            <textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the repair required" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpenCreate(false)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold">Submit Ticket</button>
          </div>
        </form>
      </Modal>

      {/* Manage Ticket Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.ticketNumber} · ${selected.category}` : ''}
        subtitle={selected?.description}
        maxWidthClass="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-canvas p-3.5 rounded-xl border border-border">
              <div><span className="text-muted block">Priority</span><StatusBadge status={selected.priority} /></div>
              <div><span className="text-muted block">Current Status</span><StatusBadge status={selected.status} /></div>
              <div><span className="text-muted block">Est. Cost</span><strong>{selected.estimatedCost ? formatINR(selected.estimatedCost) : '—'}</strong></div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-2">Activity Timeline</h4>
              <div className="space-y-2 border-l-2 border-olive/30 pl-3">
                {selected.events.map((ev) => (
                  <div key={ev.id} className="text-xs">
                    <div className="font-bold text-ink">
                      {ev.actorName} ({ev.actorRole}) · <span className="text-muted font-normal">{ev.createdAt}</span>
                    </div>
                    <p className="text-muted mt-0.5">{ev.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleUpdate} className="space-y-3 pt-3 border-t border-border">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Update Status</label>
                  <select value={updateStatus} onChange={(e) => setUpdateStatus(e.target.value as TicketStatus)} className="w-full px-3 py-2 text-sm border border-border rounded-xl bg-white">
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Assign Technician / Contact</label>
                  <input type="text" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} placeholder="e.g. Suresh Plumber (+91 ...)" className="w-full px-3 py-2 text-sm border border-border rounded-xl" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Update Note</label>
                <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add inspection or completion note" className="w-full px-3 py-2 text-sm border border-border rounded-xl" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelected(null)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Close</button>
                <button type="submit" className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold">
                  <Wrench className="w-4 h-4" /> Save Update
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
};
