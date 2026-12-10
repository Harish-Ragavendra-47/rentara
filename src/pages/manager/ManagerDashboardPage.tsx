import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  Building2,
  CalendarClock,
  DoorOpen,
  Home,
  MessageCircle,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { buildWhatsAppLink, formatINR, formatIndianDate } from '../../utils/format';

export const ManagerDashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const {
    properties,
    units,
    invoices,
    agreements,
    tickets,
    getTenantForTenancy,
    getOutstandingForInvoice,
  } = useAppData();

  const occupiedUnits = units.filter((u) => u.status === 'occupied').length;
  const pendingInvoices = invoices
    .map((inv) => ({ ...inv, outstanding: getOutstandingForInvoice(inv.id) }))
    .filter((inv) => inv.outstanding > 0);
  const totalPendingRent = pendingInvoices.reduce((s, i) => s + i.outstanding, 0);
  const expiringAgreements = agreements.filter(
    (a) => a.status === 'expiring_soon' || a.status === 'expired'
  );
  const openTickets = tickets.filter((tkt) => tkt.status === 'open' || tkt.status === 'in_progress');

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Property Manager Operations"
        title={`${t('dashboard.goodMorning')}, ${currentUser?.name || 'Manager'}`}
        subtitle="Showing only properties assigned to you. Unassigned properties and owner billing settings remain restricted."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard label={t('dashboard.assignedProperties')} value={properties.length} subtext="Scoped access" icon={Building2} tone="olive" />
        <StatCard label={t('dashboard.totalAssignedUnits')} value={units.length} icon={DoorOpen} />
        <StatCard label={t('dashboard.occupiedUnits')} value={occupiedUnits} subtext={`of ${units.length} assigned units`} icon={Home} tone="olive" />
        <StatCard label={t('dashboard.pendingRent')} value={formatINR(totalPendingRent)} subtext={`${pendingInvoices.length} pending due(s)`} icon={AlertTriangle} tone="warning" />
        <StatCard label={t('dashboard.expiringAgreements')} value={expiringAgreements.length} icon={CalendarClock} tone={expiringAgreements.length > 0 ? 'warning' : 'olive'} />
        <StatCard label={t('dashboard.openMaintenanceTickets')} value={openTickets.length} icon={Wrench} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* One-tap WhatsApp Rent Follow-ups */}
        <div className="lg:col-span-7 bg-white border border-border rounded-2xl p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-ink">Rent Follow-ups (One-Tap WhatsApp)</h2>
              <p className="text-xs text-muted">
                Opens WhatsApp on your own phone with a prefilled reminder message. Delivery is manual via your WhatsApp account.
              </p>
            </div>
            <Link to="/manager/rent" className="text-xs font-bold text-olive hover:underline shrink-0">
              All dues →
            </Link>
          </div>

          <div className="divide-y divide-border">
            {pendingInvoices.length === 0 ? (
              <p className="text-xs text-muted py-6 text-center">All assigned unit dues are cleared.</p>
            ) : (
              pendingInvoices.map((inv) => {
                const tenant = getTenantForTenancy(inv.tenancyId);
                const unit = units.find((u) => u.id === inv.unitId);
                const prop = properties.find((p) => p.id === inv.propertyId);
                const waUrl = tenant
                  ? buildWhatsAppLink(
                      tenant.phone,
                      `Vanakkam ${tenant.name}, reminder from ${prop?.name || 'Rentara'}: ${formatINR(
                        inv.outstanding
                      )} rent balance is pending for Unit ${unit?.unitNumber || ''} (${inv.period}).`
                    )
                  : '#';

                return (
                  <div key={inv.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-ink">{tenant?.name}</div>
                      <div className="text-xs text-muted">
                        {prop?.name.split('–')[0]} · Unit {unit?.unitNumber} · Due {formatIndianDate(inv.dueDate)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-extrabold text-amber-700">{formatINR(inv.outstanding)}</span>
                      {tenant && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Open WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Permission Boundaries & Open Maintenance */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-ink">Open Maintenance Tickets</h2>
              <Link to="/manager/maintenance" className="text-xs font-bold text-olive hover:underline">
                Manage →
              </Link>
            </div>
            <div className="divide-y divide-border">
              {openTickets.map((tkt) => {
                const unit = units.find((u) => u.id === tkt.unitId);
                return (
                  <div key={tkt.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-ink">{tkt.ticketNumber} · {tkt.category}</div>
                      <div className="text-muted">Unit {unit?.unitNumber} — {tkt.description}</div>
                    </div>
                    <StatusBadge status={tkt.status} />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
              <ShieldAlert className="w-4 h-4 text-amber-700" />
              Manager Role Boundaries
            </div>
            <ul className="text-xs text-amber-900/90 space-y-1 list-disc pl-4">
              <li>Cannot access unassigned properties (e.g. Lake View Apartments).</li>
              <li>Cannot delete properties, reverse payments, or refund deposits.</li>
              <li>Cannot alter rent or agreement terms without Owner approval.</li>
              <li>Cash payments recorded by managers automatically notify the Owner.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
