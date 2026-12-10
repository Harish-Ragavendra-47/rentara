import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './contexts/ToastContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AppDataProvider } from './contexts/AppDataContext';
import { PortalLayout } from './components/layout/PortalLayout';
import { UserRole } from './types';

// Public & Auth
import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';

// Owner & Shared Operations
import { OwnerDashboardPage } from './pages/owner/OwnerDashboardPage';
import { PropertiesPage } from './pages/owner/OwnerPropertiesPage';
import { UnitsPage } from './pages/owner/OwnerUnitsPage';
import { TenantsPage } from './pages/owner/OwnerTenantsPage';
import { AgreementsPage } from './pages/owner/OwnerAgreementsPage';
import { RentCollectionPage } from './pages/owner/OwnerRentPage';
import { OwnerPaymentsPage } from './pages/owner/OwnerPaymentsPage';
import { OwnerDepositsPage } from './pages/owner/OwnerDepositsPage';
import { OwnerInvoicesPage } from './pages/owner/OwnerInvoicesPage';
import { OwnerEscalationsPage } from './pages/owner/OwnerEscalationsPage';
import { OwnerExpensesPage } from './pages/owner/OwnerExpensesPage';
import { MaintenancePage } from './pages/owner/OwnerMaintenancePage';
import { DocumentsPage } from './pages/owner/OwnerDocumentsPage';
import { ReportsPage } from './pages/owner/OwnerReportsPage';
import { OwnerManagersPage } from './pages/owner/OwnerManagersPage';
import { OwnerSubscriptionPage } from './pages/owner/OwnerSubscriptionPage';
import { OwnerSettingsPage } from './pages/owner/OwnerSettingsPage';

// Manager
import { ManagerDashboardPage } from './pages/manager/ManagerDashboardPage';

// Tenant
import { TenantDashboardPage } from './pages/tenant/TenantDashboardPage';
import { TenantPropertyPage } from './pages/tenant/TenantPropertyPage';
import { TenantAgreementPage } from './pages/tenant/TenantAgreementPage';
import { TenantPaymentsPage } from './pages/tenant/TenantPaymentsPage';
import { TenantReceiptsPage } from './pages/tenant/TenantReceiptsPage';
import { TenantMaintenancePage } from './pages/tenant/TenantMaintenancePage';
import { TenantDocumentsPage } from './pages/tenant/TenantDocumentsPage';

// Shared
import { NotificationsPage } from './pages/shared/NotificationsPage';
import { ProfilePage } from './pages/shared/ProfilePage';

// Admin
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminOrganizationsPage } from './pages/admin/AdminOrganizationsPage';
import { AdminPlansPage } from './pages/admin/AdminPlansPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { AdminSupportPage } from './pages/admin/AdminSupportPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

const ProtectedPortal: React.FC<{ allowedRole: UserRole }> = ({ allowedRole }) => {
  const { isAuthenticated, currentMembership } = useAuth();

  if (!isAuthenticated || !currentMembership) {
    return <Navigate to={allowedRole === 'admin' ? '/admin/login' : '/login'} replace />;
  }

  if (currentMembership.role !== allowedRole) {
    return <Navigate to={`/${currentMembership.role}/dashboard`} replace />;
  }

  return (
    <PortalLayout role={allowedRole}>
      <Outlet />
    </PortalLayout>
  );
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppDataProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
              {/* Public Website */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Owner Portal */}
              <Route path="/owner" element={<ProtectedPortal allowedRole="owner" />}>
                <Route index element={<Navigate to="/owner/dashboard" replace />} />
                <Route path="dashboard" element={<OwnerDashboardPage />} />
                <Route path="properties" element={<PropertiesPage />} />
                <Route path="units" element={<UnitsPage />} />
                <Route path="tenants" element={<TenantsPage />} />
                <Route path="agreements" element={<AgreementsPage />} />
                <Route path="rent" element={<RentCollectionPage />} />
                <Route path="payments" element={<OwnerPaymentsPage />} />
                <Route path="deposits" element={<OwnerDepositsPage />} />
                <Route path="invoices" element={<OwnerInvoicesPage />} />
                <Route path="escalations" element={<OwnerEscalationsPage />} />
                <Route path="expenses" element={<OwnerExpensesPage />} />
                <Route path="maintenance" element={<MaintenancePage />} />
                <Route path="documents" element={<DocumentsPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="managers" element={<OwnerManagersPage />} />
                <Route path="subscription" element={<OwnerSubscriptionPage />} />
                <Route path="settings" element={<OwnerSettingsPage />} />
              </Route>

              {/* Property Manager Portal */}
              <Route path="/manager" element={<ProtectedPortal allowedRole="manager" />}>
                <Route index element={<Navigate to="/manager/dashboard" replace />} />
                <Route path="dashboard" element={<ManagerDashboardPage />} />
                <Route path="properties" element={<PropertiesPage />} />
                <Route path="units" element={<UnitsPage />} />
                <Route path="tenants" element={<TenantsPage />} />
                <Route path="agreements" element={<AgreementsPage />} />
                <Route path="rent" element={<RentCollectionPage />} />
                <Route path="maintenance" element={<MaintenancePage />} />
                <Route path="documents" element={<DocumentsPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>

              {/* Tenant Portal */}
              <Route path="/tenant" element={<ProtectedPortal allowedRole="tenant" />}>
                <Route index element={<Navigate to="/tenant/dashboard" replace />} />
                <Route path="dashboard" element={<TenantDashboardPage />} />
                <Route path="property" element={<TenantPropertyPage />} />
                <Route path="agreement" element={<TenantAgreementPage />} />
                <Route path="payments" element={<TenantPaymentsPage />} />
                <Route path="receipts" element={<TenantReceiptsPage />} />
                <Route path="maintenance" element={<TenantMaintenancePage />} />
                <Route path="documents" element={<TenantDocumentsPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>

              {/* Admin Portal */}
              <Route path="/admin" element={<ProtectedPortal allowedRole="admin" />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="users" element={<AdminUsersPage defaultRole="all" title="All Platform Users" />} />
                <Route path="owners" element={<AdminUsersPage defaultRole="owner" title="Property Owners" />} />
                <Route path="managers" element={<AdminUsersPage defaultRole="manager" title="Property Managers" />} />
                <Route path="tenants" element={<AdminUsersPage defaultRole="tenant" title="Tenants" />} />
                <Route path="organizations" element={<AdminOrganizationsPage />} />
                <Route path="subscriptions" element={<AdminPlansPage />} />
                <Route path="payments" element={<AdminPaymentsPage />} />
                <Route path="support" element={<AdminSupportPage />} />
                <Route path="audit-logs" element={<AdminAuditLogsPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              {/* Catch-all fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AppDataProvider>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
