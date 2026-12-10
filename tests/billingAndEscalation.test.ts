// @ts-ignore - node:test builtin at runtime
import test from 'node:test';
// @ts-ignore - node:assert/strict builtin at runtime
import assert from 'node:assert/strict';
import {
  calculateGstBreakdown,
  calculateRevisedRent,
  evaluateEscalationDates,
  getInvoiceOutstanding,
  hasOverlappingActiveTenancy,
} from '../src/utils/calculations';
import { Allocation, EscalationRule, Invoice, Payment, Tenancy } from '../src/types';

test('GST calculator computes 18% GST on ₹10,000 base rent accurately', () => {
  const res = calculateGstBreakdown({
    baseRent: 10000,
    gstApplicable: true,
    gstRate: 18,
  });
  assert.equal(res.baseRent, 10000);
  assert.equal(res.taxableAmount, 10000);
  assert.equal(res.gstRate, 18);
  assert.equal(res.gstAmount, 1800);
  assert.equal(res.totalPayable, 11800);
});

test('GST is zero when gstApplicable is false even if rate is provided', () => {
  const res = calculateGstBreakdown({
    baseRent: 15000,
    gstApplicable: false,
    gstRate: 18,
  });
  assert.equal(res.gstApplicable, false);
  assert.equal(res.gstRate, 0);
  assert.equal(res.gstAmount, 0);
  assert.equal(res.totalPayable, 15000);
});

test('GST breakdown handles other charges and discounts cleanly', () => {
  const res = calculateGstBreakdown({
    baseRent: 20000,
    gstApplicable: true,
    gstRate: 18,
    otherCharges: [
      { label: 'Maintenance', amount: 1500 },
      { label: 'Water', amount: 500 },
    ],
    discountAmount: 1000,
  });
  assert.equal(res.otherChargesTotal, 2000);
  assert.equal(res.discountAmount, 1000);
  assert.equal(res.taxableAmount, 21000);
  assert.equal(res.gstAmount, 3780);
  assert.equal(res.totalPayable, 24780);
});

test('Rent increase calculation supports percentage and fixed modes', () => {
  const pct = calculateRevisedRent(12000, 'percentage', 5);
  assert.equal(pct.increaseAmount, 600);
  assert.equal(pct.revisedRent, 12600);

  const fixed = calculateRevisedRent(12000, 'fixed', 1500);
  assert.equal(fixed.increaseAmount, 1500);
  assert.equal(fixed.revisedRent, 13500);
});

test('Escalation date evaluator detects due-to-activate, upcoming changes, and review dates', () => {
  const rules: EscalationRule[] = [
    {
      id: 'ESC-1',
      orgId: 'org-1',
      propertyId: 'prop-1',
      tenancyId: 'tcy-1',
      ownerId: 'own-1',
      tenantId: 'ten-1',
      ruleType: 'rent_increase',
      currentValue: '₹12,000',
      revisedValue: '₹12,600',
      currentRent: 12000,
      revisedRent: 12600,
      currentGstApplicable: false,
      revisedGstApplicable: false,
      currentGstRate: 0,
      revisedGstRate: 0,
      effectiveDate: '2026-12-10',
      reviewDate: '2026-12-05',
      status: 'upcoming',
      approvedByOwner: true,
      createdAt: '2026-11-01',
      updatedAt: '2026-11-01',
    },
    {
      id: 'ESC-2',
      orgId: 'org-1',
      propertyId: 'prop-1',
      tenancyId: 'tcy-2',
      ownerId: 'own-1',
      tenantId: 'ten-2',
      ruleType: 'agreement_review',
      currentValue: '₹22,000',
      revisedValue: '₹23,100',
      currentRent: 22000,
      revisedRent: 23100,
      currentGstApplicable: false,
      revisedGstApplicable: false,
      currentGstRate: 0,
      revisedGstRate: 0,
      effectiveDate: '2026-12-20',
      reviewDate: '2026-12-15',
      status: 'upcoming',
      approvedByOwner: true,
      createdAt: '2026-11-15',
      updatedAt: '2026-11-15',
    },
    {
      id: 'ESC-3',
      orgId: 'org-1',
      propertyId: 'prop-1',
      tenancyId: 'tcy-3',
      ownerId: 'own-1',
      tenantId: 'ten-3',
      ruleType: 'rent_increase',
      currentValue: '₹10,000',
      revisedValue: '₹10,500',
      currentRent: 10000,
      revisedRent: 10500,
      currentGstApplicable: false,
      revisedGstApplicable: false,
      currentGstRate: 0,
      revisedGstRate: 0,
      effectiveDate: '2026-12-12',
      reviewDate: '2026-12-12',
      status: 'cancelled',
      approvedByOwner: false,
      createdAt: '2026-11-01',
      updatedAt: '2026-11-10',
    },
  ];

  const res = evaluateEscalationDates(rules, '2026-12-10', 30);
  assert.equal(res.dueToActivate.length, 1);
  assert.equal(res.dueToActivate[0].id, 'ESC-1');
  assert.equal(res.upcomingChanges.length, 1);
  assert.equal(res.upcomingChanges[0].rule.id, 'ESC-2');
  assert.equal(res.upcomingReviews.length, 1);
  assert.equal(res.upcomingReviews[0].rule.id, 'ESC-2');
});

