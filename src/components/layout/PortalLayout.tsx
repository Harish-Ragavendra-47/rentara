import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  CreditCard,
  DoorOpen,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FolderLock,
  Home,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Receipt,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  UserCheck,
  UserCog,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppData } from '../../contexts/AppDataContext';
import { UserRole } from '../../types';
import { BrandLogo } from '../common/BrandLogo';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { DemoBanner } from '../common/DemoBanner';

interface NavItemConfig {
  to: string;
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_SIDEBAR: Record<UserRole, NavItemConfig[]> = {
  owner: [
    { to: '/owner/dashboard', labelKey: 'sidebar.dashboard', icon: LayoutDashboard },
    { to: '/owner/properties', labelKey: 'sidebar.properties', icon: Building2 },
    { to: '/owner/units', labelKey: 'sidebar.units', icon: DoorOpen },
    { to: '/owner/tenants', labelKey: 'sidebar.tenants', icon: Users },
    { to: '/owner/agreements', labelKey: 'sidebar.agreements', icon: FileCheck2 },
    { to: '/owner/rent', labelKey: 'sidebar.rentCollection', icon: Wallet },
    { to: '/owner/payments', labelKey: 'sidebar.payments', icon: CreditCard },
    { to: '/owner/deposits', labelKey: 'sidebar.deposits', icon: ShieldCheck },
    { to: '/owner/invoices', labelKey: 'sidebar.invoices', icon: FileSpreadsheet },
    { to: '/owner/escalations', labelKey: 'sidebar.escalations', icon: SlidersHorizontal },
    { to: '/owner/expenses', labelKey: 'sidebar.expenses', icon: Receipt },
    { to: '/owner/maintenance', labelKey: 'sidebar.maintenance', icon: Wrench },
    { to: '/owner/documents', labelKey: 'sidebar.documents', icon: FolderLock },
    { to: '/owner/reports', labelKey: 'sidebar.reports', icon: BarChart3 },
    { to: '/owner/managers', labelKey: 'sidebar.managers', icon: UserCog },
    { to: '/owner/subscription', labelKey: 'sidebar.subscription', icon: TrendingUp },
    { to: '/owner/settings', labelKey: 'sidebar.settings', icon: Settings },
  ],
  manager: [
    { to: '/manager/dashboard', labelKey: 'sidebar.dashboard', icon: LayoutDashboard },
    { to: '/manager/properties', labelKey: 'sidebar.assignedProperties', icon: Building2 },
    { to: '/manager/units', labelKey: 'sidebar.units', icon: DoorOpen },
    { to: '/manager/tenants', labelKey: 'sidebar.tenants', icon: Users },
    { to: '/manager/agreements', labelKey: 'sidebar.agreements', icon: FileCheck2 },
    { to: '/manager/rent', labelKey: 'sidebar.rentFollowUps', icon: Wallet },
    { to: '/manager/maintenance', labelKey: 'sidebar.maintenanceTickets', icon: Wrench },
    { to: '/manager/documents', labelKey: 'sidebar.documents', icon: FolderLock },
    { to: '/manager/reports', labelKey: 'sidebar.reports', icon: BarChart3 },
    { to: '/manager/notifications', labelKey: 'sidebar.notifications', icon: Bell },
    { to: '/manager/profile', labelKey: 'sidebar.profile', icon: UserCheck },
  ],
  tenant: [
    { to: '/tenant/dashboard', labelKey: 'sidebar.dashboard', icon: LayoutDashboard },
    { to: '/tenant/property', labelKey: 'sidebar.myProperty', icon: Home },
    { to: '/tenant/agreement', labelKey: 'sidebar.myAgreement', icon: FileText },
    { to: '/tenant/payments', labelKey: 'sidebar.rentPayments', icon: Wallet },
    { to: '/tenant/receipts', labelKey: 'sidebar.paymentReceipts', icon: Receipt },
    { to: '/tenant/maintenance', labelKey: 'sidebar.maintenanceRequests', icon: Wrench },
    { to: '/tenant/documents', labelKey: 'sidebar.myDocuments', icon: FolderLock },
    { to: '/tenant/notifications', labelKey: 'sidebar.notifications', icon: Bell },
    { to: '/tenant/profile', labelKey: 'sidebar.profile', icon: UserCheck },
  ],
  admin: [
    { to: '/admin/dashboard', labelKey: 'sidebar.dashboard', icon: LayoutDashboard },
    { to: '/admin/users', labelKey: 'sidebar.users', icon: Users },
    { to: '/admin/owners', labelKey: 'sidebar.owners', icon: UserCheck },
    { to: '/admin/managers', labelKey: 'sidebar.managers', icon: UserCog },
    { to: '/admin/tenants', labelKey: 'sidebar.tenants', icon: Users },
    { to: '/admin/organizations', labelKey: 'sidebar.organizations', icon: Building2 },
    { to: '/admin/subscriptions', labelKey: 'sidebar.subscriptionPlans', icon: TrendingUp },
    { to: '/admin/payments', labelKey: 'sidebar.payments', icon: CreditCard },
    { to: '/admin/support', labelKey: 'sidebar.supportTickets', icon: LifeBuoy },
    { to: '/admin/audit-logs', labelKey: 'sidebar.auditLogs', icon: Activity },
    { to: '/admin/analytics', labelKey: 'sidebar.platformAnalytics', icon: BarChart3 },
    { to: '/admin/settings', labelKey: 'sidebar.settings', icon: Settings },
  ],
};

interface PortalLayoutProps {
  role: UserRole;
  children: React.ReactNode;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({ role, children }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { currentUser, currentOrganization, logout } = useAuth();
  const { notifications, markNotificationRead } = useAppData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const navItems = ROLE_SIDEBAR[role];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleLogout = () => {
    logout();
    navigate(role === 'admin' ? '/admin/login' : '/login');
  };

  const roleBadgeLabel =
    role === 'owner'
      ? 'Property Owner'
      : role === 'manager'
      ? 'Property Manager'
      : role === 'tenant'
      ? 'Tenant Portal'
      : 'Platform Admin';

  const initials = (currentUser?.name || 'R')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = (
    <div className="flex flex-col h-full bg-forest text-[#DFECE7]">
      <div className="px-5 py-5 flex items-center justify-between border-b border-white/10">
        <NavLink to="/" className="focus:outline-none">
          <BrandLogo darkBg size="md" />
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-white/10">
        <div className="text-[10px] font-bold uppercase tracking-widest text-olive-muted">
          {roleBadgeLabel}
        </div>
        <div className="text-xs font-semibold text-white truncate mt-0.5">
          {currentOrganization?.name || 'Rentara Platform Operations'}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5" aria-label="Portal navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-white/15 text-white font-semibold shadow-sm'
                    : 'text-[#D6E6E0] hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0 text-olive-muted" />
              <span className="truncate">{t(item.labelKey)}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-2">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <div className="w-9 h-9 rounded-full bg-olive-soft text-olive-dark font-bold text-xs flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white truncate">{currentUser?.name}</div>
            <div className="text-[11px] text-[#9BB8AE] truncate">{currentUser?.email}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-semibold text-rose-200 hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>{t('nav.logout')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-canvas">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30 no-print">
        {SidebarContent}
      </aside>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-forest/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-border sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-border text-ink hover:bg-canvas"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-xs font-bold text-olive uppercase tracking-wider truncate">
                {roleBadgeLabel}
              </div>
              <div className="text-xs text-muted hidden sm:block truncate">
                {currentOrganization ? currentOrganization.name : 'Rentara Administration'} · 10 Dec 2026
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageSwitcher compact />

            {/* Notification Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl border border-border bg-white text-ink hover:bg-canvas transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white border border-border rounded-2xl shadow-elevated z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">{t('sidebar.notifications')}</span>
                    <span className="text-[11px] text-muted">{unreadCount} unread</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-border">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-xs text-muted text-center">No notifications.</div>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            if (n.linkTo) navigate(n.linkTo);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-canvas transition-colors flex items-start gap-2.5 ${
                            !n.isRead ? 'bg-olive-soft/35' : ''
                          }`}
                        >
                          <CheckCircle2
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              n.isRead ? 'text-muted' : 'text-olive'
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-ink">
                              {i18n.language === 'ta' ? n.titleTa : n.title}
                            </p>
                            <p className="text-[11px] text-muted mt-0.5 line-clamp-2">
                              {i18n.language === 'ta' ? n.messageTa : n.message}
                            </p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <NavLink
              to="/"
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl border border-border text-xs font-semibold text-muted hover:text-ink hover:bg-canvas"
            >
              {t('nav.home')}
            </NavLink>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <DemoBanner />
          {children}
        </main>
      </div>
    </div>
  );
};
