import { Allocation, DepositEntry, EscalationRule, Invoice, InvoiceLineCharge, Payment, Tenancy } from '../types';

/**
 * Display helpers mirroring the authoritative Django backend ledger rules:
 * - Outstanding = invoice total minus net allocations
 * - Unallocated verified payments remain tenant credit
 * - Security deposits are held funds, never rental income
 * - GST applies only when gstApplicable === true and tax rules/eligibility are confirmed
 */

export function getInvoiceAllocatedAmount(
  invoiceId: string,
  allocations: Allocation[],
  payments: Payment[]
): number {
  const validPaymentIds = new Set(
    payments.filter((p) => p.verificationStatus === 'verified').map((p) => p.id)
  );
  return allocations
    .filter((a) => a.invoiceId === invoiceId && validPaymentIds.has(a.paymentId))
    .reduce((sum, a) => sum + a.amount, 0);
}

export function getInvoiceOutstanding(
  invoice: Invoice,
  allocations: Allocation[],
  payments: Payment[]
): number {
  if (invoice.status === 'waived') return 0;
  const allocated = getInvoiceAllocatedAmount(invoice.id, allocations, payments);
  return Math.max(0, invoice.totalAmount - allocated);
}

export function getTenancyDepositSummary(tenancyId: string, entries: DepositEntry[]) {
  const relevant = entries.filter((d) => d.tenancyId === tenancyId);
  const received = relevant
    .filter((d) => d.kind === 'received')
    .reduce((sum, d) => sum + d.amount, 0);
  const deductions = relevant
    .filter((d) => d.kind === 'deduction')
    .reduce((sum, d) => sum + d.amount, 0);
  const refunded = relevant
    .filter((d) => d.kind === 'refund')
    .reduce((sum, d) => sum + d.amount, 0);
  const refundableBalance = Math.max(0, received - deductions - refunded);

  let status: 'not_received' | 'held' | 'partially_settled' | 'settled' = 'not_received';
  if (received > 0 && refundableBalance === 0 && (deductions > 0 || refunded > 0)) {
    status = 'settled';
  } else if (received > 0 && (deductions > 0 || refunded > 0)) {
    status = 'partially_settled';
  } else if (received > 0) {
    status = 'held';
  }

  return { received, deductions, refunded, refundableBalance, status };
}

export function hasOverlappingActiveTenancy(
  unitId: string,
  startDate: string,
  endDate: string,
  tenancies: Tenancy[],
  excludeTenancyId?: string
): boolean {
  return tenancies.some((t) => {
    if (t.unitId !== unitId || t.id === excludeTenancyId) return false;
    if (t.status === 'ended') return false;
    return t.startDate <= endDate && t.endDate >= startDate;
  });
}

export function computeRentEscalation(currentRent: number, percentage: number) {
  const increase = Math.round((currentRent * percentage) / 100);
  return {
    currentRent,
    increase,
    newRent: currentRent + increase,
  };
}

export function calculateRevisedRent(
  currentRent: number,
  mode: 'percentage' | 'fixed',
  value: number
): { currentRent: number; increaseAmount: number; revisedRent: number } {
  const safeCurrent = Math.max(0, Number(currentRent) || 0);
  const safeValue = Math.max(0, Number(value) || 0);
  const increaseAmount =
    mode === 'percentage' ? Math.round((safeCurrent * safeValue) / 100) : Math.round(safeValue);
  return {
    currentRent: safeCurrent,
    increaseAmount,
    revisedRent: safeCurrent + increaseAmount,
  };
}

export interface GstCalculationInput {
  baseRent: number;
  gstApplicable: boolean;
  gstRate: number;
  otherCharges?: InvoiceLineCharge[];
  discountAmount?: number;
}

export interface GstCalculationResult {
  baseRent: number;
  otherChargesTotal: number;
  discountAmount: number;
  taxableAmount: number;
  gstApplicable: boolean;
  gstRate: number;
  gstAmount: number;
  totalPayable: number;
}

export function calculateGstBreakdown(input: GstCalculationInput): GstCalculationResult {
  const baseRent = Math.max(0, Math.round(Number(input.baseRent) || 0));
  const otherChargesTotal = Math.max(
    0,
    (input.otherCharges || []).reduce((sum, c) => sum + Math.max(0, Math.round(Number(c.amount) || 0)), 0)
  );
  const discountAmount = Math.max(0, Math.round(Number(input.discountAmount) || 0));
  const taxableAmount = Math.max(0, baseRent + otherChargesTotal - discountAmount);

  const gstApplicable = Boolean(input.gstApplicable);
  const effectiveRate = gstApplicable ? Math.max(0, Number(input.gstRate) || 0) : 0;
  const gstAmount = gstApplicable ? Math.round((taxableAmount * effectiveRate) / 100) : 0;
  const totalPayable = taxableAmount + gstAmount;

  return {
    baseRent,
    otherChargesTotal,
    discountAmount,
    taxableAmount,
    gstApplicable,
    gstRate: effectiveRate,
    gstAmount,
    totalPayable,
  };
}

export function evaluateEscalationDates(rules: EscalationRule[], referenceDate: string, windowDays = 30) {
  const refMs = new Date(`${referenceDate}T00:00:00`).getTime();
  const msPerDay = 1000 * 60 * 60 * 24;

  const dueToActivate: EscalationRule[] = [];
  const upcomingChanges: { rule: EscalationRule; daysToEffective: number }[] = [];
  const upcomingReviews: { rule: EscalationRule; daysToReview: number }[] = [];

  for (const rule of rules) {
    if (rule.status === 'cancelled' || rule.status === 'completed') continue;

    const effMs = new Date(`${rule.effectiveDate}T00:00:00`).getTime();
    const daysToEffective = Math.ceil((effMs - refMs) / msPerDay);

    if (rule.status === 'upcoming' && rule.approvedByOwner && daysToEffective <= 0) {
      dueToActivate.push(rule);
    } else if (rule.status === 'upcoming' && daysToEffective > 0 && daysToEffective <= windowDays) {
      upcomingChanges.push({ rule, daysToEffective });
    }

    if (rule.reviewDate) {
      const revMs = new Date(`${rule.reviewDate}T00:00:00`).getTime();
      const daysToReview = Math.ceil((revMs - refMs) / msPerDay);
      if (daysToReview >= 0 && daysToReview <= windowDays) {
        upcomingReviews.push({ rule, daysToReview });
      }
    }
  }

  return { dueToActivate, upcomingChanges, upcomingReviews };
}
