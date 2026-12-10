export type UserRole = 'owner' | 'manager' | 'tenant' | 'admin';

export type LanguageCode = 'en' | 'ta';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  language: LanguageCode;
  isActive: boolean;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  city: string;
  state: string;
  timezone: string;
  gstRegistered: boolean;
  gstin?: string;
  address: string;
  ownerUserId: string;
  planId: string;
  subscriptionStatus: 'active' | 'trial' | 'past_due';
  planValidUntil: string;
  createdAt: string;
}

export interface ManagerPermissions {
  canInviteTenants: boolean;
  canEditTenants: boolean;
  canRecordPayments: boolean;
  canUpdateMaintenance: boolean;
  canUploadDocuments: boolean;
}

export interface Membership {
  id: string;
  orgId: string;
  userId: string;
  role: UserRole;
  status: 'active' | 'revoked' | 'invited';
  permissions?: ManagerPermissions;
  createdAt: string;
}

export interface PropertyAssignment {
  id: string;
  orgId: string;
  membershipId: string;
  propertyId: string;
}

export type PropertyType = 'Apartment' | 'Independent House' | 'Villa' | 'Commercial';

export type PropertyUsageType = 'residential_dwelling' | 'commercial' | 'mixed';

export interface PropertyGstConfig {
  gstApplicable: boolean;
  ownerEligibleForGst: boolean;
  propertyUsage: PropertyUsageType;
  gstRate: number; // e.g., 0, 5, 12, 18
  hsnSacCode: string; // e.g., 997211 (residential) / 997212 (non-residential)
  taxNote: string;
}

export interface Property {
  id: string;
  orgId: string;
  name: string;
  type: PropertyType;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  description: string;
  imageUrl: string;
  totalUnits: number;
  status: 'active' | 'maintenance' | 'inactive';
  gstConfig?: PropertyGstConfig;
  createdAt: string;
}

export type UnitStatus = 'occupied' | 'vacant' | 'reserved' | 'under_maintenance';

export interface Unit {
  id: string;
  orgId: string;
  propertyId: string;
  unitNumber: string;
  floor: string;
  unitType: string;
  bedrooms: number;
  monthlyRent: number;
  status: UnitStatus;
}

export interface Tenant {
  id: string;
  orgId: string;
  userId?: string;
  name: string;
  phone: string;
  email: string;
  permanentAddress: string;
  preferredLanguage: LanguageCode;
  status: 'active' | 'onboarding' | 'former';
  createdAt: string;
}

export interface TenancyBillingConfig {
  gstApplicable: boolean;
  gstRate: number;
  tenantGstin?: string;
  billingCycle: 'monthly' | 'quarterly';
  rentIncreaseDate?: string;
  rentIncreaseType?: 'percentage' | 'fixed';
  rentIncreaseValue?: number;
  agreementReviewDate?: string;
  nextReviewDate?: string;
  autoApplyApprovedEscalations: boolean;
}

export interface Tenancy {
  id: string;
  orgId: string;
  propertyId: string;
  unitId: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'notice_given' | 'ended';
  openingBalance: number;
  depositExpected: number;
  billingConfig?: TenancyBillingConfig;
}

export interface TenancyParticipant {
  id: string;
  tenancyId: string;
  tenantId: string;
  isPrimary: boolean;
}

export interface RentTerm {
  id: string;
  orgId: string;
  tenancyId: string;
  amount: number;
  dueDay: number;
  effectiveFrom: string;
  escalationRule: string;
}

export type InvoiceType = 'rent' | 'opening_balance' | 'late_fee';
export type InvoiceStatus = 'unpaid' | 'partial' | 'paid' | 'overdue' | 'waived';

export interface InvoiceLineCharge {
  label: string;
  amount: number;
}

export interface Invoice {
  id: string;
  orgId: string;
  tenancyId: string;
  tenantId: string;
  propertyId: string;
  unitId: string;
  invoiceNumber: string;
  invoiceDate?: string;
  type: InvoiceType;
  period: string; // e.g. '2026-12' or 'Opening Balance'
  amount: number; // Base rent
  otherCharges?: InvoiceLineCharge[];
  otherChargesTotal?: number;
  discountAmount?: number;
  discountReason?: string;
  taxableAmount?: number;
  gstApplicable?: boolean;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
  gstinOwner?: string;
  gstinTenant?: string;
  dueDate: string;
  status: InvoiceStatus;
  sentToTenant?: boolean;
  sentAt?: string;
  escalationRuleId?: string;
  createdAt: string;
}

export type PaymentMethod = 'upi' | 'cash' | 'bank_transfer';

export interface Payment {
  id: string;
  orgId: string;
  tenancyId: string;
  tenantId: string;
  propertyId: string;
  unitId: string;
  amount: number; // Negative for reversal entries
  method: PaymentMethod;
  reference: string;
  receivedOn: string;
  recordedByUserId: string;
  recordedByName: string;
  recordedByRole: UserRole;
  verificationStatus: 'verified' | 'pending_verification' | 'rejected';
  isReversal?: boolean;
  reversesPaymentId?: string;
  remarks: string;
  receiptNumber: string;
  idempotencyKey: string;
  createdAt: string;
}

