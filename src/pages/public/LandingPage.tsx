import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  BarChart3,
  BellRing,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  DoorOpen,
  FileCheck2,
  FileText,
  FolderLock,
  History,
  KeyRound,
  Languages,
  Lock,
  Mail,
  MapPin,
  Receipt,
  Shield,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { PublicFooter } from '../../components/layout/PublicFooter';
import { INITIAL_PLANS } from '../../data/mockData';
import { formatINR } from '../../utils/format';
import { useToast } from '../../contexts/ToastContext';

const WORKFLOW_STEPS = [
  { step: 1, title: 'Register an account', desc: 'Sign up securely with your email or phone.', icon: UserPlus },
  { step: 2, title: 'Create an organisation', desc: 'Set up your landlord or agency workspace.', icon: Building2 },
  { step: 3, title: 'Add rental properties', desc: 'Record apartments, houses, or buildings.', icon: MapPin },
  { step: 4, title: 'Add units', desc: 'Define each rentable flat, floor, and rent.', icon: DoorOpen },
  { step: 5, title: 'Register tenants', desc: 'Link tenancies and opening balances.', icon: Users },
  { step: 6, title: 'Create or upload agreements', desc: 'Store signed PDFs and expiry dates.', icon: FileCheck2 },
  { step: 7, title: 'Generate monthly rent dues', desc: 'Prevent duplicate monthly invoices.', icon: Receipt },
  { step: 8, title: 'Record rent payments', desc: 'Log UPI, cash, or bank transfers & receipts.', icon: Wallet },
  { step: 9, title: 'Track maintenance requests', desc: 'Log issues, assign staff, update status.', icon: Wrench },
  { step: 10, title: 'Monitor reports & performance', desc: 'Review collections, deposits & expenses.', icon: BarChart3 },
];

const PROBLEMS_SOLUTIONS = [
  {
    problem: 'Manual rent tracking',
    issue: 'Chasing spreadsheets and bank statements to check who paid.',
    solution: 'Automated monthly dues, partial payment tracking, and clear pending balances.',
  },
  {
    problem: 'Lost agreements',
    issue: 'Searching WhatsApp and folders for signed tenancy documents.',
    solution: 'Private organisation document vault with version history and signed downloads.',
  },
  {
    problem: 'Missed renewal dates',
    issue: 'Forgetting 11-month expiries or Tamil Nadu 90-day registration windows.',
    solution: 'Automatic upcoming expiry alerts and renewal workflow reminders.',
  },
  {
    problem: 'Unorganised tenant records',
    issue: 'Duplicate profiles and unclear opening balances for mid-lease tenants.',
    solution: 'Structured Unit → Tenancy → Tenant records with opening arrears support.',
  },
  {
    problem: 'Maintenance tracking problems',
    issue: 'Repair requests lost in phone calls with no history or cost log.',
    solution: 'Ticket numbers, priority tracking, status timeline, and expense linking.',
  },
  {
    problem: 'Lack of financial transparency',
    issue: 'Mixing refundable security deposits with monthly rental income.',
    solution: 'Strict separation of rent income, held deposits, and immutable payment reversals.',
  },
];

const FEATURES = [
  {
    title: 'Property Management',
    desc: 'Organise apartments, independent houses, and commercial buildings across cities with occupancy visibility.',
    icon: Building2,
  },
  {
    title: 'Tenant Management',
    desc: 'Maintain clean tenant directories, invite links, tenancy history, and opening balances.',
    icon: Users,
  },
  {
    title: 'Rental Agreements',
    desc: 'Upload signed PDFs, track expiry dates, log Rent Authority registration, or generate printable drafts.',
    icon: FileText,
  },
  {
    title: 'Rent Collection',
    desc: 'Record UPI, Cash, and Bank Transfer payments with partial allocation and downloadable receipts.',
    icon: Wallet,
  },
  {
    title: 'Financial Dashboard',
    desc: 'Monitor monthly collection trends, income vs expenses, and property-wise dues at a glance.',
    icon: BarChart3,
  },
  {
    title: 'Security Deposits',
    desc: 'Track held deposits, approved deductions, and refundable balances completely separate from rent income.',
    icon: ShieldCheck,
  },
  {
    title: 'Maintenance Management',
    desc: 'Let tenants raise tickets with priority and photos while managers track resolution progress.',
    icon: Wrench,
  },
  {
    title: 'Document Management',
    desc: 'Store sale deeds, patta, agreements, and receipts in a private organisation-isolated vault.',
    icon: FolderLock,
  },
  {
    title: 'Tamil Language Support',
    desc: 'Switch seamlessly between English and தமிழ் across navigation, dashboards, and status labels.',
    icon: Languages,
  },
  {
    title: 'Agreement Expiry Reminders',
    desc: 'Spot agreements expiring soon or renewal-in-progress before vacancies catch you off guard.',
    icon: CalendarClock,
  },
];

