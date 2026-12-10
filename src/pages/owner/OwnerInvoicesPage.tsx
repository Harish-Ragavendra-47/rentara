import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, FileText, Plus, Send, SlidersHorizontal } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { GenerateInvoiceModal } from '../../components/modals/GenerateInvoiceModal';
import { InvoicePdfModal } from '../../components/modals/InvoicePdfModal';
import { formatINR, formatIndianDate } from '../../utils/format';
import { Invoice } from '../../types';

export const OwnerInvoicesPage: React.FC = () => {
  const {
    invoices,
    expenses,
    properties,
    units,
    tenants,
    getOutstandingForInvoice,
    generateMonthlyDues,
    sendInvoiceToTenant,
  } = useAppData();

  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [openCreate, setOpenCreate] = useState(false);

  const totalBaseBilled = invoices.reduce((s, i) => s + i.amount, 0);
  const totalGstBilled = invoices.reduce((s, i) => s + i.gstAmount, 0);
  const totalPayableBilled = invoices.reduce((s, i) => s + i.totalAmount, 0);

  const columns: Column<Invoice>[] = [
    {
      key: 'invoiceNumber',
      header: 'Invoice #',
      render: (inv) => (
        <div>
          <div className="font-bold text-ink">{inv.invoiceNumber}</div>
          <div className="text-[11px] text-muted">
            {formatIndianDate(inv.invoiceDate || inv.createdAt)}
          </div>
        </div>
      ),
    },
    {
      key: 'period',
      header: 'Period / Type',
      render: (inv) => (
        <div className="text-xs">
          <div className="font-semibold text-ink">{inv.period}</div>
          <div className="text-muted capitalize">{inv.type.replace('_', ' ')}</div>
        </div>
      ),
    },
    {
      key: 'tenant',
      header: 'Tenant & Property',
      render: (inv) => {
        const tenant = tenants.find((t) => t.id === inv.tenantId);
        const prop = properties.find((p) => p.id === inv.propertyId);
        const unit = units.find((u) => u.id === inv.unitId);
        return (
          <div className="text-xs">
            <div className="font-semibold text-ink">{tenant?.name}</div>
            <div className="text-muted">
              {prop?.name.split('–')[0]} · {unit?.unitNumber}
            </div>
          </div>
        );
      },
    },
    {
      key: 'breakdown',
      header: 'Base + GST',
      render: (inv) => (
        <div className="text-xs">
          <div className="font-semibold text-ink">{formatINR(inv.amount)}</div>
          <div className="text-muted">
            GST ({inv.gstRate}%): {formatINR(inv.gstAmount)}
          </div>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Total Payable',
      render: (inv) => <span className="font-extrabold text-ink">{formatINR(inv.totalAmount)}</span>,
    },
    {
      key: 'outstanding',
      header: 'Outstanding',
      render: (inv) => {
        const due = getOutstandingForInvoice(inv.id);
        return (
          <span className={due > 0 ? 'font-bold text-amber-700' : 'text-emerald-700 font-semibold'}>
            {formatINR(due)}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (inv) => <StatusBadge status={inv.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (inv) => (
        <div className="inline-flex items-center gap-1.5">
          {!inv.sentToTenant && (
            <button
              type="button"
              onClick={() => sendInvoiceToTenant(inv.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-olive text-white text-xs font-bold hover:bg-olive-dark"
            >
              <Send className="w-3 h-3" /> Send
            </button>
          )}
          <button
            type="button"
            onClick={() => setSelectedInvoice(inv)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border text-xs font-semibold hover:bg-canvas"
          >
            <FileText className="w-3.5 h-3.5" /> PDF
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Billing & GST Invoices"
        title="Invoices & Billing"
        subtitle="Generate invoices with transparent GST breakdowns, other charges, discounts, and downloadable PDFs."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/owner/escalations"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-white text-xs font-bold text-olive-dark hover:bg-canvas"
            >
              <SlidersHorizontal className="w-4 h-4" /> GST & Escalation Rules
            </Link>
            <button
              type="button"
              onClick={() => generateMonthlyDues('2026-12')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-white text-xs font-bold text-ink hover:bg-canvas"
            >
              <CalendarPlus className="w-4 h-4" /> Batch Monthly Dues
            </button>
            <button
              type="button"
              onClick={() => setOpenCreate(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
            >
              <Plus className="w-4 h-4" /> Create & Send Invoice
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Base Rent & Charges Billed" value={formatINR(totalBaseBilled)} icon={FileText} />
        <StatCard label="Configured Output GST" value={formatINR(totalGstBilled)} subtext="Applied only on GST-eligible tenancies" icon={FileText} tone="warning" />
        <StatCard label="Total Invoice Value" value={formatINR(totalPayableBilled)} icon={FileText} tone="olive" />
      </div>

      <DataTable
        data={invoices}
        columns={columns}
        keyField={(i) => i.id}
        searchPlaceholder="Search invoice number or period..."
        searchFilter={(i, q) =>
          i.invoiceNumber.toLowerCase().includes(q) || i.period.toLowerCase().includes(q)
        }
      />

      <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
        <h2 className="text-base font-bold text-ink mb-3">Recent Property Expense Records</h2>
        <div className="divide-y divide-border text-sm">
          {expenses.map((exp) => {
            const prop = properties.find((p) => p.id === exp.propertyId);
            return (
              <div key={exp.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-ink">{exp.description}</div>
                  <div className="text-xs text-muted">
                    {prop?.name} · <span className="capitalize">{exp.category.replace('_', ' ')}</span> · {formatIndianDate(exp.date)}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-ink">{formatINR(exp.amount)}</span>
                  <StatusBadge status={exp.approvalStatus} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <GenerateInvoiceModal open={openCreate} onClose={() => setOpenCreate(false)} />
      <InvoicePdfModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
};
