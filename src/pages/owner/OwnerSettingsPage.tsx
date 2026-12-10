import React, { useState } from 'react';
import { History, LifeBuoy, Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatIndianDate } from '../../utils/format';

export const OwnerSettingsPage: React.FC = () => {
  const { currentUser, currentOrganization, updateCurrentUser } = useAuth();
  const { auditLogs, updateOrganization, createSupportTicket } = useAppData();

  const [orgName, setOrgName] = useState(currentOrganization?.name || '');
  const [orgAddress, setOrgAddress] = useState(currentOrganization?.address || '');
  const [gstRegistered, setGstRegistered] = useState(Boolean(currentOrganization?.gstRegistered));
  const [gstin, setGstin] = useState(currentOrganization?.gstin || '');
  const [ownerName, setOwnerName] = useState(currentUser?.name || '');

  const [supSubject, setSupSubject] = useState('');
  const [supBody, setSupBody] = useState('');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({ name: ownerName });
    updateOrganization({
      name: orgName,
      address: orgAddress,
      gstRegistered,
      gstin: gstRegistered ? gstin : undefined,
    });
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supSubject.trim() || !supBody.trim()) return;
    createSupportTicket(supSubject.trim(), 'medium', supBody.trim());
    setSupSubject('');
    setSupBody('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace & Audit"
        title="Settings & Audit Logs"
        subtitle="Configure organisation details, language preference, support requests, and review immutable activity logs."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveSettings}
          className="lg:col-span-7 bg-white border border-border rounded-2xl p-6 shadow-card space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Organisation & Owner Profile</h2>
            <LanguageSwitcher />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Owner Name</label>
              <input type="text" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Organisation Name</label>
              <input type="text" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">Billing Address</label>
              <textarea rows={2} value={orgAddress} onChange={(e) => setOrgAddress(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">GST Registered?</label>
              <select
                value={gstRegistered ? 'yes' : 'no'}
                onChange={(e) => setGstRegistered(e.target.value === 'yes')}
                className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            {gstRegistered && (
              <div>
                <label className="block text-xs font-bold mb-1">GSTIN</label>
                <input type="text" value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="33XXXXX0000X1Z5" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark">
              <Save className="w-4 h-4" /> Save Settings
            </button>
          </div>
        </form>

        <form
          onSubmit={handleSupportSubmit}
          className="lg:col-span-5 bg-white border border-border rounded-2xl p-6 shadow-card space-y-4"
        >
          <div className="flex items-center gap-2">
            <LifeBuoy className="w-4 h-4 text-olive" />
            <h2 className="text-base font-bold text-ink">Contact Rentara Support</h2>
          </div>
          <p className="text-xs text-muted">
            Submit a support ticket to the Rentara operations team (visible in Admin Support Tickets).
          </p>
          <div>
            <label className="block text-xs font-bold mb-1">Subject</label>
            <input type="text" required value={supSubject} onChange={(e) => setSupSubject(e.target.value)} placeholder="e.g. Question on opening balances" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Details</label>
            <textarea rows={3} required value={supBody} onChange={(e) => setSupBody(e.target.value)} placeholder="Describe how we can help" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark">
            Submit Support Ticket
          </button>
        </form>
      </div>

      {/* Organisation Audit Log */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-card">
        <div className="flex items-center gap-2 mb-4">
          <History className="w-4 h-4 text-olive" />
          <h2 className="text-base font-bold text-ink">Organisation Audit Log (Append-Only)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-sage/60 text-[11px] font-bold uppercase text-muted">
                <th className="py-2.5 px-3">Actor</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Resource</th>
                <th className="py-2.5 px-3">Details</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-3 px-3 font-bold text-ink">
                    {log.actorName} <span className="text-muted font-normal">({log.actorRole})</span>
                  </td>
                  <td className="py-3 px-3 font-mono font-semibold text-olive-dark">{log.action}</td>
                  <td className="py-3 px-3 text-muted">{log.resource}</td>
                  <td className="py-3 px-3 text-ink">{log.afterSummary || '—'}</td>
                  <td className="py-3 px-3 text-muted whitespace-nowrap">
                    {formatIndianDate(log.timestamp.slice(0, 10))}
                  </td>
                  <td className="py-3 px-3">
                    <StatusBadge status={log.result === 'success' ? 'verified' : 'rejected'} label={log.result} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
