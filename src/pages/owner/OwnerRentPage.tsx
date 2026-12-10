import React, { useMemo, useState } from 'react';
import { CalendarPlus, Download, MessageCircle, Plus, Wallet } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { RecordPaymentModal } from '../../components/modals/RecordPaymentModal';
import { buildWhatsAppLink, downloadCSV, formatINR, formatIndianDate } from '../../utils/format';
import { Invoice } from '../../types';

export const RentCollectionPage: React.FC = () => {
  const { currentMembership } = useAuth();
  const isOwner = currentMembership?.role === 'owner';
  const canRecord = isOwner || Boolean(currentMembership?.permissions?.canRecordPayments);

  const {
    invoices,
    properties,
    units,
    tenants,
    getOutstandingForInvoice,
    generateMonthlyDues,
  } = useAppData();

  const [periodFilter, setPeriodFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [payModalState, setPayModalState] = useState<{ open: boolean; tenancyId?: string; invoiceId?: string }>({
    open: false,
  });

  const decInvoices = invoices.filter((i) => i.period === '2026-12');
  const expectedMonthly = decInvoices.reduce((s, i) => s + i.totalAmount, 0);
  const collectedMonthly = decInvoices.reduce(
    (s, i) => s + (i.totalAmount - getOutstandingForInvoice(i.id)),
    0
  );
  const totalPending = invoices.reduce((s, i) => s + getOutstandingForInvoice(i.id), 0);
  const overdueAmount = invoices
    .filter((i) => i.status === 'overdue')
    .reduce((s, i) => s + getOutstandingForInvoice(i.id), 0);

  const periods = useMemo(() => Array.from(new Set(invoices.map((i) => i.period))), [invoices]);

  const filtered = useMemo(() => {
    return invoices.filter((i) => {
      const okPeriod = periodFilter === 'all' || i.period === periodFilter;
      const okStatus = statusFilter === 'all' || i.status === statusFilter;
      return okPeriod && okStatus;
    });
  }, [invoices, periodFilter, statusFilter]);

  const handleExportCsv = () => {
    downloadCSV(
      'rentara_rent_dues.csv',
      ['Invoice', 'Period', 'Type', 'Tenant', 'Property', 'Unit', 'Total', 'Outstanding', 'Due Date', 'Status'],
      filtered.map((inv) => {
        const tenant = tenants.find((t) => t.id === inv.tenantId);
        const prop = properties.find((p) => p.id === inv.propertyId);
        const unit = units.find((u) => u.id === inv.unitId);
        return [
          inv.invoiceNumber,
          inv.period,
          inv.type,
          tenant?.name || '',
          prop?.name || '',
          unit?.unitNumber || '',
          inv.totalAmount,
          getOutstandingForInvoice(inv.id),
          inv.dueDate,
          inv.status,
        ];
      })
    );
  };

  const columns: Column<Invoice>[] = [
    {
      key: 'invoice',
      header: 'Invoice / Period',
      render: (inv) => (
        <div>
          <div className="font-bold text-ink">{inv.invoiceNumber}</div>
          <div className="text-[11px] text-muted">
            {inv.period} · <span className="capitalize">{inv.type.replace('_', ' ')}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'tenant',
      header: 'Tenant & Unit',
      render: (inv) => {
        const tenant = tenants.find((t) => t.id === inv.tenantId);
        const prop = properties.find((p) => p.id === inv.propertyId);
        const unit = units.find((u) => u.id === inv.unitId);
        return (
          <div>
            <div className="font-semibold text-ink">{tenant?.name}</div>
            <div className="text-xs text-muted">{prop?.name.split('–')[0]} · {unit?.unitNumber}</div>
          </div>
        );
      },
    },
    {
      key: 'total',
      header: 'Billed',
      sortable: true,
      sortValue: (inv) => inv.totalAmount,
      render: (inv) => <span className="font-semibold">{formatINR(inv.totalAmount)}</span>,
    },
    {
      key: 'paid',
      header: 'Paid',
      render: (inv) => {
        const paid = inv.totalAmount - getOutstandingForInvoice(inv.id);
        return <span className="font-semibold text-emerald-700">{formatINR(paid)}</span>;
      },
    },
    {
      key: 'due',
      header: 'Remaining Due',
      sortable: true,
      sortValue: (inv) => getOutstandingForInvoice(inv.id),
      render: (inv) => {
        const due = getOutstandingForInvoice(inv.id);
        return (
          <span className={`font-extrabold ${due > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
            {formatINR(due)}
          </span>
        );
      },
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (inv) => <span className="text-xs text-muted">{formatIndianDate(inv.dueDate)}</span>,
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
      render: (inv) => {
        const due = getOutstandingForInvoice(inv.id);
        const tenant = tenants.find((t) => t.id === inv.tenantId);
        const unit = units.find((u) => u.id === inv.unitId);
        const waUrl = tenant
          ? buildWhatsAppLink(
              tenant.phone,
              `Hi ${tenant.name}, friendly reminder from Rentara: ${formatINR(due)} rent is pending for Unit ${unit?.unitNumber || ''} (${inv.period}, Invoice ${inv.invoiceNumber}). Please share transaction reference once paid.`
            )
          : '#';

        return (
          <div className="inline-flex items-center gap-1.5">
            {due > 0 && tenant && (
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                title="Open WhatsApp with prefilled reminder on your device"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-bold hover:bg-emerald-100"
              >
                <MessageCircle className="w-3.5 h-3.5" /> Remind
              </a>
            )}
            {due > 0 && canRecord && (
              <button
                type="button"
                onClick={() =>
                  setPayModalState({ open: true, tenancyId: inv.tenancyId, invoiceId: inv.id })
                }
                className="px-2.5 py-1 rounded-lg bg-olive text-white text-xs font-bold hover:bg-olive-dark"
              >
                Record
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Rent Ledger"
        title={isOwner ? 'Rent Collection & Monthly Dues' : 'Rent Follow-ups'}
        subtitle="Generate monthly rent dues without duplicates, record partial UPI/cash/bank payments, and send WhatsApp reminder links from your own phone."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-white text-xs font-bold hover:bg-canvas"
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>
            {isOwner && (
              <button
                type="button"
                onClick={() => generateMonthlyDues('2026-12')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-white text-xs font-bold text-olive-dark hover:bg-canvas"
              >
                <CalendarPlus className="w-4 h-4" /> Generate Dec 2026 Dues
              </button>
            )}
            {canRecord && (
              <button
                type="button"
                onClick={() => setPayModalState({ open: true })}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
              >
                <Plus className="w-4 h-4" /> Record Payment
              </button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Monthly Rent Expected" value={formatINR(expectedMonthly)} subtext="December 2026" icon={Wallet} />
        <StatCard label="Total Collected" value={formatINR(collectedMonthly)} subtext="Verified allocations" icon={Wallet} tone="olive" />
        <StatCard label="Pending Collection" value={formatINR(totalPending)} subtext="Includes opening balances" icon={Wallet} tone="warning" />
        <StatCard label="Overdue Amount" value={formatINR(overdueAmount)} subtext="Past due date" icon={Wallet} tone={overdueAmount > 0 ? 'danger' : 'olive'} />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyField={(i) => i.id}
        searchPlaceholder="Search invoice number or period..."
        searchFilter={(i, q) =>
          i.invoiceNumber.toLowerCase().includes(q) || i.period.toLowerCase().includes(q)
        }
        headerRight={
          <div className="flex flex-wrap gap-2">
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="px-3 py-2 text-xs font-semibold border border-border rounded-xl bg-white"
            >
              <option value="all">All Periods</option>
              {periods.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs font-semibold border border-border rounded-xl bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="unpaid">Unpaid</option>
              <option value="partial">Partial</option>
              <option value="overdue">Overdue</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        }
      />

      <RecordPaymentModal
        open={payModalState.open}
        onClose={() => setPayModalState({ open: false })}
        defaultTenancyId={payModalState.tenancyId}
        defaultInvoiceId={payModalState.invoiceId}
      />
    </div>
  );
};
