import React, { useState } from 'react';
import { Eye, Mail, MessageCircle, Plus, UserPlus } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { AddTenantModal } from '../../components/modals/PropertyUnitModals';
import { buildWhatsAppLink, formatINR, formatIndianDate } from '../../utils/format';
import { Tenant } from '../../types';

export const TenantsPage: React.FC = () => {
  const { currentMembership } = useAuth();
  const isOwner = currentMembership?.role === 'owner';
  const canInvite = isOwner || Boolean(currentMembership?.permissions?.canInviteTenants);

  const {
    tenants,
    tenancies,
    participants,
    properties,
    units,
    agreements,
    invoices,
    payments,
    rentTerms,
    getOutstandingForInvoice,
    inviteTenant,
  } = useAppData();

  const [openAdd, setOpenAdd] = useState(false);
  const [openInvite, setOpenInvite] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);

  const getTenantContext = (tenant: Tenant) => {
    const part = participants.find((p) => p.tenantId === tenant.id);
    const tenancy = tenancies.find((t) => t.id === part?.tenancyId);
    const prop = properties.find((p) => p.id === tenancy?.propertyId);
    const unit = units.find((u) => u.id === tenancy?.unitId);
    const agreement = agreements.find((a) => a.tenancyId === tenancy?.id);
    const term = rentTerms.find((rt) => rt.tenancyId === tenancy?.id);
    const invs = invoices.filter((i) => i.tenancyId === tenancy?.id);
    const outstanding = invs.reduce((s, i) => s + getOutstandingForInvoice(i.id), 0);
    return { tenancy, prop, unit, agreement, term, outstanding };
  };

  const columns: Column<Tenant>[] = [
    {
      key: 'name',
      header: 'Tenant',
      sortable: true,
      sortValue: (t) => t.name,
      render: (t) => (
        <div>
          <div className="font-bold text-ink">{t.name}</div>
          <div className="text-xs text-muted">{t.phone} · {t.email}</div>
        </div>
      ),
    },
    {
      key: 'property',
      header: 'Property / Unit',
      render: (t) => {
        const ctx = getTenantContext(t);
        return (
          <div>
            <div className="text-xs font-semibold text-ink">{ctx.prop?.name || '—'}</div>
            <div className="text-xs text-muted">Unit {ctx.unit?.unitNumber || '—'}</div>
          </div>
        );
      },
    },
    {
      key: 'agreement',
      header: 'Agreement Status',
      render: (t) => {
        const ctx = getTenantContext(t);
        return ctx.agreement ? <StatusBadge status={ctx.agreement.status} /> : <span className="text-xs text-muted">No agreement</span>;
      },
    },
    {
      key: 'rent',
      header: 'Monthly Rent',
      render: (t) => {
        const ctx = getTenantContext(t);
        return <span className="font-bold">{formatINR(ctx.term?.amount ?? ctx.unit?.monthlyRent ?? 0)}</span>;
      },
    },
    {
      key: 'paymentStatus',
      header: 'Payment Status',
      render: (t) => {
        const ctx = getTenantContext(t);
        return ctx.outstanding > 0 ? (
          <StatusBadge status="partial" label={`${formatINR(ctx.outstanding)} due`} />
        ) : (
          <StatusBadge status="paid" label="Cleared" />
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (t) => {
        const ctx = getTenantContext(t);
        const waUrl = buildWhatsAppLink(
          t.phone,
          `Hello ${t.name}, regarding your tenancy at ${ctx.prop?.name || ''} Unit ${ctx.unit?.unitNumber || ''}.`
        );
        return (
          <div className="inline-flex items-center gap-1.5">
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              title="Open WhatsApp chat on your device"
              className="p-1.5 rounded-lg border border-border text-emerald-700 hover:bg-emerald-50"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setSelectedTenant(t)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border text-xs font-semibold hover:bg-canvas"
            >
              <Eye className="w-3.5 h-3.5" /> Profile
            </button>
          </div>
        );
      },
    },
  ];

  const selectedCtx = selectedTenant ? getTenantContext(selectedTenant) : null;
  const selectedPayments = selectedTenant
    ? payments.filter((p) => p.tenantId === selectedTenant.id)
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tenancies"
        title="Tenants"
        subtitle="Manage tenant profiles, agreements, opening balances, and single-use invitation links."
        actions={
          <div className="flex flex-wrap gap-2">
            {canInvite && (
              <button
                type="button"
                onClick={() => {
                  setGeneratedCode(null);
                  setOpenInvite(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-white text-xs font-bold text-olive-dark hover:bg-canvas"
              >
                <UserPlus className="w-4 h-4" /> Invite Tenant
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpenAdd(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
            >
              <Plus className="w-4 h-4" /> Add Tenant
            </button>
          </div>
        }
      />

      <DataTable
        data={tenants}
        columns={columns}
        keyField={(t) => t.id}
        searchPlaceholder="Search tenant name, phone, email..."
        searchFilter={(t, q) =>
          t.name.toLowerCase().includes(q) ||
          t.phone.toLowerCase().includes(q) ||
          t.email.toLowerCase().includes(q)
        }
      />

      <AddTenantModal open={openAdd} onClose={() => setOpenAdd(false)} />

      {/* View Tenant Profile Modal */}
      <Modal
        open={Boolean(selectedTenant)}
        onClose={() => setSelectedTenant(null)}
        title={selectedTenant?.name || 'Tenant Profile'}
        subtitle={selectedCtx ? `${selectedCtx.prop?.name} · Unit ${selectedCtx.unit?.unitNumber}` : ''}
        maxWidthClass="max-w-2xl"
      >
        {selectedTenant && selectedCtx && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-canvas p-4 rounded-xl border border-border">
              <div><span className="text-xs text-muted block">Phone</span><strong>{selectedTenant.phone}</strong></div>
              <div><span className="text-xs text-muted block">Email</span><strong>{selectedTenant.email}</strong></div>
              <div className="sm:col-span-2"><span className="text-xs text-muted block">Permanent Address</span><strong>{selectedTenant.permanentAddress}</strong></div>
              <div><span className="text-xs text-muted block">Agreement Expiry</span><strong>{formatIndianDate(selectedCtx.agreement?.endDate)}</strong></div>
              <div><span className="text-xs text-muted block">Outstanding Balance</span><strong className="text-amber-700">{formatINR(selectedCtx.outstanding)}</strong></div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-2">Payment History</h4>
              {selectedPayments.length === 0 ? (
                <p className="text-xs text-muted">No payments recorded yet.</p>
              ) : (
                <div className="border border-border rounded-xl divide-y divide-border">
                  {selectedPayments.map((p) => (
                    <div key={p.id} className="p-3 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-ink">{p.receiptNumber}</span>
                        <span className="text-muted ml-2">{formatIndianDate(p.receivedOn)} · {p.method.toUpperCase()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{formatINR(p.amount)}</span>
                        <StatusBadge status={p.verificationStatus} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Invite Tenant Modal */}
      <Modal
        open={openInvite}
        onClose={() => setOpenInvite(false)}
        title="Invite Tenant to Unit"
        subtitle="Creates a single-use, expiring invitation tied to the tenant's contact details."
      >
        {generatedCode ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-olive-soft border border-olive/20 text-center">
              <div className="text-xs font-bold text-olive-dark uppercase">Single-Use Invitation Code</div>
              <div className="text-2xl font-black tracking-wider text-ink mt-1">{generatedCode}</div>
              <p className="text-xs text-muted mt-1">Share this code or registration link with the tenant.</p>
            </div>
            <button
              type="button"
              onClick={() => setOpenInvite(false)}
              className="w-full py-2.5 rounded-xl bg-olive text-white text-sm font-bold"
            >
              Done
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const unitId = String(fd.get('unitId'));
              const unit = units.find((u) => u.id === unitId);
              if (!unit) return;
              const inv = inviteTenant({
                name: String(fd.get('name')),
                email: String(fd.get('email')),
                phone: String(fd.get('phone')),
                unitId,
                propertyId: unit.propertyId,
              });
              setGeneratedCode(inv.code);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold mb-1">Tenant Name *</label>
              <input name="name" required className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Phone *</label>
                <input name="phone" required className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Email *</label>
                <input name="email" type="email" required className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Target Property & Unit *</label>
              <select name="unitId" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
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
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setOpenInvite(false)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
              <button type="submit" className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold">
                <Mail className="w-4 h-4" /> Generate Invite Code
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
