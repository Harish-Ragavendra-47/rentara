import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  Agreement,
  Allocation,
  AuditLog,
  DepositEntry,
  DocumentRecord,
  EscalationRule,
  Expense,
  Invitation,
  Invoice,
  InvoiceLineCharge,
  MaintenanceTicket,
  ManagerPermissions,
  NotificationItem,
  NotificationType,
  Payment,
  PaymentMethod,
  PlatformTransaction,
  Property,
  PropertyAssignment,
  PropertyGstConfig,
  RentTerm,
  SubscriptionPlan,
  SupportTicket,
  Tenancy,
  TenancyBillingConfig,
  TenancyParticipant,
  Tenant,
  TicketPriority,
  TicketStatus,
  Unit,
} from '../types';
import {
  INITIAL_AGREEMENTS,
  INITIAL_ALLOCATIONS,
  INITIAL_ASSIGNMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_DEPOSITS,
  INITIAL_DOCUMENTS,
  INITIAL_ESCALATION_RULES,
  INITIAL_EXPENSES,
  INITIAL_INVITATIONS,
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_PLANS,
  INITIAL_PLATFORM_TRANSACTIONS,
  INITIAL_PROPERTIES,
  INITIAL_RENT_TERMS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_TENANCIES,
  INITIAL_TENANCY_PARTICIPANTS,
  INITIAL_TENANTS,
  INITIAL_TICKETS,
  INITIAL_UNITS,
} from '../data/mockData';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import {
  calculateGstBreakdown,
  evaluateEscalationDates,
  getInvoiceOutstanding,
  hasOverlappingActiveTenancy,
} from '../utils/calculations';

