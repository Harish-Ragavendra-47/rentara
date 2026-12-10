import React, { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../common/Modal';
import { useAppData } from '../../contexts/AppDataContext';
import { formatINR } from '../../utils/format';
import { PaymentMethod } from '../../types';

const schema = z.object({
  tenancyId: z.string().min(1, 'Select a tenancy'),
  invoiceId: z.string().optional(),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  method: z.enum(['upi', 'cash', 'bank_transfer']),
  reference: z.string().min(2, 'Enter a UPI/bank/cash reference'),
  receivedOn: z.string().min(1, 'Select payment date'),
  remarks: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface RecordPaymentModalProps {
  open: boolean;
  onClose: () => void;
  defaultTenancyId?: string;
  defaultInvoiceId?: string;
  asTenantReport?: boolean;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  open,
  onClose,
  defaultTenancyId,
  defaultInvoiceId,
  asTenantReport = false,
}) => {
  const {
    tenancies,
    properties,
    units,
    invoices,
    getTenantForTenancy,
    getOutstandingForInvoice,
    recordPayment,
  } = useAppData();

  const activeTenancies = useMemo(() => tenancies.filter((t) => t.status === 'active'), [tenancies]);

  const {
    register,
    watch,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      tenancyId: defaultTenancyId || activeTenancies[0]?.id || '',
      invoiceId: defaultInvoiceId || '',
      amount: 0,
      method: 'upi',
      reference: '',
      receivedOn: '2026-12-10',
      remarks: '',
    },
  });

  const selectedTenancyId = watch('tenancyId');
  const selectedInvoiceId = watch('invoiceId');
  const enteredAmount = Number(watch('amount') || 0);

  const openInvoicesForTenancy = useMemo(() => {
    return invoices
      .filter((i) => i.tenancyId === selectedTenancyId && i.status !== 'paid' && i.status !== 'waived')
      .map((i) => ({
        ...i,
        outstanding: getOutstandingForInvoice(i.id),
      }))
      .filter((i) => i.outstanding > 0);
  }, [invoices, selectedTenancyId, getOutstandingForInvoice]);

  const totalDue = useMemo(() => {
    if (selectedInvoiceId) {
      const found = openInvoicesForTenancy.find((i) => i.id === selectedInvoiceId);
      if (found) return found.outstanding;
    }
    return openInvoicesForTenancy.reduce((s, i) => s + i.outstanding, 0);
  }, [openInvoicesForTenancy, selectedInvoiceId]);

  useEffect(() => {
    if (open) {
      const initialTenancy = defaultTenancyId || activeTenancies[0]?.id || '';
      reset({
        tenancyId: initialTenancy,
        invoiceId: defaultInvoiceId || '',
        amount: 0,
        method: 'upi',
        reference: '',
        receivedOn: '2026-12-10',
        remarks: '',
      });
    }
  }, [open, defaultTenancyId, defaultInvoiceId, activeTenancies, reset]);

  useEffect(() => {
    if (totalDue > 0 && enteredAmount === 0) {
      setValue('amount', totalDue);
    }
  }, [totalDue, enteredAmount, setValue]);

  const remainingAfter = Math.max(0, totalDue - enteredAmount);
  const creditAfter = enteredAmount > totalDue ? enteredAmount - totalDue : 0;

  const onSubmit = (values: FormValues) => {
    const res = recordPayment({
      tenancyId: values.tenancyId,
      invoiceId: values.invoiceId || undefined,
      amount: values.amount,
      method: values.method as PaymentMethod,
      reference: values.reference,
      receivedOn: values.receivedOn,
      remarks: values.remarks || '',
      asTenantReport,
    });
    if (res.ok) {
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={asTenantReport ? 'Report Offline Rent Payment' : 'Record Rent Payment'}
      subtitle={
        asTenantReport
          ? 'Your submission stays Pending Verification until confirmed by the Owner or Manager.'
          : 'Supports full or partial allocation. Entries are immutable; corrections use reversals.'
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-ink mb-1.5">Tenant & Unit *</label>
            <select
              {...register('tenancyId')}
              disabled={asTenantReport}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white focus:border-olive focus:outline-none"
            >
              {activeTenancies.map((tcy) => {
                const prop = properties.find((p) => p.id === tcy.propertyId);
                const unit = units.find((u) => u.id === tcy.unitId);
                const tenant = getTenantForTenancy(tcy.id);
                return (
                  <option key={tcy.id} value={tcy.id}>
                    {tenant?.name} — {prop?.name} ({unit?.unitNumber})
                  </option>
                );
              })}
            </select>
            {errors.tenancyId && <p className="text-xs text-rose-600 mt-1">{errors.tenancyId.message}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-ink mb-1.5">Target Invoice (optional — defaults to oldest due)</label>
            <select
              {...register('invoiceId')}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white focus:border-olive focus:outline-none"
            >
              <option value="">Auto-allocate oldest due first (FIFO)</option>
              {openInvoicesForTenancy.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.invoiceNumber} ({inv.period}) — {formatINR(inv.outstanding)} due
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">Amount (₹) *</label>
            <input
              type="number"
              {...register('amount')}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white focus:border-olive focus:outline-none"
              placeholder="e.g. 8000"
            />
            {errors.amount && <p className="text-xs text-rose-600 mt-1">{errors.amount.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">Payment Method *</label>
            <select
              {...register('method')}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white focus:border-olive focus:outline-none"
            >
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer (NEFT / IMPS)</option>
              <option value="cash">Cash</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">Transaction Reference *</label>
            <input
              type="text"
              {...register('reference')}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white focus:border-olive focus:outline-none"
              placeholder="UPI ID / UTR / Cash receipt ref"
            />
            {errors.reference && <p className="text-xs text-rose-600 mt-1">{errors.reference.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">Payment Date *</label>
            <input
              type="date"
              {...register('receivedOn')}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white focus:border-olive focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-ink mb-1.5">Remarks</label>
            <input
              type="text"
              {...register('remarks')}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white focus:border-olive focus:outline-none"
              placeholder="Optional note (e.g. partial payment, balance by 15th)"
            />
          </div>
        </div>

        {/* Live Partial Allocation Summary */}
        <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-sage border border-border">
          <div>
            <div className="text-[11px] font-semibold text-muted">Current Due</div>
            <div className="text-base font-extrabold text-ink mt-0.5">{formatINR(totalDue)}</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-muted">Paying Now</div>
            <div className="text-base font-extrabold text-olive-dark mt-0.5">{formatINR(enteredAmount)}</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-muted">
              {creditAfter > 0 ? 'Tenant Credit' : 'Remaining Due'}
            </div>
            <div
              className={`text-base font-extrabold mt-0.5 ${
                creditAfter > 0
                  ? 'text-emerald-700'
                  : remainingAfter > 0
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              {creditAfter > 0 ? formatINR(creditAfter) : formatINR(remainingAfter)}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-border text-sm font-semibold text-ink hover:bg-canvas"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark transition-colors"
          >
            {asTenantReport ? 'Submit for Verification' : 'Save Payment & Issue Receipt'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
