import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { ADMIN_DEMO_ACCOUNT } from '../../data/mockData';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginAsDemo } = useAuth();
  const { addToast } = useToast();
  const [email, setEmail] = useState(ADMIN_DEMO_ACCOUNT.email);
  const [password, setPassword] = useState('admin-demo-pass');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginAsDemo('admin', email);
    if (res.ok) {
      addToast({
        type: 'info',
        title: 'Platform Admin session active (Demo)',
        message: 'Separate administrative login route.',
      });
      navigate('/admin/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-forest flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-olive">
            <ArrowLeft className="w-4 h-4" /> Public Site
          </Link>
          <BrandLogo size="sm" />
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>
            <strong>Restricted Platform Operations Route:</strong> For Rentara staff only. All actions require reason logging and audit capture.
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-black text-ink">Platform Admin Login</h1>
          <p className="text-xs text-muted mt-1">
            Isolated from landlord, manager, and tenant authentication.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">Admin Passphrase</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-forest text-white text-sm font-bold hover:bg-forest-light transition-colors"
          >
            Enter Platform Admin Portal (Demo)
          </button>
        </form>
      </div>
    </div>
  );
};