const FAQS = [
  {
    q: 'Who is Rentara designed for?',
    a: 'Rentara is built for independent Indian landlords and small-to-mid property management companies managing residential and mixed portfolios, starting with strong support for Tamil Nadu.',
  },
  {
    q: 'Does Rentara collect rent online or charge gateway fees?',
    a: 'For the initial MVP, Rentara focuses on zero-fee manual payment tracking (direct UPI, cash, and bank transfer references) with instant receipts and partial payment allocation. Tenants can report offline payments for owner or manager verification.',
  },
  {
    q: 'How are security deposits handled in financial reports?',
    a: 'Security deposits are tracked in an append-only deposit ledger (received, approved deductions, refunds) and are never included in monthly rental income calculations.',
  },
  {
    q: 'Can Property Managers see all properties in my organisation?',
    a: 'No. Property Managers only see the specific properties assigned to them by the Owner, and cannot delete properties, reverse payments, or refund deposits.',
  },
  {
    q: 'Is the pricing on this page active for billing right now?',
    a: 'The subscription plans shown are illustrative for product demonstration. Live subscription billing is not active in this frontend prototype.',
  },
];

export const LandingPage: React.FC = () => {
  const { t } = useTranslation();
  const { addToast } = useToast();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contactSent, setContactSent] = useState(false);

  const handleContactSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setContactSent(true);
    addToast({
      type: 'success',
      title: 'Enquiry received (Demo)',
      message: 'Thank you for contacting Rentara. Our team will respond shortly.',
    });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-ink">
      <PublicNavbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-canvas to-sage/60 py-14 sm:py-20 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-olive-soft border border-olive/20 text-[11px] font-extrabold uppercase tracking-widest text-olive-dark">
              <Building2 className="w-3.5 h-3.5" /> Indian Rental Management SaaS
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black tracking-tight text-ink leading-[1.06]">
              {t('hero.headline')}
            </h1>

            <p className="text-base sm:text-lg text-muted leading-relaxed max-w-xl">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark shadow-sm transition-colors"
              >
                {t('hero.getStarted')} <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-border text-sm font-bold text-olive-dark hover:bg-canvas transition-colors"
              >
                {t('hero.exploreFeatures')}
              </a>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xs font-semibold text-ink/75">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-olive" /> English & தமிழ்
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-olive" /> Multi-Role Portals
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-olive" /> Partial Payment Ledger
              </span>
            </div>
          </div>

          {/* Hero Visual + Floating Dashboard Preview */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-elevated border border-border bg-white">
              <img
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85"
                alt="Modern residential apartment managed on Rentara"
                className="w-full h-[360px] sm:h-[440px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/65 via-transparent to-transparent" />

              {/* Floating Dashboard Preview Card */}
              <div className="sm:absolute sm:bottom-5 sm:left-5 sm:right-5 bg-white/95 backdrop-blur-md border border-border rounded-2xl p-4 shadow-elevated m-3 sm:m-0">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-olive">
                    GreenNest Properties · Live Snapshot (Demo)
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Dec 2026
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-2.5 rounded-xl bg-canvas border border-border">
                    <div className="text-[10px] font-bold text-muted uppercase">{t('hero.totalProperties')}</div>
                    <div className="text-lg font-black text-ink mt-0.5">3</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-canvas border border-border">
                    <div className="text-[10px] font-bold text-muted uppercase">{t('hero.occupiedUnits')}</div>
                    <div className="text-lg font-black text-ink mt-0.5">6 / 10</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-canvas border border-border">
                    <div className="text-[10px] font-bold text-muted uppercase">{t('hero.rentCollected')}</div>
                    <div className="text-lg font-black text-olive-dark mt-0.5">₹78,000</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-canvas border border-border">
                    <div className="text-[10px] font-bold text-muted uppercase">{t('hero.pendingPayments')}</div>
                    <div className="text-lg font-black text-amber-700 mt-0.5">₹44,000</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mb-10">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-olive">
              About Rentara
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-ink mt-2">
              Know who owes rent, which agreements are expiring, and what needs repair.
            </h2>
            <p className="text-base text-muted mt-3 leading-relaxed">
              Rentara replaces scattered notebooks, spreadsheets, and WhatsApp threads with one organised system built for Indian landlords, property managers, and tenants.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl border border-border bg-canvas/60">
              <div className="w-11 h-11 rounded-xl bg-olive-soft text-olive-dark flex items-center justify-center mb-4">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-ink">For Property Owners</h3>
              <p className="text-sm text-muted mt-2 leading-relaxed">
                Full portfolio control across buildings and units, rent ledger accuracy, deposit separation, expense records, and manager delegation.
              </p>
            </div>
            <div className="p-6 rounded-2xl border border-border bg-canvas/60">
              <div className="w-11 h-11 rounded-xl bg-olive-soft text-olive-dark flex items-center justify-center mb-4">
                <UserCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-ink">For Property Managers</h3>
              <p className="text-sm text-muted mt-2 leading-relaxed">
                Scoped daily operations on assigned buildings: rent follow-ups, one-tap WhatsApp reminders, ticket updates, and authorised payment entry.
              </p>
            </div>
            <div className="p-6 rounded-2xl border border-border bg-canvas/60">
              <div className="w-11 h-11 rounded-xl bg-olive-soft text-olive-dark flex items-center justify-center mb-4">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-ink">For Tenants</h3>
              <p className="text-sm text-muted mt-2 leading-relaxed">
                Transparent view of monthly rent dues, downloadable receipts, agreement copy, maintenance request tracking, and notifications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM & SOLUTION SECTION */}
      <section className="py-16 sm:py-20 bg-sage border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mb-10">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-olive">
              Problem & Solution
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-ink mt-2">
              Designed around the real headaches of rental management.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PROBLEMS_SOLUTIONS.map((item) => (
              <div
                key={item.problem}
                className="bg-white border border-border rounded-2xl p-6 shadow-card flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full">
                    <AlertCircle className="w-3.5 h-3.5" /> Problem
                  </div>
                  <h3 className="text-base font-bold text-ink mt-3">{item.problem}</h3>
                  <p className="text-xs text-muted mt-1 leading-relaxed">{item.issue}</p>
                </div>
                <div className="pt-4 border-t border-border">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-olive-dark bg-olive-soft px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Rentara Solution
                  </div>
                  <p className="text-xs font-medium text-ink mt-2 leading-relaxed">{item.solution}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW RENTARA WORKS - 10 STEP SEQUENTIAL WORKFLOW */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mb-12">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-olive">
              Sequential Workflow
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-ink mt-2">
              How Rentara Works — 10 Steps from Setup to Financial Clarity
            </h2>
            <p className="text-sm sm:text-base text-muted mt-2">
              A connected operational flow built to keep every unit, tenancy, rupee, and document in sync.
            </p>
          </div>

          {/* Desktop 5x2 Connected Grid / Mobile Vertical Timeline */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {WORKFLOW_STEPS.map((item, idx) => {
              const Icon = item.icon;
              const isLast = idx === WORKFLOW_STEPS.length - 1;
              return (
                <div key={item.step} className="relative flex flex-col">
                  <div className="flex-1 bg-canvas/70 border border-border rounded-2xl p-5 hover:border-olive/50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <span className="w-7 h-7 rounded-lg bg-olive text-white text-xs font-black flex items-center justify-center">
                        {item.step}
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-olive-soft text-olive-dark flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="text-sm font-bold text-ink">{item.title}</h3>
                    <p className="text-xs text-muted mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                  {!isLast && (
                    <div className="flex justify-center py-1.5 lg:hidden text-olive">
                      <ArrowDown className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURE SHOWCASE */}
      <section id="features" className="py-16 sm:py-20 bg-canvas border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mb-10">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-olive">
              Platform Capabilities
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-ink mt-2">
              Everything you need for daily rental operations.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bg-white border border-border rounded-2xl p-6 shadow-card hover:border-olive/40 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-olive-soft text-olive-dark flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-ink">{f.title}</h3>
                  <p className="text-xs sm:text-sm text-muted mt-2 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TRUST & SECURITY SECTION */}
      <section id="security" className="py-16 sm:py-20 bg-forest text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-olive-muted">
              Trust & Security Architecture
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Strict organisation isolation and financial integrity.
            </h2>
            <p className="text-sm text-[#D1E0DA] leading-relaxed">
              Every record belongs to an organisation (`org_id`), payments are append-only with formal reversal entries, and private documents are never exposed via public links.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: Shield,
                title: 'Role-Based Access',
                desc: 'Separate portals and permission boundaries for Owners, Property Managers, Tenants, and Platform Admins.',
              },
              {
                icon: Lock,
                title: 'Private Documents',
                desc: 'Sale deeds, agreements, and receipts stay in private storage with permission-checked signed downloads.',
              },
              {
                icon: Building2,
                title: 'Organisation-Level Isolation',
                desc: 'Each landlord organisation sees only its own properties, units, tenancies, and financial records.',
              },
              {
                icon: KeyRound,
                title: 'Secure Login & Session Cookies',
                desc: 'Backend architecture designed for Django session cookies, CSRF protection, and instant manager revocation.',
              },
              {
                icon: History,
                title: 'Immutable Activity History',
                desc: 'Every payment, reversal, deposit deduction, and permission change is logged in an append-only audit trail.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-2xl bg-white/5 border border-white/10"
                >
                  <Icon className="w-5 h-5 text-olive-muted mb-3" />
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-[#C8D8D2] mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-olive">
              Illustrative Subscription Plans
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-ink mt-2">
              Clear plans built to grow with your portfolio.
            </h2>
            <p className="text-sm text-muted mt-2">
              Illustrative pricing for demonstration only. Live subscription payment collection is not active in this MVP preview.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {INITIAL_PLANS.map((plan) => {
              const highlighted = plan.id === 'plan-pro';
              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-6 border flex flex-col justify-between ${
                    highlighted
                      ? 'border-olive bg-olive-soft/30 shadow-elevated'
                      : 'border-border bg-white shadow-card'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-ink">{plan.name}</h3>
                      {highlighted && (
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-olive text-white">
                          Popular
                        </span>
                      )}
                    </div>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-3xl font-black text-olive-dark">
                        {plan.monthlyPriceInr === 0 ? 'Free' : formatINR(plan.monthlyPriceInr)}
                      </span>
                      {plan.monthlyPriceInr > 0 && (
                        <span className="text-xs text-muted">/ month (illustrative)</span>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-border space-y-2 text-xs text-ink">
                      <div>
                        <strong>Properties:</strong> {plan.propertyLimit}
                      </div>
                      <div>
                        <strong>Units:</strong> {plan.unitLimit}
                      </div>
                      <div>
                        <strong>Team Users:</strong> {plan.userLimit}
                      </div>
                    </div>

                    <ul className="mt-4 space-y-2">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-xs text-muted">
                          <CheckCircle2 className="w-3.5 h-3.5 text-olive shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to="/register"
                    className={`mt-6 w-full text-center py-2.5 rounded-xl text-xs font-bold transition-colors ${
                      highlighted
                        ? 'bg-olive text-white hover:bg-olive-dark'
                        : 'border border-border text-olive-dark hover:bg-canvas'
                    }`}
                  >
                    Try Demo Workspace →
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-16 sm:py-20 bg-canvas border-t border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-olive">
              Frequently Asked Questions
            </div>
            <h2 className="text-3xl font-black tracking-tight text-ink mt-2">
              Common questions from landlords & managers
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white border border-border rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-ink hover:bg-canvas/40"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-muted shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-muted leading-relaxed border-t border-border/60 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="py-16 sm:py-20 bg-sage border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 bg-white border border-border rounded-2xl p-6 sm:p-8 shadow-card space-y-5">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-olive">
              Contact Rentara
            </div>
            <h2 className="text-2xl font-black text-ink">
              Talk to us about managing your properties.
            </h2>
            <div className="space-y-3 text-sm text-muted">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-olive mt-1 shrink-0" />
                <span>
                  HP Square, 99 Tank Road, Dr Sivanandha Colony, Coimbatore, Tamil Nadu 641012
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-olive shrink-0" />
                <a href="mailto:support@rentara.in" className="font-bold text-olive-dark">
                  support@rentara.in
                </a>
              </div>
              <div className="flex items-center gap-3">
                <BellRing className="w-4 h-4 text-olive shrink-0" />
                <span>Focused on 5–50 unit landlords across Tamil Nadu & India</span>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="lg:col-span-7 bg-white border border-border rounded-2xl p-6 sm:p-8 shadow-card grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-xs font-bold mb-1.5">Full Name *</label>
              <input
                required
                type="text"
                placeholder="Your name"
                className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">Email Address *</label>
              <input
                required
                type="email"
                placeholder="you@example.in"
                className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">Phone Number</label>
              <input
                type="tel"
                placeholder="+91 98422 00000"
                className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">Portfolio Size</label>
              <select className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white focus:border-olive focus:outline-none">
                <option>1–5 units</option>
                <option>5–20 units</option>
                <option>20–50 units</option>
                <option>50+ units / Property Manager</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1.5">Message *</label>
              <textarea
                required
                rows={4}
                placeholder="Tell us about your rental properties or management needs"
                className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2 flex items-center justify-between gap-4">
              <span className="text-xs text-muted">
                {contactSent ? 'Thank you — demo enquiry recorded.' : 'We respond within 1 business day.'}
              </span>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark transition-colors"
              >
                {contactSent ? 'Enquiry Sent ✓' : 'Send Enquiry →'}
              </button>
            </div>
          </form>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};
