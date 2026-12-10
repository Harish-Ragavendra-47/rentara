import React from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, CheckCheck, CheckCircle2 } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDateTime } from '../../utils/format';

export const NotificationsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppData();

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Notification Centre"
        title={t('sidebar.notifications')}
        subtitle={`${unreadCount} unread notification(s)`}
        actions={
          unreadCount > 0 ? (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-white text-xs font-bold hover:bg-canvas"
            >
              <CheckCheck className="w-4 h-4 text-olive" /> {t('actions.markAllRead')}
            </button>
          ) : undefined
        }
      />

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="All caught up"
          description="You have no notifications right now."
        />
      ) : (
        <div className="bg-white border border-border rounded-2xl divide-y divide-border shadow-card overflow-hidden">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                !n.isRead ? 'bg-olive-soft/35' : 'bg-white'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    !n.isRead ? 'bg-olive text-white' : 'bg-canvas text-muted'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-ink">
                      {i18n.language === 'ta' ? n.titleTa : n.title}
                    </span>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-olive" aria-label="Unread" />
                    )}
                  </div>
                  <p className="text-xs text-muted mt-1">
                    {i18n.language === 'ta' ? n.messageTa : n.message}
                  </p>
                  <span className="text-[11px] text-muted mt-1.5 inline-block">
                    {formatDateTime(n.createdAt)} · <span className="capitalize">{n.type.replace('_', ' ')}</span>
                  </span>
                </div>
              </div>
              {!n.isRead && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-white text-xs font-bold hover:bg-canvas shrink-0 self-start sm:self-center"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-olive" /> Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
