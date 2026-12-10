import React from 'react';
import { CheckCircle2, Info, TrendingUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatINR, formatIndianDate } from '../../utils/format';

export const OwnerSubscriptionPage: React.FC = () => {
  const { currentOrganization, allMemberships } = useAuth();
  const { properties, units, plans, platformTransactions, updateOrganization } = useAppData();

  const currentPlan = plans.find((p) => p.id === currentOrganization?.planId) || plans[2];
  const orgMembersCount = allMemberships.filter(
    (m) => m.orgId === currentOrganization?.id && m.status === 'active'
  ).length;
  const orgTransactions = platformTransactions.filter((t) => t.orgId === currentOrganization?.id);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Plan & Usage"
        title="Subscription"
        subtitle="Illustrative subscription management UI. Live payment gateway billing is deferred from the initial MVP."
      />

      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
        <span>
          <strong>MVP Scope Notice:</strong> Subscription plan upgrades shown here update your demonstration workspace only. No real subscription charges or payment gateways are active.
        </span>
      </div>

      {/* Current Plan Summary */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-olive">Current Plan</span>
            <StatusBadge status={currentOrganization?.subscriptionStatus || 'active'} />
          </div>
          <h2 className="text-2xl font-black text-ink">{currentPlan.name}</h2>
          <p className="text-sm text-muted">
            {currentPlan.monthlyPriceInr === 0
              ? 'Free illustrative tier'
              : `${formatINR(currentPlan.monthlyPriceInr)} / month (illustrative)`}
          </p>
          <p className="text-xs text-muted">
            Valid until: <strong>{formatIndianDate(currentOrganization?.planValidUntil)}</strong>
          </p>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-canvas border border-border">
            <div className="text-xs text-muted font-semibold">Properties Used</div>
            <div className="text-xl font-black text-ink mt-1">
              {properties.length} / {currentPlan.propertyLimit}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-canvas border border-border">
            <div className="text-xs text-muted font-semibold">Units Used</div>
            <div className="text-xl font-black text-ink mt-1">
              {units.length} / {currentPlan.unitLimit}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-canvas border border-border">
            <div className="text-xs text-muted font-semibold">Org Members</div>
            <div className="text-xl font-black text-ink mt-1">
              {orgMembersCount} / {currentPlan.userLimit}
            </div>
          </div>
        </div>
      </div>

      {/* Plan Upgrade Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {plans.map((plan) => {
          const isCurrent = plan.id === currentPlan.id;
          return (
            <div
              key={plan.id}
              className={`rounded-2xl p-5 border flex flex-col justify-between ${
                isCurrent ? 'border-olive bg-olive-soft/35' : 'border-border bg-white shadow-card'
              }`}
            >
              <div>
                <h3 className="text-base font-bold text-ink">{plan.name}</h3>
                <div className="text-2xl font-black text-olive-dark mt-2">
                  {plan.monthlyPriceInr === 0 ? 'Free' : `${formatINR(plan.monthlyPriceInr)}/mo`}
                </div>
                <ul className="mt-4 space-y-1.5 text-xs text-muted">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-olive shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                disabled={isCurrent}
                onClick={() => updateOrganization({ planId: plan.id })}
                className={`mt-5 w-full py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  isCurrent
                    ? 'bg-olive-soft text-olive-dark cursor-default'
                    : 'bg-olive text-white hover:bg-olive-dark'
                }`}
              >
                {isCurrent ? 'Current Plan' : 'Select Plan (Demo)'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Billing History */}
      <div className="bg-white border border-border rounded-2xl p-5 shadow-card">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-olive" />
          <h2 className="text-base font-bold text-ink">Illustrative Subscription Billing History</h2>
        </div>
        {orgTransactions.length === 0 ? (
          <p className="text-xs text-muted">No subscription invoices recorded.</p>
        ) : (
          <div className="divide-y divide-border text-sm">
            {orgTransactions.map((tx) => (
              <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-ink">{tx.transactionId}</div>
                  <div className="text-xs text-muted">
                    {tx.planName} · {formatIndianDate(tx.date)}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">{formatINR(tx.amount)}</span>
                  <StatusBadge status={tx.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
