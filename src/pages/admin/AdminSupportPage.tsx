import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { formatIndianDate } from '../../utils/format';
import { SupportTicket } from '../../types';

export const AdminSupportPage: React.FC = () => {
  const { supportTickets, updateSupportTicket, replySupportTicket } = useAppData();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const selected: SupportTicket | undefined = supportTickets.find((t) => t.id === selectedId);

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !replyText.trim()) return;
    replySupportTicket(selected.id, replyText.trim());
    setReplyText('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer Operations"
        title="Support Tickets"
        subtitle="Manage incoming user requests with full conversation history and priority controls."
      />

      <div className="bg-white border border-border rounded-2xl overflow-x-auto shadow-card">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-sage/60 text-[11px] font-bold uppercase text-muted">
              <th className="py-3 px-4">Ticket #</th>
              <th className="py-3 px-4">Organisation / Requester</th>
              <th className="py-3 px-4">Subject</th>
              <th className="py-3 px-4">Priority</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {supportTickets.map((tkt) => (
              <tr key={tkt.id} className="hover:bg-canvas/50">
                <td className="py-3.5 px-4 font-bold text-ink">
                  {tkt.ticketNumber}
                  <div className="text-[11px] text-muted font-normal">{formatIndianDate(tkt.createdAt)}</div>
                </td>
                <td className="py-3.5 px-4 text-xs">
                  <div className="font-semibold text-ink">{tkt.orgName}</div>
                  <div className="text-muted">{tkt.requesterName} ({tkt.requesterRole})</div>
                </td>
                <td className="py-3.5 px-4 text-xs font-medium text-ink max-w-xs">{tkt.subject}</td>
                <td className="py-3.5 px-4"><StatusBadge status={tkt.priority} /></td>
                <td className="py-3.5 px-4"><StatusBadge status={tkt.status} /></td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => setSelectedId(tkt.id)}
                    className="px-3 py-1.5 rounded-lg border border-border text-xs font-semibold hover:bg-canvas"
                  >
                    Open
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? `${selected.ticketNumber} · ${selected.subject}` : ''}
        subtitle={selected ? `${selected.orgName} · ${selected.requesterName}` : ''}
        maxWidthClass="max-w-2xl"
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Priority</label>
                <select
                  value={selected.priority}
                  onChange={(e) =>
                    updateSupportTicket(selected.id, {
                      priority: e.target.value as SupportTicket['priority'],
                    })
                  }
                  className="w-full px-3 py-2 text-xs font-semibold border border-border rounded-xl bg-white"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Status</label>
                <select
                  value={selected.status}
                  onChange={(e) =>
                    updateSupportTicket(selected.id, {
                      status: e.target.value as SupportTicket['status'],
                    })
                  }
                  className="w-full px-3 py-2 text-xs font-semibold border border-border rounded-xl bg-white"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="waiting_for_user">Waiting for User</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>

            <div className="border border-border rounded-xl p-4 bg-canvas/50 space-y-3 max-h-60 overflow-y-auto">
              {selected.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-3 rounded-xl text-xs ${
                    msg.senderRole === 'admin'
                      ? 'bg-olive-soft border border-olive/20 ml-6'
                      : 'bg-white border border-border mr-6'
                  }`}
                >
                  <div className="font-bold text-ink">
                    {msg.senderName} <span className="text-muted font-normal">({msg.createdAt})</span>
                  </div>
                  <p className="text-ink mt-1">{msg.body}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleReply} className="flex gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a support response..."
                className="flex-1 px-3.5 py-2.5 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
              >
                <Send className="w-3.5 h-3.5" /> Reply
              </button>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
};