interface AppDataContextValue {
  // Scoped datasets (respecting org, manager assignment & tenant isolation)
  properties: Property[];
  units: Unit[];
  tenants: Tenant[];
  tenancies: Tenancy[];
  participants: TenancyParticipant[];
  rentTerms: RentTerm[];
  invoices: Invoice[];
  payments: Payment[];
  allocations: Allocation[];
  deposits: DepositEntry[];
  agreements: Agreement[];
  expenses: Expense[];
  tickets: MaintenanceTicket[];
  documents: DocumentRecord[];
  escalationRules: EscalationRule[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  assignments: PropertyAssignment[];
  invitations: Invitation[];

  // Admin datasets
  plans: SubscriptionPlan[];
  platformTransactions: PlatformTransaction[];
  supportTickets: SupportTicket[];
  allPropertiesCount: number;
  allUnitsCount: number;
  allTenantsCount: number;

  // Helpers
  assignedPropertyIds: string[];
  getTenantForTenancy: (tenancyId: string) => Tenant | undefined;
  getTenancyForUnit: (unitId: string) => Tenancy | undefined;
  getOutstandingForInvoice: (invoiceId: string) => number;

  // Mutations
  addProperty: (data: Omit<Property, 'id' | 'orgId' | 'createdAt'>) => Property | null;
  updateProperty: (id: string, patch: Partial<Property>) => void;
  addUnit: (data: Omit<Unit, 'id' | 'orgId'>) => Unit | null;
  updateUnit: (id: string, patch: Partial<Unit>) => void;
  addTenantWithTenancy: (payload: {
    name: string;
    phone: string;
    email: string;
    permanentAddress: string;
    propertyId: string;
    unitId: string;
    startDate: string;
    endDate: string;
    monthlyRent: number;
    depositExpected: number;
    openingBalance: number;
  }) => { ok: boolean; error?: string };
  updateTenant: (id: string, patch: Partial<Tenant>) => void;
  generateMonthlyDues: (period: string) => { created: number; skipped: number };
  recordPayment: (payload: {
    tenancyId: string;
    invoiceId?: string;
    amount: number;
    method: PaymentMethod;
    reference: string;
    receivedOn: string;
    remarks: string;
    asTenantReport?: boolean;
  }) => { ok: boolean; payment?: Payment; error?: string };
  verifyReportedPayment: (paymentId: string, approve: boolean) => void;
  reversePayment: (paymentId: string, reason: string) => { ok: boolean; error?: string };
  addDepositEntry: (payload: Omit<DepositEntry, 'id' | 'orgId'>) => void;
  addAgreement: (payload: Omit<Agreement, 'id' | 'orgId' | 'createdAt' | 'version'>) => void;
  updateAgreementStatus: (id: string, status: Agreement['status'], regNo?: string) => void;
  addExpense: (payload: Omit<Expense, 'id' | 'orgId' | 'approvalStatus'>) => void;
  updateExpenseApproval: (id: string, approvalStatus: Expense['approvalStatus']) => void;
  createTicket: (payload: {
    propertyId: string;
    unitId: string;
    category: string;
    description: string;
    priority: TicketPriority;
    estimatedCost?: number;
    photoNames?: string[];
  }) => void;
  updateTicket: (
    id: string,
    patch: { status?: TicketStatus; assignedTo?: string; note?: string; estimatedCost?: number }
  ) => void;
  uploadDocument: (payload: Omit<DocumentRecord, 'id' | 'orgId' | 'uploadedAt' | 'isPrivate'>) => void;
  inviteManager: (payload: {
    name: string;
    email: string;
    phone: string;
    propertyIds: string[];
    permissions: ManagerPermissions;
  }) => Invitation;
  inviteTenant: (payload: {
    name: string;
    email: string;
    phone: string;
    unitId: string;
    propertyId: string;
  }) => Invitation;
  updateManagerPermissions: (membershipId: string, permissions: ManagerPermissions, propertyIds: string[]) => void;
  revokeManager: (membershipId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateOrganization: (patch: { name?: string; address?: string; gstRegistered?: boolean; gstin?: string; planId?: string }) => void;

  // Admin actions
  updatePlan: (id: string, patch: Partial<SubscriptionPlan>) => void;
  updateSupportTicket: (id: string, patch: Partial<SupportTicket>) => void;
  replySupportTicket: (id: string, body: string) => void;
  createSupportTicket: (subject: string, priority: SupportTicket['priority'], body: string) => void;

  // GST, Billing & Escalation Rules actions
  updatePropertyGstConfig: (propertyId: string, config: PropertyGstConfig) => void;
  updateTenancyBillingConfig: (tenancyId: string, config: TenancyBillingConfig) => void;
  createEscalationRule: (
    payload: Omit<EscalationRule, 'id' | 'orgId' | 'createdAt' | 'updatedAt'>
  ) => EscalationRule | null;
  updateEscalationRule: (id: string, patch: Partial<EscalationRule>) => void;
  applyEscalationRule: (id: string) => { ok: boolean; error?: string };
  cancelEscalationRule: (id: string, reason: string) => void;
  generateCustomInvoice: (payload: {
    tenancyId: string;
    period: string;
    dueDate: string;
    baseRent: number;
    gstApplicable: boolean;
    gstRate: number;
    otherCharges: InvoiceLineCharge[];
    discountAmount: number;
    discountReason?: string;
    sendToTenant: boolean;
  }) => { ok: boolean; invoice?: Invoice; error?: string };
  sendInvoiceToTenant: (invoiceId: string) => void;
  processScheduledEscalations: (referenceDate?: string) => {
    activatedCount: number;
    notificationsCreated: number;
  };
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentUser,
    currentMembership,
    currentOrganization,
    allMemberships,
    setAllMemberships,
    setAllOrganizations,
    setAllUsers,
  } = useAuth();
  const { addToast } = useToast();

  const [rawProperties, setRawProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [rawUnits, setRawUnits] = useState<Unit[]>(INITIAL_UNITS);
  const [rawTenants, setRawTenants] = useState<Tenant[]>(INITIAL_TENANTS);
  const [rawTenancies, setRawTenancies] = useState<Tenancy[]>(INITIAL_TENANCIES);
  const [rawParticipants, setRawParticipants] = useState<TenancyParticipant[]>(INITIAL_TENANCY_PARTICIPANTS);
  const [rawRentTerms, setRawRentTerms] = useState<RentTerm[]>(INITIAL_RENT_TERMS);
  const [rawInvoices, setRawInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [rawPayments, setRawPayments] = useState<Payment[]>(INITIAL_PAYMENTS);
  const [rawAllocations, setRawAllocations] = useState<Allocation[]>(INITIAL_ALLOCATIONS);
  const [rawDeposits, setRawDeposits] = useState<DepositEntry[]>(INITIAL_DEPOSITS);
  const [rawAgreements, setRawAgreements] = useState<Agreement[]>(INITIAL_AGREEMENTS);
  const [rawExpenses, setRawExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [rawTickets, setRawTickets] = useState<MaintenanceTicket[]>(INITIAL_TICKETS);
  const [rawDocuments, setRawDocuments] = useState<DocumentRecord[]>(INITIAL_DOCUMENTS);
  const [rawEscalationRules, setRawEscalationRules] = useState<EscalationRule[]>(INITIAL_ESCALATION_RULES);
  const [rawNotifications, setRawNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [rawAuditLogs, setRawAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [rawAssignments, setRawAssignments] = useState<PropertyAssignment[]>(INITIAL_ASSIGNMENTS);
  const [rawInvitations, setRawInvitations] = useState<Invitation[]>(INITIAL_INVITATIONS);

  const [plans, setPlans] = useState<SubscriptionPlan[]>(INITIAL_PLANS);
  const [platformTransactions] = useState<PlatformTransaction[]>(INITIAL_PLATFORM_TRANSACTIONS);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(INITIAL_SUPPORT_TICKETS);

  const activeOrgId = currentMembership?.orgId ?? '';
  const role = currentMembership?.role;

  // Assigned property IDs for managers
  const assignedPropertyIds = useMemo(() => {
    if (!currentMembership || role !== 'manager') return [];
    return rawAssignments
      .filter((a) => a.orgId === activeOrgId && a.membershipId === currentMembership.id)
      .map((a) => a.propertyId);
  }, [rawAssignments, currentMembership, role, activeOrgId]);

  // Tenant ID & tenancy IDs for tenant role
  const tenantRecord = useMemo(() => {
    if (!currentUser || role !== 'tenant') return undefined;
    return rawTenants.find((t) => t.orgId === activeOrgId && t.userId === currentUser.id);
  }, [rawTenants, currentUser, role, activeOrgId]);

  const tenantTenancyIds = useMemo(() => {
    if (!tenantRecord) return [];
    const tIds = rawParticipants.filter((p) => p.tenantId === tenantRecord.id).map((p) => p.tenancyId);
    return rawTenancies.filter((t) => t.orgId === activeOrgId && tIds.includes(t.id)).map((t) => t.id);
  }, [tenantRecord, rawParticipants, rawTenancies, activeOrgId]);

  const tenantPropertyIds = useMemo(() => {
    return rawTenancies
      .filter((t) => tenantTenancyIds.includes(t.id))
      .map((t) => t.propertyId);
  }, [rawTenancies, tenantTenancyIds]);

  const tenantUnitIds = useMemo(() => {
    return rawTenancies
      .filter((t) => tenantTenancyIds.includes(t.id))
      .map((t) => t.unitId);
  }, [rawTenancies, tenantTenancyIds]);

  // Scoped datasets enforcing Organization -> Assignment / Tenancy isolation
  const properties = useMemo(() => {
    if (role === 'admin') return [];
    const orgScoped = rawProperties.filter((p) => p.orgId === activeOrgId);
    if (role === 'manager') return orgScoped.filter((p) => assignedPropertyIds.includes(p.id));
    if (role === 'tenant') return orgScoped.filter((p) => tenantPropertyIds.includes(p.id));
    return orgScoped;
  }, [rawProperties, activeOrgId, role, assignedPropertyIds, tenantPropertyIds]);

  const units = useMemo(() => {
    if (role === 'admin') return [];
    const orgScoped = rawUnits.filter((u) => u.orgId === activeOrgId);
    if (role === 'manager') return orgScoped.filter((u) => assignedPropertyIds.includes(u.propertyId));
    if (role === 'tenant') return orgScoped.filter((u) => tenantUnitIds.includes(u.id));
    return orgScoped;
  }, [rawUnits, activeOrgId, role, assignedPropertyIds, tenantUnitIds]);

  const tenancies = useMemo(() => {
    if (role === 'admin') return [];
    const orgScoped = rawTenancies.filter((t) => t.orgId === activeOrgId);
    if (role === 'manager') return orgScoped.filter((t) => assignedPropertyIds.includes(t.propertyId));
    if (role === 'tenant') return orgScoped.filter((t) => tenantTenancyIds.includes(t.id));
    return orgScoped;
  }, [rawTenancies, activeOrgId, role, assignedPropertyIds, tenantTenancyIds]);

  const tenants = useMemo(() => {
    if (role === 'admin') return [];
    const orgScoped = rawTenants.filter((t) => t.orgId === activeOrgId);
    if (role === 'manager') {
      const scopedTenancyIds = new Set(tenancies.map((t) => t.id));
      const allowedTenantIds = new Set(
        rawParticipants.filter((p) => scopedTenancyIds.has(p.tenancyId)).map((p) => p.tenantId)
      );
      return orgScoped.filter((t) => allowedTenantIds.has(t.id));
    }
    if (role === 'tenant') {
      return tenantRecord ? [tenantRecord] : [];
    }
    return orgScoped;
  }, [rawTenants, activeOrgId, role, tenancies, rawParticipants, tenantRecord]);

  const invoices = useMemo(() => {
    if (role === 'admin') return [];
    const orgScoped = rawInvoices.filter((i) => i.orgId === activeOrgId);
    if (role === 'manager') return orgScoped.filter((i) => assignedPropertyIds.includes(i.propertyId));
    if (role === 'tenant') return orgScoped.filter((i) => tenantTenancyIds.includes(i.tenancyId));
    return orgScoped;
  }, [rawInvoices, activeOrgId, role, assignedPropertyIds, tenantTenancyIds]);

  const payments = useMemo(() => {
    if (role === 'admin') return [];
    const orgScoped = rawPayments.filter((p) => p.orgId === activeOrgId);
    if (role === 'manager') return orgScoped.filter((p) => assignedPropertyIds.includes(p.propertyId));
    if (role === 'tenant') return orgScoped.filter((p) => tenantTenancyIds.includes(p.tenancyId));
    return orgScoped;
  }, [rawPayments, activeOrgId, role, assignedPropertyIds, tenantTenancyIds]);

  const allocations = useMemo(() => {
    return rawAllocations.filter((a) => a.orgId === activeOrgId);
  }, [rawAllocations, activeOrgId]);

  const deposits = useMemo(() => {
    if (role === 'admin') return [];
    const orgScoped = rawDeposits.filter((d) => d.orgId === activeOrgId);
    if (role === 'manager') return orgScoped.filter((d) => assignedPropertyIds.includes(d.propertyId));
    if (role === 'tenant') return orgScoped.filter((d) => tenantTenancyIds.includes(d.tenancyId));
    return orgScoped;
  }, [rawDeposits, activeOrgId, role, assignedPropertyIds, tenantTenancyIds]);

  const agreements = useMemo(() => {
    if (role === 'admin') return [];
    const orgScoped = rawAgreements.filter((a) => a.orgId === activeOrgId);
    if (role === 'manager') return orgScoped.filter((a) => assignedPropertyIds.includes(a.propertyId));
    if (role === 'tenant') return orgScoped.filter((a) => tenantTenancyIds.includes(a.tenancyId));
    return orgScoped;
  }, [rawAgreements, activeOrgId, role, assignedPropertyIds, tenantTenancyIds]);

  const expenses = useMemo(() => {
    if (role !== 'owner') return [];
    return rawExpenses.filter((e) => e.orgId === activeOrgId);
  }, [rawExpenses, activeOrgId, role]);

  const tickets = useMemo(() => {
    if (role === 'admin') return [];
    const orgScoped = rawTickets.filter((t) => t.orgId === activeOrgId);
    if (role === 'manager') return orgScoped.filter((t) => assignedPropertyIds.includes(t.propertyId));
    if (role === 'tenant') return orgScoped.filter((t) => tenantUnitIds.includes(t.unitId));
    return orgScoped;
  }, [rawTickets, activeOrgId, role, assignedPropertyIds, tenantUnitIds]);

  const documents = useMemo(() => {
    if (role === 'admin') return []; // Admin cannot view tenant identity/private docs by default
    const orgScoped = rawDocuments.filter((d) => d.orgId === activeOrgId);
    if (role === 'manager') {
      return orgScoped.filter((d) => !d.propertyId || assignedPropertyIds.includes(d.propertyId));
    }
    if (role === 'tenant') {
      return orgScoped.filter(
        (d) =>
          d.tenantId === tenantRecord?.id &&
          (d.category === 'rental_agreements' ||
            d.category === 'tenant_documents' ||
            d.category === 'payment_receipts')
      );
    }
    return orgScoped;
  }, [rawDocuments, activeOrgId, role, assignedPropertyIds, tenantRecord]);

  const escalationRules = useMemo(() => {
    if (role === 'admin') return [];
    const orgScoped = rawEscalationRules.filter((r) => r.orgId === activeOrgId);
    if (role === 'manager') return orgScoped.filter((r) => assignedPropertyIds.includes(r.propertyId));
    if (role === 'tenant') return orgScoped.filter((r) => tenantTenancyIds.includes(r.tenancyId));
    return orgScoped;
  }, [rawEscalationRules, activeOrgId, role, assignedPropertyIds, tenantTenancyIds]);

  const notifications = useMemo(() => {
    if (!currentUser) return [];
    if (role === 'admin') return [];
    return rawNotifications.filter(
      (n) => n.orgId === activeOrgId && (n.userId === currentUser.id || n.role === role)
    );
  }, [rawNotifications, activeOrgId, currentUser, role]);

  const auditLogs = useMemo(() => {
    if (role === 'admin') return rawAuditLogs;
    if (role === 'owner') return rawAuditLogs.filter((l) => l.orgId === activeOrgId);
    return [];
  }, [rawAuditLogs, activeOrgId, role]);

  const assignments = useMemo(
    () => rawAssignments.filter((a) => a.orgId === activeOrgId),
    [rawAssignments, activeOrgId]
  );

  const invitations = useMemo(
    () => rawInvitations.filter((i) => i.orgId === activeOrgId),
    [rawInvitations, activeOrgId]
  );

  const appendAudit = (
    action: string,
    resource: string,
    resourceId: string,
    afterSummary?: string,
    beforeSummary?: string,
    result: 'success' | 'denied' = 'success'
  ) => {
    if (!currentUser || !currentMembership) return;
    const entry: AuditLog = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      orgId: activeOrgId,
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentMembership.role,
      action,
      resource,
      resourceId,
      beforeSummary,
      afterSummary,
      result,
      timestamp: new Date().toISOString(),
    };
    setRawAuditLogs((prev) => [entry, ...prev]);
  };

  const pushOrgNotifications = (payload: {
    type: NotificationType;
    title: string;
    titleTa: string;
    message: string;
    messageTa: string;
    tenantUserId?: string;
    ownerLink?: string;
    tenantLink?: string;
  }) => {
    const nowIso = new Date().toISOString();
    const items: NotificationItem[] = [
      {
        id: `not-own-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        orgId: activeOrgId,
        userId: currentOrganization?.ownerUserId || 'user-arun',
        role: 'owner',
        type: payload.type,
        title: payload.title,
        titleTa: payload.titleTa,
        message: payload.message,
        messageTa: payload.messageTa,
        isRead: false,
        createdAt: nowIso,
        linkTo: payload.ownerLink || '/owner/escalations',
      },
    ];
    if (payload.tenantUserId) {
      items.push({
        id: `not-ten-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        orgId: activeOrgId,
        userId: payload.tenantUserId,
        role: 'tenant',
        type: payload.type,
        title: payload.title,
        titleTa: payload.titleTa,
        message: payload.message,
        messageTa: payload.messageTa,
        isRead: false,
        createdAt: nowIso,
        linkTo: payload.tenantLink || '/tenant/payments',
      });
    }
    setRawNotifications((prev) => [...items, ...prev]);
  };

  const getTenantForTenancy = (tenancyId: string) => {
    const part = rawParticipants.find((p) => p.tenancyId === tenancyId && p.isPrimary);
    return rawTenants.find((t) => t.id === part?.tenantId);
  };

  const getTenancyForUnit = (unitId: string) => {
    return rawTenancies.find((t) => t.unitId === unitId && t.status !== 'ended');
  };

  const getOutstandingForInvoice = (invoiceId: string) => {
    const inv = rawInvoices.find((i) => i.id === invoiceId);
    if (!inv) return 0;
    return getInvoiceOutstanding(inv, rawAllocations, rawPayments);
  };

  const addProperty = (data: Omit<Property, 'id' | 'orgId' | 'createdAt'>) => {
    if (role !== 'owner') {
      addToast({ type: 'error', title: 'Permission denied', message: 'Only property owners can create properties.' });
      return null;
    }
    const newProp: Property = {
      ...data,
      id: `prop-${Date.now()}`,
      orgId: activeOrgId,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setRawProperties((prev) => [newProp, ...prev]);
    appendAudit('CREATE_PROPERTY', 'Property', newProp.id, `${newProp.name} (${newProp.city})`);
    addToast({ type: 'success', title: 'Property added', message: newProp.name });
    return newProp;
  };

  const updateProperty = (id: string, patch: Partial<Property>) => {
    if (role !== 'owner') return;
    setRawProperties((prev) => prev.map((p) => (p.id === id && p.orgId === activeOrgId ? { ...p, ...patch } : p)));
    appendAudit('UPDATE_PROPERTY', 'Property', id, Object.keys(patch).join(', '));
    addToast({ type: 'success', title: 'Property updated' });
  };

  const addUnit = (data: Omit<Unit, 'id' | 'orgId'>) => {
    if (role !== 'owner') return null;
    const newUnit: Unit = {
      ...data,
      id: `unit-${Date.now()}`,
      orgId: activeOrgId,
    };
    setRawUnits((prev) => [...prev, newUnit]);
    appendAudit('CREATE_UNIT', 'Unit', newUnit.id, `${newUnit.unitNumber} · ₹${newUnit.monthlyRent}`);
    addToast({ type: 'success', title: 'Unit added', message: `Unit ${newUnit.unitNumber}` });
    return newUnit;
  };

  const updateUnit = (id: string, patch: Partial<Unit>) => {
    setRawUnits((prev) => prev.map((u) => (u.id === id && u.orgId === activeOrgId ? { ...u, ...patch } : u)));
    appendAudit('UPDATE_UNIT', 'Unit', id, Object.keys(patch).join(', '));
    addToast({ type: 'success', title: 'Unit updated' });
  };

  const addTenantWithTenancy: AppDataContextValue['addTenantWithTenancy'] = (payload) => {
    if (hasOverlappingActiveTenancy(payload.unitId, payload.startDate, payload.endDate, rawTenancies)) {
      return {
        ok: false,
        error: 'This unit already has an active tenancy during the selected dates. Multiple active tenancies per unit are blocked.',
      };
    }

    const tenantId = `ten-${Date.now()}`;
    const tenancyId = `tcy-${Date.now()}`;
    const newTenant: Tenant = {
      id: tenantId,
      orgId: activeOrgId,
      name: payload.name,
      phone: payload.phone,
      email: payload.email,
      permanentAddress: payload.permanentAddress,
      preferredLanguage: 'en',
      status: 'active',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const newTenancy: Tenancy = {
      id: tenancyId,
      orgId: activeOrgId,
      propertyId: payload.propertyId,
      unitId: payload.unitId,
      startDate: payload.startDate,
      endDate: payload.endDate,
      status: 'active',
      openingBalance: payload.openingBalance,
      depositExpected: payload.depositExpected,
    };
    const participant: TenancyParticipant = {
      id: `tp-${Date.now()}`,
      tenancyId,
      tenantId,
      isPrimary: true,
    };
    const rentTerm: RentTerm = {
      id: `rt-${Date.now()}`,
      orgId: activeOrgId,
      tenancyId,
      amount: payload.monthlyRent,
      dueDay: 5,
      effectiveFrom: payload.startDate,
      escalationRule: '5% annual',
    };

    setRawTenants((prev) => [newTenant, ...prev]);
    setRawTenancies((prev) => [newTenancy, ...prev]);
    setRawParticipants((prev) => [...prev, participant]);
    setRawRentTerms((prev) => [...prev, rentTerm]);
    setRawUnits((prev) =>
      prev.map((u) => (u.id === payload.unitId ? { ...u, status: 'occupied', monthlyRent: payload.monthlyRent } : u))
    );

    if (payload.openingBalance > 0) {
      const openingInv: Invoice = {
        id: `inv-open-${Date.now()}`,
        orgId: activeOrgId,
        tenancyId,
        tenantId,
        propertyId: payload.propertyId,
        unitId: payload.unitId,
        invoiceNumber: `INV-OPEN-${Math.floor(100 + Math.random() * 900)}`,
        type: 'opening_balance',
        period: 'Opening Balance',
        amount: payload.openingBalance,
        gstRate: 0,
        gstAmount: 0,
        totalAmount: payload.openingBalance,
        dueDate: payload.startDate,
        status: 'unpaid',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setRawInvoices((prev) => [openingInv, ...prev]);
    }

    appendAudit('CREATE_TENANCY', 'Tenancy', tenancyId, `${payload.name} assigned with rent ₹${payload.monthlyRent}`);
    addToast({ type: 'success', title: 'Tenant & tenancy created', message: payload.name });
    return { ok: true };
  };

  const updateTenant = (id: string, patch: Partial<Tenant>) => {
    setRawTenants((prev) => prev.map((t) => (t.id === id && t.orgId === activeOrgId ? { ...t, ...patch } : t)));
    appendAudit('UPDATE_TENANT', 'Tenant', id, Object.keys(patch).join(', '));
    addToast({ type: 'success', title: 'Tenant details updated' });
  };

  const generateMonthlyDues = (period: string) => {
    let created = 0;
    let skipped = 0;
    const newInvoices: Invoice[] = [];

    tenancies
      .filter((t) => t.status === 'active')
      .forEach((tenancy) => {
        const exists = rawInvoices.some(
          (i) => i.tenancyId === tenancy.id && i.type === 'rent' && i.period === period
        );
        if (exists) {
          skipped++;
          return;
        }
        const term = rawRentTerms
          .filter((rt) => rt.tenancyId === tenancy.id)
          .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))[0];
        const tenant = getTenantForTenancy(tenancy.id);
        const prop = rawProperties.find((p) => p.id === tenancy.propertyId);
        if (!term || !tenant) return;

        const gstApplicable = Boolean(
          tenancy.billingConfig ? tenancy.billingConfig.gstApplicable : prop?.gstConfig?.gstApplicable
        );
        const gstRate = gstApplicable
          ? tenancy.billingConfig?.gstRate ?? prop?.gstConfig?.gstRate ?? 0
          : 0;
        const calc = calculateGstBreakdown({
          baseRent: term.amount,
          gstApplicable,
          gstRate,
        });

        const dueDayStr = String(term.dueDay).padStart(2, '0');
        newInvoices.push({
          id: `inv-${period}-${tenancy.unitId}-${Date.now()}`,
          orgId: activeOrgId,
          tenancyId: tenancy.id,
          tenantId: tenant.id,
          propertyId: tenancy.propertyId,
          unitId: tenancy.unitId,
          invoiceNumber: `INV-GN-${period.replace('-', '').slice(2)}-${String(rawInvoices.length + newInvoices.length + 1).padStart(3, '0')}`,
          invoiceDate: new Date().toISOString().slice(0, 10),
          type: 'rent',
          period,
          amount: calc.baseRent,
          otherCharges: [],
          otherChargesTotal: 0,
          discountAmount: 0,
          taxableAmount: calc.taxableAmount,
          gstApplicable: calc.gstApplicable,
          gstRate: calc.gstRate,
          gstAmount: calc.gstAmount,
          totalAmount: calc.totalPayable,
          gstinOwner: currentOrganization?.gstRegistered ? currentOrganization.gstin : undefined,
          gstinTenant: tenancy.billingConfig?.tenantGstin,
          dueDate: `${period}-${dueDayStr}`,
          status: 'unpaid',
          sentToTenant: true,
          sentAt: new Date().toISOString(),
          createdAt: new Date().toISOString().slice(0, 10),
        });
        created++;
      });

    if (newInvoices.length > 0) {
      setRawInvoices((prev) => [...newInvoices, ...prev]);
      appendAudit('GENERATE_INVOICES', 'InvoiceBatch', period, `Created ${created} invoices (skipped ${skipped} existing)`);
    }
    addToast({
      type: created > 0 ? 'success' : 'info',
      title: created > 0 ? `Generated ${created} rent due(s)` : 'No duplicate dues created',
      message: skipped > 0 ? `${skipped} tenancy due(s) already existed for ${period}.` : undefined,
    });
    return { created, skipped };
  };

  const syncInvoiceStatuses = (nextAllocs: Allocation[], nextPayments: Payment[]) => {
    setRawInvoices((prev) =>
      prev.map((inv) => {
        if (inv.status === 'waived') return inv;
        const outstanding = getInvoiceOutstanding(inv, nextAllocs, nextPayments);
        if (outstanding === 0) return { ...inv, status: 'paid' };
        if (outstanding < inv.totalAmount) return { ...inv, status: 'partial' };
        const isPastDue = inv.dueDate < '2026-12-10';
        return { ...inv, status: isPastDue ? 'overdue' : 'unpaid' };
      })
    );
  };

  const recordPayment: AppDataContextValue['recordPayment'] = (payload) => {
    if (!currentUser || !currentMembership) return { ok: false, error: 'Not signed in.' };
    if (payload.amount <= 0) return { ok: false, error: 'Payment amount must be greater than zero.' };

    const tenancy = rawTenancies.find((t) => t.id === payload.tenancyId && t.orgId === activeOrgId);
    const tenant = getTenantForTenancy(payload.tenancyId);
    if (!tenancy || !tenant) return { ok: false, error: 'Tenancy not found.' };

    const isPendingReport = Boolean(payload.asTenantReport || role === 'tenant');
    const paymentId = `pay-${Date.now()}`;
    const receiptNumber = isPendingReport
      ? `PEND-${Math.floor(1000 + Math.random() * 9000)}`
      : `RCT-GN-${new Date().toISOString().slice(2, 7).replace('-', '')}-${String(rawPayments.length + 1).padStart(3, '0')}`;

    const newPayment: Payment = {
      id: paymentId,
      orgId: activeOrgId,
      tenancyId: tenancy.id,
      tenantId: tenant.id,
      propertyId: tenancy.propertyId,
      unitId: tenancy.unitId,
      amount: payload.amount,
      method: payload.method,
      reference: payload.reference || `${payload.method.toUpperCase()}-${Date.now().toString().slice(-6)}`,
      receivedOn: payload.receivedOn,
      recordedByUserId: currentUser.id,
      recordedByName: currentUser.name,
      recordedByRole: currentMembership.role,
      verificationStatus: isPendingReport ? 'pending_verification' : 'verified',
      remarks: payload.remarks,
      receiptNumber,
      idempotencyKey: `idem-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    const nextPayments = [newPayment, ...rawPayments];
    setRawPayments(nextPayments);

    // Allocate verified payments to selected invoice or oldest due invoices (FIFO)
    let nextAllocs = [...rawAllocations];
    if (!isPendingReport) {
      let remainingToAllocate = payload.amount;
      const candidateInvoices = rawInvoices
        .filter((inv) => inv.tenancyId === tenancy.id && inv.status !== 'paid' && inv.status !== 'waived')
        .sort((a, b) => {
          if (payload.invoiceId) {
            if (a.id === payload.invoiceId) return -1;
            if (b.id === payload.invoiceId) return 1;
          }
          return a.dueDate.localeCompare(b.dueDate);
        });

      for (const inv of candidateInvoices) {
        if (remainingToAllocate <= 0) break;
        const due = getInvoiceOutstanding(inv, nextAllocs, nextPayments);
        if (due <= 0) continue;
        const allocAmt = Math.min(due, remainingToAllocate);
        nextAllocs.push({
          id: `alloc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          orgId: activeOrgId,
          paymentId,
          invoiceId: inv.id,
          amount: allocAmt,
        });
        remainingToAllocate -= allocAmt;
      }

      setRawAllocations(nextAllocs);
      syncInvoiceStatuses(nextAllocs, nextPayments);

      // Manager cash fraud control: alert owner when manager records cash
      if (role === 'manager' && payload.method === 'cash') {
        setRawNotifications((prev) => [
          {
            id: `not-${Date.now()}`,
            orgId: activeOrgId,
            userId: 'user-arun',
            role: 'owner',
            type: 'payment_confirmed',
            title: 'Manager recorded cash payment',
            titleTa: 'மேலாளர் ரொக்கப் பணம் பதிவு செய்துள்ளார்',
            message: `${currentUser.name} recorded ₹${payload.amount.toLocaleString('en-IN')} cash for ${tenant.name}.`,
            messageTa: `${currentUser.name} ${tenant.name}-க்கு ₹${payload.amount.toLocaleString('en-IN')} ரொக்கப் பணம் பதிவு செய்துள்ளார்.`,
            isRead: false,
            createdAt: new Date().toISOString(),
            linkTo: '/owner/payments',
          },
          ...prev,
        ]);
      }
    }

    appendAudit(
      isPendingReport ? 'REPORT_OFFLINE_PAYMENT' : 'RECORD_PAYMENT',
      'Payment',
      paymentId,
      `${tenant.name} · ₹${payload.amount.toLocaleString('en-IN')} via ${payload.method} (${isPendingReport ? 'Pending verification' : 'Verified'})`
    );

    addToast({
      type: 'success',
      title: isPendingReport ? 'Payment reported for verification' : 'Payment recorded & receipt issued',
      message: `${receiptNumber} · ₹${payload.amount.toLocaleString('en-IN')}`,
    });

    return { ok: true, payment: newPayment };
  };

  const verifyReportedPayment = (paymentId: string, approve: boolean) => {
    if (role !== 'owner' && !(role === 'manager' && currentMembership?.permissions?.canRecordPayments)) {
      addToast({ type: 'error', title: 'Not authorised to verify payments' });
      return;
    }

    const target = rawPayments.find((p) => p.id === paymentId && p.orgId === activeOrgId);
    if (!target || target.verificationStatus !== 'pending_verification') return;

    const nextPayments = rawPayments.map((p) =>
      p.id === paymentId
        ? {
            ...p,
            verificationStatus: (approve ? 'verified' : 'rejected') as Payment['verificationStatus'],
            receiptNumber: approve ? p.receiptNumber.replace('PEND-', 'RCT-GN-') : p.receiptNumber,
          }
        : p
    );
    setRawPayments(nextPayments);

    if (approve) {
      let remaining = target.amount;
      const nextAllocs = [...rawAllocations];
      const candidateInvoices = rawInvoices
        .filter((inv) => inv.tenancyId === target.tenancyId && inv.status !== 'paid' && inv.status !== 'waived')
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

      for (const inv of candidateInvoices) {
        if (remaining <= 0) break;
        const due = getInvoiceOutstanding(inv, nextAllocs, nextPayments);
        if (due <= 0) continue;
        const allocAmt = Math.min(due, remaining);
        nextAllocs.push({
          id: `alloc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          orgId: activeOrgId,
          paymentId: target.id,
          invoiceId: inv.id,
          amount: allocAmt,
        });
        remaining -= allocAmt;
      }
      setRawAllocations(nextAllocs);
      syncInvoiceStatuses(nextAllocs, nextPayments);
    }

    appendAudit(
      approve ? 'VERIFY_PAYMENT' : 'REJECT_PAYMENT',
      'Payment',
      paymentId,
      `₹${target.amount.toLocaleString('en-IN')} ${approve ? 'verified' : 'rejected'}`
    );
    addToast({
      type: approve ? 'success' : 'warning',
      title: approve ? 'Reported payment verified' : 'Reported payment rejected',
    });
  };

  const reversePayment = (paymentId: string, reason: string) => {
    if (role !== 'owner') {
      return { ok: false, error: 'Only property owners can create payment reversal entries.' };
    }
    const orig = rawPayments.find((p) => p.id === paymentId && p.orgId === activeOrgId);
    if (!orig) return { ok: false, error: 'Original payment not found.' };
    if (orig.isReversal) return { ok: false, error: 'Cannot reverse a reversal entry.' };
    const alreadyReversed = rawPayments.some((p) => p.reversesPaymentId === paymentId);
    if (alreadyReversed) return { ok: false, error: 'This payment has already been reversed.' };

    const reversal: Payment = {
      id: `rev-${Date.now()}`,
      orgId: activeOrgId,
      tenancyId: orig.tenancyId,
      tenantId: orig.tenantId,
      propertyId: orig.propertyId,
      unitId: orig.unitId,
      amount: -orig.amount,
      method: orig.method,
      reference: `REV-${orig.reference}`,
      receivedOn: new Date().toISOString().slice(0, 10),
      recordedByUserId: currentUser!.id,
      recordedByName: currentUser!.name,
      recordedByRole: 'owner',
      verificationStatus: 'verified',
      isReversal: true,
      reversesPaymentId: orig.id,
      remarks: `Reversal: ${reason}`,
      receiptNumber: `REV-${orig.receiptNumber}`,
      idempotencyKey: `idem-rev-${orig.id}`,
      createdAt: new Date().toISOString(),
    };

    // Negate allocations on original payment so invoice balance reopens cleanly
    const origAllocs = rawAllocations.filter((a) => a.paymentId === orig.id);
    const reversalAllocs: Allocation[] = origAllocs.map((a) => ({
      id: `alloc-rev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      orgId: activeOrgId,
      paymentId: reversal.id,
      invoiceId: a.invoiceId,
      amount: -a.amount,
    }));

    const nextPayments = [reversal, ...rawPayments];
    const nextAllocs = [...rawAllocations, ...reversalAllocs];
    setRawPayments(nextPayments);
    setRawAllocations(nextAllocs);
    syncInvoiceStatuses(nextAllocs, nextPayments);

    appendAudit(
      'REVERSE_PAYMENT',
      'Payment',
      orig.id,
      `Created reversal entry ${reversal.receiptNumber} (-₹${orig.amount.toLocaleString('en-IN')}): ${reason}`,
      `Original payment ₹${orig.amount.toLocaleString('en-IN')}`
    );
    addToast({
      type: 'warning',
      title: 'Payment reversal recorded',
      message: 'Original entry preserved in immutable history; invoice balance reopened.',
    });
    return { ok: true };
  };

  const addDepositEntry = (payload: Omit<DepositEntry, 'id' | 'orgId'>) => {
    if (role !== 'owner' && payload.kind !== 'received') {
      addToast({ type: 'error', title: 'Only owners can approve deposit deductions or refunds.' });
      return;
    }
    const entry: DepositEntry = {
      ...payload,
      id: `dep-${Date.now()}`,
      orgId: activeOrgId,
    };
    setRawDeposits((prev) => [entry, ...prev]);
    appendAudit('DEPOSIT_ENTRY', 'DepositEntry', entry.id, `${entry.kind}: ₹${entry.amount} (${entry.reason})`);
    addToast({ type: 'success', title: 'Security deposit entry recorded', message: payload.reason });
  };

  const addAgreement = (payload: Omit<Agreement, 'id' | 'orgId' | 'createdAt' | 'version'>) => {
    const existingVersions = rawAgreements.filter((a) => a.tenancyId === payload.tenancyId).length;
    const newAgreement: Agreement = {
      ...payload,
      id: `agr-${Date.now()}`,
      orgId: activeOrgId,
      version: existingVersions + 1,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setRawAgreements((prev) => [newAgreement, ...prev]);
    appendAudit('CREATE_AGREEMENT', 'Agreement', newAgreement.id, `${newAgreement.agreementNumber} v${newAgreement.version}`);
    addToast({ type: 'success', title: 'Agreement saved', message: `${newAgreement.agreementNumber} (v${newAgreement.version})` });
  };

  const updateAgreementStatus = (id: string, status: Agreement['status'], regNo?: string) => {
    setRawAgreements((prev) =>
      prev.map((a) =>
        a.id === id && a.orgId === activeOrgId
          ? { ...a, status, registrationNo: regNo ?? a.registrationNo }
          : a
      )
    );
    appendAudit('UPDATE_AGREEMENT', 'Agreement', id, `Status -> ${status}`);
    addToast({ type: 'success', title: 'Agreement updated' });
  };

  const addExpense = (payload: Omit<Expense, 'id' | 'orgId' | 'approvalStatus'>) => {
    if (role !== 'owner') return;
    const item: Expense = {
      ...payload,
      id: `exp-${Date.now()}`,
      orgId: activeOrgId,
      approvalStatus: 'approved',
    };
    setRawExpenses((prev) => [item, ...prev]);
    appendAudit('CREATE_EXPENSE', 'Expense', item.id, `${item.category}: ₹${item.amount}`);
    addToast({ type: 'success', title: 'Expense recorded', message: `₹${item.amount.toLocaleString('en-IN')}` });
  };

  const updateExpenseApproval = (id: string, approvalStatus: Expense['approvalStatus']) => {
    setRawExpenses((prev) => prev.map((e) => (e.id === id && e.orgId === activeOrgId ? { ...e, approvalStatus } : e)));
    appendAudit('APPROVE_EXPENSE', 'Expense', id, `Status -> ${approvalStatus}`);
    addToast({ type: 'success', title: `Expense ${approvalStatus}` });
  };

  const createTicket: AppDataContextValue['createTicket'] = (payload) => {
    if (!currentUser || !currentMembership) return;
    const tenancy = rawTenancies.find((t) => t.unitId === payload.unitId && t.status !== 'ended');
    const tenant = tenancy ? getTenantForTenancy(tenancy.id) : undefined;
    const ticket: MaintenanceTicket = {
      id: `tkt-${Date.now()}`,
      orgId: activeOrgId,
      ticketNumber: `MNT-2026-${String(rawTickets.length + 43).padStart(3, '0')}`,
      propertyId: payload.propertyId,
      unitId: payload.unitId,
      tenancyId: tenancy?.id,
      tenantId: tenant?.id,
      category: payload.category,
      description: payload.description,
      priority: payload.priority,
      status: 'open',
      estimatedCost: payload.estimatedCost,
      photoNames: payload.photoNames ?? [],
      createdAt: new Date().toISOString().slice(0, 10),
      events: [
        {
          id: `te-${Date.now()}`,
          actorName: currentUser.name,
          actorRole: currentMembership.role,
          note: payload.description,
          statusTo: 'open',
          createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
      ],
    };
    setRawTickets((prev) => [ticket, ...prev]);
    appendAudit('CREATE_TICKET', 'MaintenanceTicket', ticket.ticketNumber, `${payload.category} (${payload.priority})`);
    addToast({ type: 'success', title: 'Maintenance ticket created', message: ticket.ticketNumber });
  };

  const updateTicket: AppDataContextValue['updateTicket'] = (id, patch) => {
    if (!currentUser || !currentMembership) return;
    setRawTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id || t.orgId !== activeOrgId) return t;
        const newEvent =
          patch.note || patch.status
            ? [
                {
                  id: `te-${Date.now()}`,
                  actorName: currentUser.name,
                  actorRole: currentMembership.role,
                  note: patch.note || `Updated status to ${patch.status}`,
                  statusTo: patch.status,
                  createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                },
              ]
            : [];
        return {
          ...t,
          status: patch.status ?? t.status,
          assignedTo: patch.assignedTo ?? t.assignedTo,
          estimatedCost: patch.estimatedCost ?? t.estimatedCost,
          events: [...t.events, ...newEvent],
        };
      })
    );
    appendAudit('UPDATE_TICKET', 'MaintenanceTicket', id, `Status: ${patch.status || 'updated'}`);
    addToast({ type: 'success', title: 'Maintenance ticket updated' });
  };

  const uploadDocument: AppDataContextValue['uploadDocument'] = (payload) => {
    const doc: DocumentRecord = {
      ...payload,
      id: `doc-${Date.now()}`,
      orgId: activeOrgId,
      uploadedAt: new Date().toISOString().slice(0, 10),
      isPrivate: true,
    };
    setRawDocuments((prev) => [doc, ...prev]);
    appendAudit('UPLOAD_DOCUMENT', 'Document', doc.id, `${doc.title} (private bucket)`);
    addToast({ type: 'success', title: 'Private document uploaded', message: doc.fileName });
  };

  const inviteManager: AppDataContextValue['inviteManager'] = (payload) => {
    const code = `MGR-${Math.random().toString(36).slice(2, 6).toUpperCase()}-2026`;
    const inv: Invitation = {
      id: `inv-${Date.now()}`,
      orgId: activeOrgId,
      role: 'manager',
      code,
      targetName: payload.name,
      targetPhone: payload.phone,
      targetEmail: payload.email,
      propertyIds: payload.propertyIds,
      expiresAt: '2026-12-31',
      used: false,
    };
    setRawInvitations((prev) => [inv, ...prev]);

    // Also create active/invited manager user & membership so owner can see/configure immediately
    const userId = `user-mgr-${Date.now()}`;
    const membershipId = `mem-mgr-${Date.now()}`;
    setAllUsers((prev) => [
      ...prev,
      {
        id: userId,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        language: 'en',
        isActive: true,
        createdAt: new Date().toISOString().slice(0, 10),
      },
    ]);
    setAllMemberships((prev) => [
      ...prev,
      {
        id: membershipId,
        orgId: activeOrgId,
        userId,
        role: 'manager',
        status: 'active',
        permissions: payload.permissions,
        createdAt: new Date().toISOString().slice(0, 10),
      },
    ]);
    setRawAssignments((prev) => [
      ...prev,
      ...payload.propertyIds.map((pid, idx) => ({
        id: `assign-${Date.now()}-${idx}`,
        orgId: activeOrgId,
        membershipId,
        propertyId: pid,
      })),
    ]);

    appendAudit('INVITE_MANAGER', 'Membership', membershipId, `${payload.name} assigned ${payload.propertyIds.length} properties`);
    addToast({ type: 'success', title: 'Manager invited', message: `Invite code: ${code}` });
    return inv;
  };

  const inviteTenant: AppDataContextValue['inviteTenant'] = (payload) => {
    const code = `TEN-${Math.random().toString(36).slice(2, 6).toUpperCase()}-2026`;
    const inv: Invitation = {
      id: `inv-${Date.now()}`,
      orgId: activeOrgId,
      role: 'tenant',
      code,
      targetName: payload.name,
      targetPhone: payload.phone,
      targetEmail: payload.email,
      propertyIds: [payload.propertyId],
      unitId: payload.unitId,
      expiresAt: '2026-12-25',
      used: false,
    };
    setRawInvitations((prev) => [inv, ...prev]);
    appendAudit('INVITE_TENANT', 'Invitation', inv.id, `Invite code ${code} for ${payload.name}`);
    addToast({ type: 'success', title: 'Tenant invite generated', message: `Code: ${code}` });
    return inv;
  };

  const updateManagerPermissions = (
    membershipId: string,
    permissions: ManagerPermissions,
    propertyIds: string[]
  ) => {
    setAllMemberships((prev) =>
      prev.map((m) => (m.id === membershipId && m.orgId === activeOrgId ? { ...m, permissions } : m))
    );
    setRawAssignments((prev) => [
      ...prev.filter((a) => !(a.membershipId === membershipId && a.orgId === activeOrgId)),
      ...propertyIds.map((pid, idx) => ({
        id: `assign-${Date.now()}-${idx}`,
        orgId: activeOrgId,
        membershipId,
        propertyId: pid,
      })),
    ]);
    appendAudit('UPDATE_MANAGER_PERMISSIONS', 'Membership', membershipId, `${propertyIds.length} properties assigned`);
    addToast({ type: 'success', title: 'Manager permissions updated' });
  };

  const revokeManager = (membershipId: string) => {
    setAllMemberships((prev) =>
      prev.map((m) => (m.id === membershipId && m.orgId === activeOrgId ? { ...m, status: 'revoked' } : m))
    );
    appendAudit('REVOKE_MANAGER', 'Membership', membershipId, 'Access revoked immediately');
    addToast({ type: 'warning', title: 'Manager access revoked', message: 'All manager sessions terminated.' });
  };

  const markNotificationRead = (id: string) => {
    setRawNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setRawNotifications((prev) =>
      prev.map((n) =>
        n.orgId === activeOrgId && (n.userId === currentUser.id || n.role === role)
          ? { ...n, isRead: true }
          : n
      )
    );
  };

  const updateOrganization: AppDataContextValue['updateOrganization'] = (patch) => {
    if (!currentOrganization) return;
    setAllOrganizations((prev) =>
      prev.map((o) => (o.id === currentOrganization.id ? { ...o, ...patch } : o))
    );
    appendAudit('UPDATE_ORGANIZATION', 'Organization', currentOrganization.id, Object.keys(patch).join(', '));
    addToast({ type: 'success', title: 'Settings saved' });
  };

  const updatePlan = (id: string, patch: Partial<SubscriptionPlan>) => {
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    addToast({ type: 'success', title: 'Subscription plan updated' });
  };

  const updateSupportTicket = (id: string, patch: Partial<SupportTicket>) => {
    setSupportTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    addToast({ type: 'success', title: 'Support ticket updated' });
  };

  const replySupportTicket = (id: string, body: string) => {
    if (!currentUser || !currentMembership) return;
    setSupportTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `sm-${Date.now()}`,
                  senderName: currentUser.name,
                  senderRole: currentMembership.role,
                  body,
                  createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                },
              ],
            }
          : t
      )
    );
    addToast({ type: 'success', title: 'Reply sent' });
  };

  const createSupportTicket = (
    subject: string,
    priority: SupportTicket['priority'],
    body: string
  ) => {
    if (!currentUser || !currentMembership) return;
    const newTicket: SupportTicket = {
      id: `sup-${Date.now()}`,
      ticketNumber: `SUP-${1050 + supportTickets.length}`,
      orgId: activeOrgId,
      orgName: currentOrganization?.name || 'Organization',
      requesterName: currentUser.name,
      requesterRole: currentMembership.role,
      subject,
      priority,
      status: 'open',
      createdAt: new Date().toISOString().slice(0, 10),
      messages: [
        {
          id: `sm-${Date.now()}`,
          senderName: currentUser.name,
          senderRole: currentMembership.role,
          body,
          createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
      ],
    };
    setSupportTickets((prev) => [newTicket, ...prev]);
    addToast({ type: 'success', title: 'Support request submitted', message: newTicket.ticketNumber });
  };

  // === GST, Billing & Escalation Rules Implementations ===
  const updatePropertyGstConfig: AppDataContextValue['updatePropertyGstConfig'] = (
    propertyId,
    config
  ) => {
    if (role !== 'owner') {
      addToast({ type: 'error', title: 'Permission denied', message: 'Only owners can configure property GST rules.' });
      return;
    }
    const targetProp = rawProperties.find((p) => p.id === propertyId && p.orgId === activeOrgId);
    if (!targetProp) return;
    setRawProperties((prev) =>
      prev.map((p) => (p.id === propertyId && p.orgId === activeOrgId ? { ...p, gstConfig: config } : p))
    );
    appendAudit(
      'UPDATE_PROPERTY_GST',
      'Property',
      propertyId,
      `GST ${config.gstApplicable ? `Enabled @ ${config.gstRate}%` : 'Disabled / Exempt'} (${config.propertyUsage})`
    );
    pushOrgNotifications({
      type: 'gst_change',
      title: `GST configuration updated for ${targetProp.name}`,
      titleTa: `${targetProp.name} சொத்திற்கான GST அமைப்பு மாற்றப்பட்டது`,
      message: config.gstApplicable
        ? `GST configured at ${config.gstRate}% (SAC ${config.hsnSacCode}). Historical invoices remain unchanged.`
        : 'GST marked not applicable / exempt for future invoices.',
      messageTa: config.gstApplicable
        ? `GST ${config.gstRate}% ஆக அமைக்கப்பட்டுள்ளது. பழைய விலைப்பட்டியல்கள் மாறாது.`
        : 'எதிர்கால விலைப்பட்டியல்களுக்கு GST விலக்கு அளிக்கப்பட்டது.',
      ownerLink: '/owner/escalations',
    });
    addToast({ type: 'success', title: 'Property GST configuration saved' });
  };

  const updateTenancyBillingConfig: AppDataContextValue['updateTenancyBillingConfig'] = (
    tenancyId,
    config
  ) => {
    if (role !== 'owner') {
      addToast({ type: 'error', title: 'Permission denied' });
      return;
    }
    const tenancy = rawTenancies.find((t) => t.id === tenancyId && t.orgId === activeOrgId);
    if (!tenancy) return;
    const tenant = getTenantForTenancy(tenancyId);
    setRawTenancies((prev) =>
      prev.map((t) => (t.id === tenancyId && t.orgId === activeOrgId ? { ...t, billingConfig: config } : t))
    );
    appendAudit(
      'UPDATE_TENANCY_BILLING',
      'Tenancy',
      tenancyId,
      `GST ${config.gstApplicable ? `${config.gstRate}%` : '0%'}; Review: ${config.agreementReviewDate || '—'}`
    );
    pushOrgNotifications({
      type: 'gst_change',
      title: `Billing & GST configuration updated`,
      titleTa: `வாடகை மற்றும் GST விவரங்கள் புதுப்பிக்கப்பட்டன`,
      message: `GST ${config.gstApplicable ? `enabled (${config.gstRate}%)` : 'not applicable'}${
        config.rentIncreaseDate ? ` · Next rent increase: ${config.rentIncreaseDate}` : ''
      }.`,
      messageTa: `GST ${config.gstApplicable ? `${config.gstRate}%` : 'இல்லை'} என அமைக்கப்பட்டுள்ளது.`,
      tenantUserId: tenant?.userId,
      ownerLink: '/owner/escalations',
      tenantLink: '/tenant/dashboard',
    });
    addToast({ type: 'success', title: 'Tenancy billing & GST config updated' });
  };

  const createEscalationRule: AppDataContextValue['createEscalationRule'] = (payload) => {
    if (role !== 'owner') {
      addToast({ type: 'error', title: 'Only owners can create escalation rules.' });
      return null;
    }
    const today = new Date().toISOString().slice(0, 10);
    const rule: EscalationRule = {
      ...payload,
      id: `ESC-GN-${String(rawEscalationRules.length + 1).padStart(3, '0')}`,
      orgId: activeOrgId,
      createdAt: today,
      updatedAt: today,
    };
    setRawEscalationRules((prev) => [rule, ...prev]);

    const tenant = rawTenants.find((t) => t.id === rule.tenantId);
    const prop = rawProperties.find((p) => p.id === rule.propertyId);
    appendAudit(
      'CREATE_ESCALATION_RULE',
      'EscalationRule',
      rule.id,
      `${rule.ruleType}: ${rule.currentValue} -> ${rule.revisedValue} (effective ${rule.effectiveDate})`
    );
    pushOrgNotifications({
      type: 'escalation_rule',
      title: `New escalation rule ${rule.id} created`,
      titleTa: `புதிய வாடகை உயர்வு விதி ${rule.id} உருவாக்கப்பட்டது`,
      message: `${prop?.name || ''}: ${rule.currentValue} → ${rule.revisedValue} effective ${rule.effectiveDate}.`,
      messageTa: `${rule.currentValue} → ${rule.revisedValue} (${rule.effectiveDate} முதல்).`,
      tenantUserId: tenant?.userId,
      ownerLink: '/owner/escalations',
      tenantLink: '/tenant/dashboard',
    });
    addToast({ type: 'success', title: 'Escalation rule created', message: rule.id });
    return rule;
  };

  const updateEscalationRule: AppDataContextValue['updateEscalationRule'] = (id, patch) => {
    if (role !== 'owner') return;
    const prevRule = rawEscalationRules.find((r) => r.id === id && r.orgId === activeOrgId);
    if (!prevRule) return;
    const today = new Date().toISOString().slice(0, 10);

    setRawEscalationRules((prev) =>
      prev.map((r) =>
        r.id === id && r.orgId === activeOrgId ? { ...r, ...patch, updatedAt: today } : r
      )
    );

    const tenant = rawTenants.find((t) => t.id === prevRule.tenantId);
    appendAudit(
      'UPDATE_ESCALATION_RULE',
      'EscalationRule',
      id,
      `Updated to ${patch.revisedValue || prevRule.revisedValue} (effective ${patch.effectiveDate || prevRule.effectiveDate})`,
      `Previous: ${prevRule.revisedValue} (effective ${prevRule.effectiveDate})`
    );
    pushOrgNotifications({
      type: 'escalation_rule',
      title: `Escalation rule ${id} updated`,
      titleTa: `வாடகை விதி ${id} புதுப்பிக்கப்பட்டது`,
      message: `Revised terms: ${patch.revisedValue || prevRule.revisedValue} effective ${
        patch.effectiveDate || prevRule.effectiveDate
      }.`,
      messageTa: `புதிய விவரம்: ${patch.revisedValue || prevRule.revisedValue}.`,
      tenantUserId: tenant?.userId,
      ownerLink: '/owner/escalations',
      tenantLink: '/tenant/dashboard',
    });
    addToast({ type: 'success', title: 'Escalation rule updated', message: `${id} history preserved in audit log.` });
  };

  const applyEscalationRule: AppDataContextValue['applyEscalationRule'] = (id) => {
    if (role !== 'owner') {
      return { ok: false, error: 'Only property owners can apply escalation rules.' };
    }
    const rule = rawEscalationRules.find((r) => r.id === id && r.orgId === activeOrgId);
    if (!rule) return { ok: false, error: 'Escalation rule not found.' };
    if (rule.status === 'cancelled' || rule.status === 'completed') {
      return { ok: false, error: `Rule is already ${rule.status}.` };
    }

    const today = new Date().toISOString().slice(0, 10);

    // 1. Append new RentTerm (never overwrite historical RentTerms or past Invoices!)
    if (rule.revisedRent !== rule.currentRent) {
      const newTerm: RentTerm = {
        id: `rt-${Date.now()}`,
        orgId: activeOrgId,
        tenancyId: rule.tenancyId,
        amount: rule.revisedRent,
        dueDay: 5,
        effectiveFrom: rule.effectiveDate,
        escalationRule: `${rule.id} (${rule.revisedValue})`,
      };
      setRawRentTerms((prev) => [...prev, newTerm]);
      const tenancy = rawTenancies.find((t) => t.id === rule.tenancyId);
      if (tenancy) {
        setRawUnits((prev) =>
          prev.map((u) => (u.id === tenancy.unitId ? { ...u, monthlyRent: rule.revisedRent } : u))
        );
      }
    }

    // 2. Update tenancy billingConfig for future invoices
    setRawTenancies((prev) =>
      prev.map((t) =>
        t.id === rule.tenancyId
          ? {
              ...t,
              billingConfig: {
                ...(t.billingConfig || {
                  billingCycle: 'monthly',
                  autoApplyApprovedEscalations: true,
                }),
                gstApplicable: rule.revisedGstApplicable,
                gstRate: rule.revisedGstApplicable ? rule.revisedGstRate : 0,
                agreementReviewDate: rule.reviewDate,
                nextReviewDate: rule.nextReviewDate,
              },
            }
          : t
      )
    );

    // 3. Mark rule active (or completed if effectiveDate <= today)
    const nextStatus = rule.effectiveDate <= today ? 'completed' : 'active';
    setRawEscalationRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: nextStatus, updatedAt: today } : r))
    );

    const tenant = rawTenants.find((t) => t.id === rule.tenantId);
    appendAudit(
      'APPLY_ESCALATION_RULE',
      'EscalationRule',
      rule.id,
      `Applied ${rule.revisedValue} effective ${rule.effectiveDate}. Historical invoices preserved.`,
      `Previous: ${rule.currentValue}`
    );
    pushOrgNotifications({
      type: 'escalation_rule',
      title: `Escalation rule ${rule.id} applied to billing`,
      titleTa: `வாடகை விதி ${rule.id} பில்லிங்கில் செயல்படுத்தப்பட்டது`,
      message: `Future invoices will use ${rule.revisedValue}. Past invoices remain unchanged.`,
      messageTa: `எதிர்கால விலைப்பட்டியல்களுக்கு ${rule.revisedValue} பொருந்தும்.`,
      tenantUserId: tenant?.userId,
      ownerLink: '/owner/escalations',
      tenantLink: '/tenant/dashboard',
    });

    addToast({
      type: 'success',
      title: `Rule ${rule.id} applied`,
      message: 'Future billing terms updated without altering historical invoices.',
    });
    return { ok: true };
  };

  const cancelEscalationRule: AppDataContextValue['cancelEscalationRule'] = (id, reason) => {
    if (role !== 'owner') return;
    const rule = rawEscalationRules.find((r) => r.id === id && r.orgId === activeOrgId);
    if (!rule) return;
    const today = new Date().toISOString().slice(0, 10);
    setRawEscalationRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'cancelled', notes: reason || r.notes, updatedAt: today } : r))
    );
    appendAudit('CANCEL_ESCALATION_RULE', 'EscalationRule', id, `Cancelled: ${reason}`);
    addToast({ type: 'warning', title: `Escalation rule ${id} cancelled` });
  };

  const generateCustomInvoice: AppDataContextValue['generateCustomInvoice'] = (payload) => {
    if (role !== 'owner' && role !== 'manager') {
      return { ok: false, error: 'Not authorised to generate invoices.' };
    }
    const tenancy = rawTenancies.find((t) => t.id === payload.tenancyId && t.orgId === activeOrgId);
    if (!tenancy) return { ok: false, error: 'Tenancy not found.' };

    const duplicate = rawInvoices.some(
      (i) => i.tenancyId === tenancy.id && i.type === 'rent' && i.period === payload.period
    );
    if (duplicate) {
      return {
        ok: false,
        error: `A rent invoice already exists for ${payload.period} on this tenancy. Duplicate rent invoices are blocked.`,
      };
    }

    const tenant = getTenantForTenancy(tenancy.id);
    if (!tenant) return { ok: false, error: 'Tenant not found.' };

    const calc = calculateGstBreakdown({
      baseRent: payload.baseRent,
      gstApplicable: payload.gstApplicable,
      gstRate: payload.gstRate,
      otherCharges: payload.otherCharges,
      discountAmount: payload.discountAmount,
    });

    const today = new Date().toISOString().slice(0, 10);
    const inv: Invoice = {
      id: `inv-${Date.now()}`,
      orgId: activeOrgId,
      tenancyId: tenancy.id,
      tenantId: tenant.id,
      propertyId: tenancy.propertyId,
      unitId: tenancy.unitId,
      invoiceNumber: `INV-GN-${payload.period.replace('-', '').slice(2)}-${String(rawInvoices.length + 1).padStart(3, '0')}`,
      invoiceDate: today,
      type: 'rent',
      period: payload.period,
      amount: calc.baseRent,
      otherCharges: payload.otherCharges,
      otherChargesTotal: calc.otherChargesTotal,
      discountAmount: calc.discountAmount,
      discountReason: payload.discountReason,
      taxableAmount: calc.taxableAmount,
      gstApplicable: calc.gstApplicable,
      gstRate: calc.gstRate,
      gstAmount: calc.gstAmount,
      totalAmount: calc.totalPayable,
      gstinOwner: currentOrganization?.gstRegistered ? currentOrganization.gstin : undefined,
      gstinTenant: tenancy.billingConfig?.tenantGstin,
      dueDate: payload.dueDate,
      status: 'unpaid',
      sentToTenant: payload.sendToTenant,
      sentAt: payload.sendToTenant ? new Date().toISOString() : undefined,
      createdAt: today,
    };

    setRawInvoices((prev) => [inv, ...prev]);
    appendAudit(
      'GENERATE_INVOICE',
      'Invoice',
      inv.id,
      `${inv.invoiceNumber} · Base ₹${calc.baseRent} + GST (${calc.gstRate}%) ₹${calc.gstAmount} = ₹${calc.totalPayable}`
    );

    if (payload.sendToTenant) {
      pushOrgNotifications({
        type: 'invoice_generated',
        title: `New invoice ${inv.invoiceNumber} (${inv.period})`,
        titleTa: `புதிய வாடகை விலைப்பட்டியல் ${inv.invoiceNumber}`,
        message: `Total payable: ₹${calc.totalPayable.toLocaleString('en-IN')} (Base ₹${calc.baseRent.toLocaleString('en-IN')}${
          calc.gstAmount > 0 ? ` + GST ₹${calc.gstAmount.toLocaleString('en-IN')}` : ''
        }). Due ${inv.dueDate}.`,
        messageTa: `மொத்த தொகை: ₹${calc.totalPayable.toLocaleString('en-IN')}. கடைசி தேதி ${inv.dueDate}.`,
        tenantUserId: tenant.userId,
        ownerLink: '/owner/invoices',
        tenantLink: '/tenant/payments',
      });
    }

    addToast({
      type: 'success',
      title: payload.sendToTenant ? 'Invoice generated & sent to tenant' : 'Invoice draft created',
      message: `${inv.invoiceNumber} · ₹${calc.totalPayable.toLocaleString('en-IN')}`,
    });
    return { ok: true, invoice: inv };
  };

  const sendInvoiceToTenant: AppDataContextValue['sendInvoiceToTenant'] = (invoiceId) => {
    const inv = rawInvoices.find((i) => i.id === invoiceId && i.orgId === activeOrgId);
    if (!inv) return;
    const tenant = rawTenants.find((t) => t.id === inv.tenantId);
    setRawInvoices((prev) =>
      prev.map((i) =>
        i.id === invoiceId ? { ...i, sentToTenant: true, sentAt: new Date().toISOString() } : i
      )
    );
    pushOrgNotifications({
      type: 'invoice_generated',
      title: `Invoice ${inv.invoiceNumber} sent`,
      titleTa: `விலைப்பட்டியல் ${inv.invoiceNumber} அனுப்பப்பட்டது`,
      message: `Amount payable: ₹${inv.totalAmount.toLocaleString('en-IN')} due on ${inv.dueDate}.`,
      messageTa: `செலுத்த வேண்டிய தொகை: ₹${inv.totalAmount.toLocaleString('en-IN')}.`,
      tenantUserId: tenant?.userId,
      ownerLink: '/owner/invoices',
      tenantLink: '/tenant/payments',
    });
    addToast({ type: 'success', title: 'Invoice sent to tenant', message: inv.invoiceNumber });
  };

  const processScheduledEscalations: AppDataContextValue['processScheduledEscalations'] = (
    referenceDate = '2026-12-10'
  ) => {
    const orgRules = rawEscalationRules.filter((r) => r.orgId === activeOrgId);
    const { dueToActivate, upcomingChanges, upcomingReviews } = evaluateEscalationDates(
      orgRules,
      referenceDate,
      30
    );

    let activatedCount = 0;
    let notificationsCreated = 0;

    dueToActivate.forEach((rule) => {
      const res = applyEscalationRule(rule.id);
      if (res.ok) activatedCount++;
    });

    upcomingChanges.forEach(({ rule, daysToEffective }) => {
      const tenant = rawTenants.find((t) => t.id === rule.tenantId);
      pushOrgNotifications({
        type: 'escalation_rule',
        title: `Upcoming rent/billing change in ${daysToEffective} day(s)`,
        titleTa: `${daysToEffective} நாட்களில் வாடகை மாற்றம்`,
        message: `${rule.id}: ${rule.currentValue} → ${rule.revisedValue} effective ${rule.effectiveDate}.`,
        messageTa: `${rule.id}: ${rule.revisedValue} (${rule.effectiveDate} முதல்).`,
        tenantUserId: tenant?.userId,
        ownerLink: '/owner/escalations',
        tenantLink: '/tenant/dashboard',
      });
      notificationsCreated += tenant?.userId ? 2 : 1;
    });

    upcomingReviews.forEach(({ rule, daysToReview }) => {
      const tenant = rawTenants.find((t) => t.id === rule.tenantId);
      pushOrgNotifications({
        type: 'agreement_expiry',
        title: `Agreement review date in ${daysToReview} day(s)`,
        titleTa: `${daysToReview} நாட்களில் ஒப்பந்த ஆய்வு தேதி`,
        message: `${rule.id} review scheduled on ${rule.reviewDate}.`,
        messageTa: `${rule.id} ஆய்வு தேதி ${rule.reviewDate}.`,
        tenantUserId: tenant?.userId,
        ownerLink: '/owner/escalations',
        tenantLink: '/tenant/agreement',
      });
      notificationsCreated += tenant?.userId ? 2 : 1;
    });

    // Check overdue invoices
    const orgOverdue = rawInvoices.filter(
      (i) => i.orgId === activeOrgId && i.status === 'overdue'
    );
    orgOverdue.forEach((inv) => {
      const tenant = rawTenants.find((t) => t.id === inv.tenantId);
      pushOrgNotifications({
        type: 'overdue_payment',
        title: `Overdue payment reminder: ${inv.invoiceNumber}`,
        titleTa: `தாமதமான வாடகை நினைவூட்டல்: ${inv.invoiceNumber}`,
        message: `Due date ${inv.dueDate} has passed for ${inv.period}.`,
        messageTa: `${inv.period} வாடகை செலுத்த வேண்டிய தேதி கடந்துவிட்டது.`,
        tenantUserId: tenant?.userId,
        ownerLink: '/owner/rent',
        tenantLink: '/tenant/payments',
      });
      notificationsCreated += tenant?.userId ? 2 : 1;
    });

    appendAudit(
      'RUN_ESCALATION_SCHEDULER',
      'Scheduler',
      referenceDate,
      `Activated ${activatedCount} rule(s); dispatched ${notificationsCreated} reminder notification(s).`
    );

    addToast({
      type: 'success',
      title: 'Scheduled processing complete',
      message: `Activated ${activatedCount} rule(s), sent ${notificationsCreated} notification(s).`,
    });

    return { activatedCount, notificationsCreated };
  };

  return (
    <AppDataContext.Provider
      value={{
        properties,
        units,
        tenants,
        tenancies,
        participants: rawParticipants,
        rentTerms: rawRentTerms.filter((r) => r.orgId === activeOrgId),
        invoices,
        payments,
        allocations,
        deposits,
        agreements,
        expenses,
        tickets,
        documents,
        escalationRules,
        notifications,
        auditLogs,
        assignments,
        invitations,
        plans,
        platformTransactions,
        supportTickets,
        allPropertiesCount: rawProperties.length,
        allUnitsCount: rawUnits.length,
        allTenantsCount: rawTenants.length,
        assignedPropertyIds,
        getTenantForTenancy,
        getTenancyForUnit,
        getOutstandingForInvoice,
        addProperty,
        updateProperty,
        addUnit,
        updateUnit,
        addTenantWithTenancy,
        updateTenant,
        generateMonthlyDues,
        recordPayment,
        verifyReportedPayment,
        reversePayment,
        addDepositEntry,
        addAgreement,
        updateAgreementStatus,
        addExpense,
        updateExpenseApproval,
        createTicket,
        updateTicket,
        uploadDocument,
        inviteManager,
        inviteTenant,
        updateManagerPermissions,
        revokeManager,
        markNotificationRead,
        markAllNotificationsRead,
        updateOrganization,
        updatePlan,
        updateSupportTicket,
        replySupportTicket,
        createSupportTicket,
        updatePropertyGstConfig,
        updateTenancyBillingConfig,
        createEscalationRule,
        updateEscalationRule,
        applyEscalationRule,
        cancelEscalationRule,
        generateCustomInvoice,
        sendInvoiceToTenant,
        processScheduledEscalations,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
