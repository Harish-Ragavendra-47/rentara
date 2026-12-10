import React, { useState } from 'react';
import { Download, Receipt } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { ReceiptModal } from '../../components/modals/ReceiptModal';
import { formatINR, formatIndianDate } from '../../utils/format';
import { Payment } from '../../types';

export const TenantReceiptsPage: React.FC = () => {
  const { payments } = useAppData();
  const [selected, setSelected] = useState<Payment | null>(null);

  const verified = payments.filter((p) => p.verificationStatus === 'verified' && !p.isReversal);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Verified Receipts"
        title="Payment Receipts"
        subtitle="Downloadable and printable PDF receipts for confirmed rent payments."
      />

      {verified.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No verified receipts yet"
          description="Once your owner or manager confirms a payment, its official receipt appears here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {verified.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-border rounded-2xl p-5 shadow-card flex items-center justify-between gap-4"
            >
              <div>
                <div className="text-xs font-bold text-olive uppercase">{p.receiptNumber}</div>
                <div className="text-xl font-black text-ink mt-1">{formatINR(p.amount)}</div>
                <div className="text-xs text-muted mt-1">
                  {formatIndianDate(p.receivedOn)} · {p.method.toUpperCase()} · {p.reference}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(p)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark shrink-0"
              >
                <Download className="w-3.5 h-3.5" /> View / PDF
              </button>
            </div>
          ))}
        </div>
      )}

      <ReceiptModal payment={selected} onClose={() => setSelected(null)} />
    </div>
  );
};
