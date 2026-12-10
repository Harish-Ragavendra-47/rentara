import React, { useState } from 'react';
import { Plus, Upload, Wrench } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { formatIndianDate } from '../../utils/format';
import { TicketPriority } from '../../types';

export const TenantMaintenancePage: React.FC = () => {
  const { tickets, units, createTicket } = useAppData();
  const [openNew, setOpenNew] = useState(false);

  const [category, setCategory] = useState('Plumbing');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [description, setDescription] = useState('');
  const [photoNames, setPhotoNames] = useState<string[]>([]);

  const unit = units[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!unit) return;
    createTicket({
      propertyId: unit.propertyId,
      unitId: unit.id,
      category,
      description,
      priority,
      photoNames,
    });
    setDescription('');
    setPhotoNames([]);
    setOpenNew(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Unit Care"
        title="Maintenance Requests"
        subtitle="Raise repair requests with photos and track updates from your Property Manager or Owner."
        actions={
          <button
            type="button"
            onClick={() => setOpenNew(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
          >
            <Plus className="w-4 h-4" /> New Request
          </button>
        }
      />

      {tickets.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No maintenance requests"
          description="Need a repair in your unit? Submit a maintenance request and track progress here."
        />
      ) : (
        <div className="space-y-4">
          {tickets.map((tkt) => (
            <div key={tkt.id} className="bg-white border border-border rounded-2xl p-5 shadow-card space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-ink">{tkt.ticketNumber}</span>
                    <span className="text-xs font-bold text-olive">{tkt.category}</span>
                  </div>
                  <p className="text-sm text-ink mt-1">{tkt.description}</p>
                  <div className="text-xs text-muted mt-1">
                    Created {formatIndianDate(tkt.createdAt)}
                    {tkt.assignedTo && ` · Assigned: ${tkt.assignedTo}`}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={tkt.priority} />
                  <StatusBadge status={tkt.status} />
                </div>
              </div>

              <div className="pt-3 border-t border-border space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted">Updates</div>
                {tkt.events.map((ev) => (
                  <div key={ev.id} className="text-xs text-muted">
                    <strong className="text-ink">{ev.actorName}</strong> ({ev.createdAt}): {ev.note}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={openNew} onClose={() => setOpenNew(false)} title="Submit Maintenance Request">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Issue Category *</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
                <option>Plumbing</option>
                <option>Electrical</option>
                <option>Carpentry</option>
                <option>Appliance / AC</option>
                <option>Cleaning</option>
                <option>Other</option>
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
            <label className="block text-xs font-bold mb-1">Description *</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue clearly"
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
            />
          </div>
          <label className="block border border-dashed border-border rounded-xl p-4 text-center cursor-pointer hover:border-olive bg-canvas/50">
            <Upload className="w-5 h-5 text-olive mx-auto mb-1" />
            <div className="text-xs font-semibold text-ink">
              {photoNames.length > 0 ? photoNames.join(', ') : 'Attach photos (optional)'}
            </div>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) =>
                setPhotoNames(Array.from(e.target.files || []).map((f) => f.name))
              }
              className="hidden"
            />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpenNew(false)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold">Submit Request</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
