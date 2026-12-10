import React, { useState } from 'react';
import { Edit3 } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Modal } from '../../components/common/Modal';
import { formatINR } from '../../utils/format';
import { SubscriptionPlan } from '../../types';

export const AdminPlansPage: React.FC = () => {
  const { plans, updatePlan } = useAppData();
  const [editing, setEditing] = useState<SubscriptionPlan | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Illustrative Catalog"
        title="Subscription Plans"
        subtitle="Configure illustrative plan pricing, property limits, user limits, storage limits, and feature availability."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {plans.map((plan) => (
          <div key={plan.id} className="bg-white border border-border rounded-2xl p-6 shadow-card flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-ink">{plan.name}</h3>
                <button
                  type="button"
                  onClick={() => setEditing(plan)}
                  className="p-1.5 rounded-lg border border-border text-muted hover:text-ink"
                  aria-label={`Edit ${plan.name}`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="text-2xl font-black text-olive-dark mt-2">
                {plan.monthlyPriceInr === 0 ? 'Free' : `${formatINR(plan.monthlyPriceInr)}/mo`}
              </div>
              <div className="mt-4 pt-3 border-t border-border space-y-1.5 text-xs">
                <div>Property Limit: <strong>{plan.propertyLimit}</strong></div>
                <div>Unit Limit: <strong>{plan.unitLimit}</strong></div>
                <div>User Limit: <strong>{plan.userLimit}</strong></div>
                <div>Storage Limit: <strong>{plan.storageLimitGb} GB</strong></div>
              </div>
              <ul className="mt-3 space-y-1 text-xs text-muted list-disc pl-4">
                {plan.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={`Configure ${editing?.name || 'Plan'}`}>
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              updatePlan(editing.id, {
                monthlyPriceInr: Number(fd.get('price')),
                storageLimitGb: Number(fd.get('storage')),
              });
              setEditing(null);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold mb-1">Illustrative Monthly Price (₹)</label>
              <input name="price" type="number" defaultValue={editing.monthlyPriceInr} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Storage Limit (GB)</label>
              <input name="storage" type="number" defaultValue={editing.storageLimitGb} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold">Save Plan</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
