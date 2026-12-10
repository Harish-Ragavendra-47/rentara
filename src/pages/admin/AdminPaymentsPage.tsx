import React from 'react';
import { Info } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatINR, formatIndianDate } from '../../utils/format';

export const AdminPaymentsPage: React.FC = () => {
  const { platformTransactions } = useAppData();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Billing"
        title="Subscription Payments Monitoring"
        subtitle="Tracks SaaS subscription transactions between organisations and Rentara (illustrative sample data)."
      />

      <div className="p-4 rounded-xl bg-olive-soft/70 border border-olive/20 flex items-start gap-2.5 text-xs text-olive-dark">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <strong>Financial Isolation:</strong> These are SaaS subscription transactions only. Landlords' tenant rent payments and security deposits are completely separate and are never pooled into Rentara's platform account.
        </span>
      </div>

      <div className="bg-white border border-border rounded-2xl overflow-x-auto shadow-card">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-sage/60 text-[11px] font-bold uppercase text-muted">
              <th className="py-3 px-4">Transaction ID</th>
              <th className="py-3 px-4">Organisation</th>
              <th className="py-3 px-4">Plan</th>
              <th className="py-3 px-4">Amount</th>
              <th className="py-3 px-4">Payment Date</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {platformTransactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-canvas/50">
                <td className="py-3.5 px-4 font-mono text-xs font-bold text-ink">{tx.transactionId}</td>
                <td className="py-3.5 px-4 font-semibold text-ink">{tx.orgName}</td>
                <td className="py-3.5 px-4 text-xs text-muted">{tx.planName}</td>
                <td className="py-3.5 px-4 font-extrabold text-ink">{formatINR(tx.amount)}</td>
                <td className="py-3.5 px-4 text-xs text-muted">{formatIndianDate(tx.date)}</td>
                <td className="py-3.5 px-4"><StatusBadge status={tx.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
