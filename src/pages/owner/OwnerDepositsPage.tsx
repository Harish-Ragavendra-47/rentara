import React, { useMemo, useState } from 'react';
import { Info, Plus, ShieldCheck } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { formatINR, formatIndianDate } from '../../utils/format';
import { getTenancyDepositSummary } from '../../utils/calculations';

export const OwnerDepositsPage: React.FC = () => {
  const { tenancies, properties, units, deposits, getTenantForTenancy, addDepositEntry } = useAppData();
  const [openModal, setOpenModal] = useState(false);

  const [tenancyId, setTenancyId] = useState(tenancies[0]?.id || '');
  const [kind, setKind] = useState<'received' | 'deduction' | 'refund'>('deduction');
  const [amount, setAmount] = useState(5000);
  const [reason, setReason] = useState('');
  const [date, setDate] = useState('2026-12-10');

  const rows = useMemo(() => {
    return tenancies.map((tcy) => {
      const tenant = getTenantForTenancy(tcy.id);
      const prop = properties.find((p) => p.id === tcy.propertyId);
      const unit = units.find((u) => u.id === tcy.unitId);
      const summary = getTenancyDepositSummary(tcy.id, deposits);
      return { tcy, tenant, prop, unit, ...summary };
    });
  }, [tenancies, properties, units, deposits, getTenantForTenancy]);

  const totalHeld = rows.reduce((s, r) => s + r.refundableBalance, 0);
  const totalDeductions = rows.reduce((s, r) => s + r.deductions, 0);
  const totalRefunded = rows.reduce((s, r) => s + r.refunded, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = tenancies.find((t) => t.id === (tenancyId || tenancies[0]?.id));
    if (!target) return;
    const tenant = getTenantForTenancy(target.id);
    if (!tenant) return;

    addDepositEntry({
      tenancyId: target.id,
      tenantId: tenant.id,
      propertyId: target.propertyId,
      unitId: target.unitId,
      kind,
      amount,
      reason,
      approvedByOwner: true,
      date,
    });
    setReason('');
    setOpenModal(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Held Funds Ledger"
        title="Security Deposits"
        subtitle="Append-only security deposit ledger. Deposits are held money and are never counted as rental income."
        actions={
          <button
            type="button"
            onClick={() => setOpenModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
          >
            <Plus className="w-4 h-4" /> Record Deposit Entry
          </button>
        }
      />

      <div className="p-3.5 rounded-xl bg-olive-soft/70 border border-olive/20 flex items-center gap-2.5 text-xs text-olive-dark">
        <Info className="w-4 h-4 shrink-0" />
        <span>
          <strong>Accounting Rule:</strong> Security deposits ({formatINR(totalHeld)} held) are strictly excluded from monthly rental income and profit calculations. Deductions require an explicit reason and owner approval.
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Refundable Held" value={formatINR(totalHeld)} icon={ShieldCheck} tone="olive" />
        <StatCard label="Approved Deductions" value={formatINR(totalDeductions)} icon={ShieldCheck} tone="warning" />
        <StatCard label="Refunded to Tenants" value={formatINR(totalRefunded)} icon={ShieldCheck} />
      </div>

      <div className="bg-white border border-border rounded-2xl overflow-x-auto shadow-card">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-sage/60 text-[11px] font-bold uppercase text-muted">
              <th className="py-3 px-4">Tenant & Unit</th>
              <th className="py-3 px-4">Deposit Expected</th>
              <th className="py-3 px-4">Amount Received</th>
              <th className="py-3 px-4">Deductions</th>
              <th className="py-3 px-4">Refunded</th>
              <th className="py-3 px-4">Refundable Balance</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.tcy.id} className="hover:bg-canvas/50">
                <td className="py-3.5 px-4">
                  <div className="font-bold text-ink">{r.tenant?.name}</div>
                  <div className="text-xs text-muted">
                    {r.prop?.name.split('–')[0]} · {r.unit?.unitNumber}
                  </div>
                </td>
                <td className="py-3.5 px-4 font-medium">{formatINR(r.tcy.depositExpected)}</td>
                <td className="py-3.5 px-4 font-bold text-ink">{formatINR(r.received)}</td>
                <td className="py-3.5 px-4 font-semibold text-amber-700">{formatINR(r.deductions)}</td>
                <td className="py-3.5 px-4 text-muted">{formatINR(r.refunded)}</td>
                <td className="py-3.5 px-4 font-extrabold text-olive-dark">{formatINR(r.refundableBalance)}</td>
                <td className="py-3.5 px-4"><StatusBadge status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Append-only History */}
      <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
        <h2 className="text-base font-bold text-ink mb-3">Deposit Ledger Entries (Append-Only)</h2>
        <div className="divide-y divide-border">
          {deposits.map((d) => {
            const tenant = getTenantForTenancy(d.tenancyId);
            return (
              <div key={d.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-ink">{tenant?.name}</span>
                  <span className="mx-2 text-muted">·</span>
                  <span className="uppercase font-bold text-olive">{d.kind}</span>
                  <div className="text-muted mt-0.5">{d.reason}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-muted">{formatIndianDate(d.date)}</span>
                  <span className="font-extrabold text-sm text-ink">{formatINR(d.amount)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal open={openModal} onClose={() => setOpenModal(false)} title="Record Deposit Entry" subtitle="Append-only entry; owner approval logged">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Tenancy</label>
            <select value={tenancyId} onChange={(e) => setTenancyId(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
              {rows.map((r) => (
                <option key={r.tcy.id} value={r.tcy.id}>
                  {r.tenant?.name} ({r.unit?.unitNumber}) — Refundable {formatINR(r.refundableBalance)}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Entry Type</label>
              <select value={kind} onChange={(e) => setKind(e.target.value as any)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
                <option value="received">Deposit Received</option>
                <option value="deduction">Damage / Arrears Deduction</option>
                <option value="refund">Deposit Refund</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Amount (₹)</label>
              <input type="number" required min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Date</label>
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Reason / Notes *</label>
            <input type="text" required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Wall repainting deduction at move-out" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpenModal(false)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold">Save Deposit Entry</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