test('Partial payments and reversals preserve historical invoice balance accurately', () => {
  const inv: Invoice = {
    id: 'inv-1',
    orgId: 'org-1',
    tenancyId: 'tcy-1',
    tenantId: 'ten-1',
    propertyId: 'prop-1',
    unitId: 'unit-1',
    invoiceNumber: 'INV-1',
    type: 'rent',
    period: '2026-12',
    amount: 12000,
    gstRate: 0,
    gstAmount: 0,
    totalAmount: 12000,
    dueDate: '2026-12-05',
    status: 'partial',
    createdAt: '2026-12-01',
  };

  const payments: Payment[] = [
    {
      id: 'pay-1',
      orgId: 'org-1',
      tenancyId: 'tcy-1',
      tenantId: 'ten-1',
      propertyId: 'prop-1',
      unitId: 'unit-1',
      amount: 8000,
      method: 'upi',
      reference: 'UPI-1',
      receivedOn: '2026-12-05',
      recordedByUserId: 'u1',
      recordedByName: 'Arun',
      recordedByRole: 'owner',
      verificationStatus: 'verified',
      remarks: '',
      receiptNumber: 'RCT-1',
      idempotencyKey: 'k1',
      createdAt: '2026-12-05',
    },
  ];

  const allocations: Allocation[] = [
    { id: 'a1', orgId: 'org-1', paymentId: 'pay-1', invoiceId: 'inv-1', amount: 8000 },
  ];

  assert.equal(getInvoiceOutstanding(inv, allocations, payments), 4000);

  // Add reversal entry
  payments.push({
    ...payments[0],
    id: 'rev-1',
    amount: -8000,
    isReversal: true,
    reversesPaymentId: 'pay-1',
    receiptNumber: 'REV-RCT-1',
    idempotencyKey: 'k2',
  });
  allocations.push({
    id: 'a2',
    orgId: 'org-1',
    paymentId: 'rev-1',
    invoiceId: 'inv-1',
    amount: -8000,
  });

  assert.equal(getInvoiceOutstanding(inv, allocations, payments), 12000);
});

test('Overlapping active tenancies on the same unit are detected', () => {
  const tenancies: Tenancy[] = [
    {
      id: 'tcy-1',
      orgId: 'org-1',
      propertyId: 'prop-1',
      unitId: 'unit-1',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      status: 'active',
      openingBalance: 0,
      depositExpected: 50000,
    },
  ];

  assert.equal(
    hasOverlappingActiveTenancy('unit-1', '2026-06-01', '2027-05-31', tenancies),
    true
  );
  assert.equal(
    hasOverlappingActiveTenancy('unit-1', '2027-01-01', '2027-11-30', tenancies),
    false
  );
});
