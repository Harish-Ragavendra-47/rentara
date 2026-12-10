import { API_CONFIG, apiRequest } from '../api/client';
import { API_ENDPOINTS } from '../api/endpoints';
import { UserRole } from '../types';

export interface LoginPayload {
  identifier: string; // email or phone
  password: string;
}

export interface RegisterOwnerPayload {
  role: 'owner';
  name: string;
  email: string;
  phone: string;
  password: string;
  organizationName: string;
  language: 'en' | 'ta';
}

export interface RegisterInvitedPayload {
  role: 'manager' | 'tenant';
  name: string;
  email: string;
  phone: string;
  password?: string;
  invitationCode: string;
}

export type RegisterPayload = RegisterOwnerPayload | RegisterInvitedPayload;

export const authService = {
  async loginWithApi(payload: LoginPayload) {
    if (API_CONFIG.useDemoMode) {
      throw new Error('DEMO_MODE_ACTIVE');
    }
    return apiRequest(API_ENDPOINTS.auth.login, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async adminLoginWithApi(payload: LoginPayload) {
    if (API_CONFIG.useDemoMode) {
      throw new Error('DEMO_MODE_ACTIVE');
    }
    return apiRequest(API_ENDPOINTS.auth.adminLogin, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async registerWithApi(payload: RegisterPayload) {
    if (API_CONFIG.useDemoMode) {
      throw new Error('DEMO_MODE_ACTIVE');
    }
    return apiRequest(API_ENDPOINTS.auth.register, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getDefaultRouteForRole(role: UserRole): string {
    switch (role) {
      case 'owner':
        return '/owner/dashboard';
      case 'manager':
        return '/manager/dashboard';
      case 'tenant':
        return '/tenant/dashboard';
      case 'admin':
        return '/admin/dashboard';
      default:
        return '/';
    }
  },
};
