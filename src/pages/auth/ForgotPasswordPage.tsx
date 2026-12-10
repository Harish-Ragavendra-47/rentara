import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';

export const ForgotPasswordPage: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border border-border rounded-3xl p-8 shadow-elevated space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-olive">
            <ArrowLeft className="w-4 h-4" /> Back to Login
          </Link>
          <BrandLogo size="sm" />
        </div>

        {submitted ? (
          <div className="text-center space-y-3 py-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-black text-ink">Reset Instructions Sent (Demo)</h1>
            <p className="text-sm text-muted">
              If an account exists for <strong>{identifier}</strong>, Django password reset instructions would be dispatched in production.
            </p>
            <Link
              to="/login"
              className="inline-block mt-2 px-5 py-2.5 rounded-xl bg-olive text-white text-xs font-bold"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <>
            <div>
              <h1 className="text-2xl font-black text-ink">Reset your password</h1>
              <p className="text-sm text-muted mt-1">
                Enter your registered email or mobile number to request a reset link.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1.5">Email or Phone *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="arun.kumar@greennest.in"
                    className="w-full pl-10 pr-4 py-3 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark"
              >
                Send Reset Instructions
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
