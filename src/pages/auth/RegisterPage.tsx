import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, KeyRound, UserCheck, Users } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { INITIAL_INVITATIONS } from '../../data/mockData';
import { LanguageCode } from '../../types';

type RegisterRole = 'owner' | 'manager' | 'tenant';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { registerSession, allOrganizations } = useAuth();
  const { addToast } = useToast();

  const [role, setRole] = useState<RegisterRole>('owner');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [orgName, setOrgName] = useState('');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');

  const roleCards: {
    id: RegisterRole;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'owner',
      title: 'Property Owner',
      desc: 'Create your own organisation, add properties & units, and manage rent.',
      icon: Building2,
    },
    {
      id: 'manager',
      title: 'Property Manager',
      desc: 'Join an owner’s organisation using a valid invitation code.',
      icon: UserCheck,
    },
    {
      id: 'tenant',
      title: 'Tenant',
      desc: 'Join your assigned rental unit using your property invitation code.',
      icon: Users,
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Please complete all required contact fields.');
      return;
    }

    if (role === 'owner') {
      if (!password.trim() || !orgName.trim()) {
        setError('Organisation name and password are required for Property Owners.');
        return;
      }
      const userId = `user-${Date.now()}`;
      const orgId = `org-${Date.now()}`;
      const memId = `mem-${Date.now()}`;

      registerSession(
        {
          id: userId,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          language,
          isActive: true,
          createdAt: new Date().toISOString().slice(0, 10),
        },
        {
          id: memId,
          orgId,
          userId,
          role: 'owner',
          status: 'active',
          createdAt: new Date().toISOString().slice(0, 10),
        },
        {
          id: orgId,
          name: orgName.trim(),
          city: 'Coimbatore',
          state: 'Tamil Nadu',
          timezone: 'Asia/Kolkata',
          gstRegistered: false,
          address: 'Tamil Nadu, India',
          ownerUserId: userId,
          planId: 'plan-free',
          subscriptionStatus: 'trial',
          planValidUntil: '2027-01-10',
          createdAt: new Date().toISOString().slice(0, 10),
        }
      );
      addToast({
        type: 'success',
        title: 'Owner workspace created (Demo)',
        message: `Organisation "${orgName.trim()}" is ready.`,
      });
      navigate('/owner/dashboard');
      return;
    }

    // Manager & Tenant must supply a valid organisation invitation code
    const matchedInvite = INITIAL_INVITATIONS.find(
      (i) => i.code.toUpperCase() === inviteCode.trim().toUpperCase() && i.role === role && !i.used
    );

    if (!matchedInvite) {
      setError(
        `Valid ${role} invitation code required. Self-registration without an owner invitation is disabled for data isolation. (Try demo code: ${
          role === 'manager' ? 'MGR-GREEN-2026' : 'TEN-A103-2026'
        })`
      );
      return;
    }

    const targetOrg =
      allOrganizations.find((o) => o.id === matchedInvite.orgId) || allOrganizations[0];
    const userId = `user-${Date.now()}`;
    const memId = `mem-${Date.now()}`;

    registerSession(
      {
        id: userId,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        language,
        isActive: true,
        createdAt: new Date().toISOString().slice(0, 10),
      },
      {
        id: memId,
        orgId: targetOrg.id,
        userId,
        role,
        status: 'active',
        permissions:
          role === 'manager'
            ? {
                canInviteTenants: true,
                canEditTenants: true,
                canRecordPayments: true,
                canUpdateMaintenance: true,
                canUploadDocuments: true,
              }
            : undefined,
        createdAt: new Date().toISOString().slice(0, 10),
      },
      targetOrg
    );

    addToast({
      type: 'success',
      title: `Joined ${targetOrg.name} as ${role}`,
    });
    navigate(`/${role}/dashboard`);
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-olive hover:text-olive-dark"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Website
          </Link>
          <BrandLogo size="md" />
          <LanguageSwitcher compact />
        </div>

        <div className="bg-white border border-border rounded-3xl p-6 sm:p-10 shadow-elevated">
          <div className="max-w-2xl mb-8">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-olive">
              Create Your Account
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-ink mt-1">
              Choose your role on Rentara
            </h1>
            <p className="text-sm text-muted mt-1">
              Property Managers and Tenants join via an organisation invitation code to protect landlord data isolation.
            </p>
          </div>

          {/* 3 Clear Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {roleCards.map((card) => {
              const Icon = card.icon;
              const active = role === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setRole(card.id);
                    setError('');
                  }}
                  className={`text-left p-5 rounded-2xl border-2 transition-all ${
                    active
                      ? 'border-olive bg-olive-soft/45 shadow-sm'
                      : 'border-border bg-white hover:border-olive/40'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                      active ? 'bg-olive text-white' : 'bg-canvas text-olive-dark'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="font-bold text-sm text-ink">{card.title}</div>
                  <p className="text-xs text-muted mt-1 leading-relaxed">{card.desc}</p>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Arun Kumar"
                className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.in"
                className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">Phone Number *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98422 00000"
                className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
              />
            </div>

            {(role === 'owner' || role === 'tenant') && (
              <div>
                <label className="block text-xs font-bold mb-1.5">Password *</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
                />
              </div>
            )}

            {role === 'owner' && (
              <>
                <div>
                  <label className="block text-xs font-bold mb-1.5">Organisation Name *</label>
                  <input
                    type="text"
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="e.g. GreenNest Properties"
                    className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5">Preferred Language</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                    className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white focus:border-olive focus:outline-none"
                  >
                    <option value="en">English</option>
                    <option value="ta">தமிழ் (Tamil)</option>
                  </select>
                </div>
              </>
            )}

            {(role === 'manager' || role === 'tenant') && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1.5">
                  {role === 'manager'
                    ? 'Organisation Invitation Code *'
                    : 'Property Invitation Code *'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder={role === 'manager' ? 'Demo code: MGR-GREEN-2026' : 'Demo code: TEN-A103-2026'}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
                  />
                </div>
                <p className="text-[11px] text-muted mt-1.5">
                  Invitation codes expire, are single-use, and bind your membership to the inviting organisation. Demo code:{' '}
                  <code className="font-bold text-olive-dark">
                    {role === 'manager' ? 'MGR-GREEN-2026' : 'TEN-A103-2026'}
                  </code>
                </p>
              </div>
            )}

            <div className="sm:col-span-2 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border mt-2">
              <span className="text-xs text-muted">
                Already registered?{' '}
                <Link to="/login" className="font-bold text-olive hover:text-olive-dark">
                  Sign in here
                </Link>
              </span>
              <button
                type="submit"
                className="w-full sm:w-auto px-7 py-3 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark transition-colors"
              >
                Create {role === 'owner' ? 'Owner' : role === 'manager' ? 'Manager' : 'Tenant'} Account →
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
