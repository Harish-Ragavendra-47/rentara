import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck, Users } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { DEMO_ACCOUNTS } from '../../data/mockData';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginAsDemo } = useAuth();
  const { addToast } = useToast();

  const [identifier, setIdentifier] = useState('arun.kumar@greennest.in');
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password.trim()) {
      setError('Enter your email or phone number and password.');
      return;
    }
    const res = loginAsDemo('owner', identifier);
    if (!res.ok) {
      setError(res.error || 'Unable to sign in.');
      return;
    }
    addToast({ type: 'success', title: 'Signed in (Demo Mode)' });
    navigate(res.redirectTo);
  };

  const handleSampleLogin = (role: 'owner' | 'manager' | 'tenant', email: string) => {
    const res = loginAsDemo(role, email);
    if (!res.ok) {
      setError(res.error || 'Unable to sign in.');
      return;
    }
    addToast({
      type: 'info',
      title: `Signed in as sample ${role}`,
      message: 'Demonstration session — not production authentication.',
    });
    navigate(res.redirectTo);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left Property Visual */}
      <div className="hidden lg:block lg:col-span-6 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85"
          alt="Residential property managed by Rentara"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/45 to-forest/20" />
        <div className="relative z-10 h-full flex flex-col justify-between p-10 text-white">
          <div className="bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl w-fit shadow-elevated">
            <BrandLogo size="md" />
          </div>

          <div className="max-w-lg space-y-4">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-olive-muted">
              Multi-Role Rental Workspace
            </div>
            <h1 className="text-4xl font-black tracking-tight leading-tight">
              Your Properties. Your Tenants. Your Control.
            </h1>
            <p className="text-sm text-[#E4EDE9] leading-relaxed">
              Manage properties, units, monthly rent dues, partial payments, security deposits, agreements, and maintenance tickets with strict organisation isolation.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-[#E4EDE9]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-olive-muted shrink-0" />
                <span>Organisation-level isolation</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-olive-muted shrink-0" />
                <span>Private document vault</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="lg:col-span-6 flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
        <div className="max-w-md w-full mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-olive hover:text-olive-dark"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Rentara
            </Link>
            <LanguageSwitcher compact />
          </div>

          <div>
            <div className="lg:hidden mb-4">
              <BrandLogo size="md" />
            </div>
            <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-olive">
              Welcome Back
            </div>
            <h2 className="text-3xl font-black tracking-tight text-ink mt-1">Sign in to Rentara</h2>
            <p className="text-sm text-muted mt-1">
              Access your Owner, Property Manager, or Tenant portal.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-identifier" className="block text-xs font-bold text-ink mb-1.5">
                Email or Phone Number
              </label>
              <input
                id="login-identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="arun.kumar@greennest.in or +91 98422 10450"
                className="w-full px-4 py-3 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-bold text-ink mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-11 py-3 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 font-medium text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-border text-olive focus:ring-olive"
                />
                Remember me
              </label>
              <Link to="/forgot-password" className="font-bold text-olive hover:text-olive-dark">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark transition-colors shadow-sm"
            >
              Sign In
            </button>
          </form>

          {/* Clearly Labelled Sample Demo Logins */}
          <div className="p-4 rounded-2xl bg-canvas border border-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-olive-dark">
                <Users className="w-3.5 h-3.5" /> Sample Demo Accounts (UI Preview)
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Not Production Auth
              </span>
            </div>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.userId}
                  type="button"
                  onClick={() => handleSampleLogin(acc.role as 'owner' | 'manager' | 'tenant', acc.email)}
                  className="w-full text-left p-2.5 rounded-xl bg-white border border-border hover:border-olive transition-colors flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-ink">{acc.label}</div>
                    <div className="text-[11px] text-muted truncate">{acc.description}</div>
                  </div>
                  <span className="text-[11px] font-bold text-olive shrink-0">Enter →</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted pt-2 border-t border-border">
            <span>
              New to Rentara?{' '}
              <Link to="/register" className="font-bold text-olive hover:text-olive-dark">
                Create an account
              </Link>
            </span>
            <Link to="/admin/login" className="font-semibold text-muted hover:text-ink underline">
              Platform Admin Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
