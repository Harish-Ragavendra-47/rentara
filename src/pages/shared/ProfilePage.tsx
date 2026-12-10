import React, { useState } from 'react';
import { Save, UserCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';

export const ProfilePage: React.FC = () => {
  const { currentUser, currentMembership, currentOrganization, updateCurrentUser } = useAuth();
  const { addToast } = useToast();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({ name, phone, email });
    addToast({ type: 'success', title: 'Profile updated' });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        eyebrow="Account"
        title="My Profile"
        subtitle="Manage your contact details and preferred interface language."
      />

      <form onSubmit={handleSave} className="bg-white border border-border rounded-2xl p-6 shadow-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-olive-soft text-olive-dark flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-base font-bold text-ink">{currentUser?.name}</div>
              <div className="text-xs text-muted capitalize">
                {currentMembership?.role} · {currentOrganization?.name || 'Rentara Platform'}
              </div>
            </div>
          </div>
          <LanguageSwitcher />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">Full Name</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Phone Number</label>
            <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Email Address</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark">
            <Save className="w-4 h-4" /> Save Profile
          </button>
        </div>
      </form>
    </div>
  );
};
