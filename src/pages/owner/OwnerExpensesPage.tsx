import React, { useMemo, useState } from 'react';
import { Check, Plus, Receipt, X } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { formatINR, formatIndianDate } from '../../utils/format';
import { Expense, ExpenseCategory } from '../../types';

export const OwnerExpensesPage: React.FC = () => {
  const { expenses, properties, addExpense, updateExpenseApproval } = useAppData();
  const [openAdd, setOpenAdd] = useState(false);
  const [catFilter, setCatFilter] = useState('all');

  const [propertyId, setPropertyId] = useState(properties[0]?.id || '');
  const [category, setCategory] = useState<ExpenseCategory>('maintenance');
  const [amount, setAmount] = useState(2500);
  const [date, setDate] = useState('2026-12-10');
  const [description, setDescription] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');

  const filtered = useMemo(
    () => expenses.filter((e) => catFilter === 'all' || e.category === catFilter),
    [expenses, catFilter]
  );

  const totalApproved = expenses
    .filter((e) => e.approvalStatus === 'approved')
    .reduce((s, e) => s + e.amount, 0);
  const totalPending = expenses
    .filter((e) => e.approvalStatus === 'pending')
    .reduce((s, e) => s + e.amount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addExpense({
      propertyId: propertyId || properties[0]?.id || '',
      category,
      amount,
      date,
      description,
      receiptFileName: receiptFileName || undefined,
    });
    setDescription('');
    setReceiptFileName('');
    setOpenAdd(false);
  };

  const columns: Column<Expense>[] = [
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      sortValue: (e) => e.date,
      render: (e) => <span className="text-xs text-muted">{formatIndianDate(e.date)}</span>,
    },
    {
      key: 'category',
      header: 'Category',
      render: (e) => (
        <span className="px-2.5 py-1 rounded-lg bg-sage text-olive-dark text-xs font-bold capitalize">
          {e.category.replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'property',
      header: 'Property',
      render: (e) => {
        const p = properties.find((pr) => pr.id === e.propertyId);
        return <span className="text-xs font-semibold text-ink">{p?.name || '—'}</span>;
      },
    },
    {
      key: 'description',
      header: 'Description & Receipt',
      render: (e) => (
        <div>
          <div className="text-sm font-medium text-ink">{e.description}</div>
          {e.receiptFileName && (
            <div className="text-[11px] text-olive font-semibold mt-0.5">📎 {e.receiptFileName}</div>
          )}
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      sortable: true,
      sortValue: (e) => e.amount,
      render: (e) => <span className="font-extrabold text-ink">{formatINR(e.amount)}</span>,
    },
    {
      key: 'status',
      header: 'Approval',
      render: (e) => <StatusBadge status={e.approvalStatus} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (e) =>
        e.approvalStatus === 'pending' ? (
          <div className="inline-flex gap-1">
            <button
              type="button"
              onClick={() => updateExpenseApproval(e.id, 'approved')}
              className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              title="Approve expense"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateExpenseApproval(e.id, 'rejected')}
              className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
              title="Reject expense"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <span className="text-xs text-muted">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operating Costs"
        title="Property Expenses"
        subtitle="Track maintenance, repairs, cleaning, utilities, and property tax separate from rent collections and deposits."
        actions={
          <button
            type="button"
            onClick={() => setOpenAdd(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
          >
            <Plus className="w-4 h-4" /> Record Expense
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Approved Expenses" value={formatINR(totalApproved)} icon={Receipt} tone="olive" />
        <StatCard label="Pending Approval" value={formatINR(totalPending)} icon={Receipt} tone="warning" />
        <StatCard label="Total Entries" value={expenses.length} icon={Receipt} />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyField={(e) => e.id}
        searchPlaceholder="Search expense description..."
        searchFilter={(e, q) => e.description.toLowerCase().includes(q)}
        headerRight={
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold border border-border rounded-xl bg-white"
          >
            <option value="all">All Categories</option>
            <option value="maintenance">Maintenance</option>
            <option value="repairs">Repairs</option>
            <option value="cleaning">Cleaning</option>
            <option value="utilities">Utilities</option>
            <option value="property_tax">Property Tax</option>
            <option value="other">Other</option>
          </select>
        }
      />

      <Modal open={openAdd} onClose={() => setOpenAdd(false)} title="Record Property Expense">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Category *</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
                <option value="maintenance">Maintenance</option>
                <option value="repairs">Repairs</option>
                <option value="cleaning">Cleaning</option>
                <option value="utilities">Utilities</option>
                <option value="property_tax">Property Tax</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Property *</label>
              <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Amount (₹) *</label>
              <input type="number" required min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Date *</label>
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Description *</label>
            <textarea rows={2} required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the expense" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Receipt Attachment (optional)</label>
            <input
              type="file"
              onChange={(e) => setReceiptFileName(e.target.files?.[0]?.name || '')}
              className="text-xs text-muted"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold">Save Expense</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