export interface Allocation {
  id: string;
  orgId: string;
  paymentId: string;
  invoiceId: string;
  amount: number;
}

export interface DepositEntry {
  id: string;
  orgId: string;
  tenancyId: string;
  tenantId: string;
  propertyId: string;
  unitId: string;
  kind: 'received' | 'deduction' | 'refund';
  amount: number;
  reason: string;
  approvedByOwner: boolean;
  date: string;
}

export type AgreementStatus = 'active' | 'expiring_soon' | 'expired' | 'renewal_in_progress';

export interface Agreement {
  id: string;
  orgId: string;
  tenancyId: string;
  tenantId: string;
  propertyId: string;
  unitId: string;
  agreementNumber: string;
  templateName: string;
  version: number;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  depositAmount: number;
  noticePeriod: string;
  fileName: string;
  registrationNo?: string;
  registerBy?: string;
  status: AgreementStatus;
  notes?: string;
  createdAt: string;
}

export type ExpenseCategory =
  | 'maintenance'
  | 'repairs'
  | 'cleaning'
  | 'utilities'
  | 'property_tax'
  | 'other';

export interface Expense {
  id: string;
  orgId: string;
  propertyId: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  description: string;
  receiptFileName?: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
}

export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export interface TicketEvent {
  id: string;
  actorName: string;
  actorRole: UserRole;
  note: string;
  statusTo?: TicketStatus;
  createdAt: string;
}

export interface MaintenanceTicket {
  id: string;
  orgId: string;
  ticketNumber: string;
  propertyId: string;
  unitId: string;
  tenancyId?: string;
  tenantId?: string;
  category: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedTo?: string;
  estimatedCost?: number;
  photoNames: string[];
  createdAt: string;
  events: TicketEvent[];
}

export type DocumentCategory =
  | 'rental_agreements'
  | 'property_documents'
  | 'tenant_documents'
  | 'payment_receipts'
  | 'expense_receipts';

export interface DocumentRecord {
  id: string;
  orgId: string;
  category: DocumentCategory;
  title: string;
  propertyId?: string;
  unitId?: string;
  tenantId?: string;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  verificationStatus: 'verified' | 'pending' | 'archived';
  isPrivate: true;
}

export type EscalationRuleType =
  | 'rent_increase'
  | 'gst_applicability'
  | 'gst_rate_change'
  | 'agreement_review'
  | 'combined_billing_change';

export type EscalationRuleStatus = 'upcoming' | 'active' | 'completed' | 'cancelled';

export interface EscalationRule {
  id: string; // Rule ID
  orgId: string;
  propertyId: string;
  tenancyId: string;
  ownerId: string;
  tenantId: string;
  ruleType: EscalationRuleType;
  currentValue: string;
  revisedValue: string;
  increaseMode?: 'percentage' | 'fixed';
  increaseValue?: number;
  currentRent: number;
  revisedRent: number;
  currentGstApplicable: boolean;
  revisedGstApplicable: boolean;
  currentGstRate: number;
  revisedGstRate: number;
  effectiveDate: string;
  reviewDate: string;
  nextReviewDate?: string;
  status: EscalationRuleStatus;
  approvedByOwner: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType =
  | 'rent_due'
  | 'payment_confirmed'
  | 'agreement_expiry'
  | 'maintenance_update'
  | 'escalation_rule'
  | 'gst_change'
  | 'invoice_generated'
  | 'overdue_payment'
  | 'message';

export interface NotificationItem {
  id: string;
  orgId: string;
  userId: string;
  role: UserRole;
  type: NotificationType;
  title: string;
  titleTa: string;
  message: string;
  messageTa: string;
  isRead: boolean;
  createdAt: string;
  linkTo?: string;
}

export interface AuditLog {
  id: string;
  orgId: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  resource: string;
  resourceId: string;
  beforeSummary?: string;
  afterSummary?: string;
  result: 'success' | 'denied';
  timestamp: string;
}

export interface Invitation {
  id: string;
  orgId: string;
  role: 'manager' | 'tenant';
  code: string;
  targetName: string;
  targetPhone: string;
  targetEmail: string;
  propertyIds?: string[];
  unitId?: string;
  expiresAt: string;
  used: boolean;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  monthlyPriceInr: number;
  propertyLimit: number | 'Unlimited';
  unitLimit: number | 'Unlimited';
  userLimit: number | 'Unlimited';
  storageLimitGb: number;
  features: string[];
  isIllustrative: true;
}

export interface PlatformTransaction {
  id: string;
  transactionId: string;
  orgId: string;
  orgName: string;
  planName: string;
  amount: number;
  date: string;
  status: 'paid' | 'pending' | 'failed';
}

export interface SupportTicketMessage {
  id: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  orgId: string;
  orgName: string;
  requesterName: string;
  requesterRole: UserRole;
  subject: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'waiting_for_user' | 'resolved' | 'closed';
  createdAt: string;
  messages: SupportTicketMessage[];
}

export interface DemoAccount {
  label: string;
  role: UserRole;
  email: string;
  phone: string;
  userId: string;
  membershipId: string;
  orgId: string;
  description: string;
}
