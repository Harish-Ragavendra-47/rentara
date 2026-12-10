import { API_CONFIG, apiRequest } from '../api/client';
import { API_ENDPOINTS } from '../api/endpoints';
import { EscalationRule, Invoice, PropertyGstConfig, TenancyBillingConfig } from '../types';
import { calculateGstBreakdown, GstCalculationInput } from '../utils/calculations';

export const billingService = {
  async calculateGst(input: GstCalculationInput) {
    if (API_CONFIG.useDemoMode) {
      return calculateGstBreakdown(input);
    }
    return apiRequest(API_ENDPOINTS.gst.calculate, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async savePropertyGstConfig(propertyId: string, config: PropertyGstConfig) {
    if (API_CONFIG.useDemoMode) return config;
    return apiRequest(API_ENDPOINTS.gst.propertyConfig(propertyId), {
      method: 'PATCH',
      body: JSON.stringify(config),
    });
  },

  async saveTenancyBillingConfig(tenancyId: string, config: TenancyBillingConfig) {
    if (API_CONFIG.useDemoMode) return config;
    return apiRequest(API_ENDPOINTS.gst.tenancyConfig(tenancyId), {
      method: 'PATCH',
      body: JSON.stringify(config),
    });
  },

  async createEscalationRule(rule: Omit<EscalationRule, 'id' | 'createdAt' | 'updatedAt'>) {
    if (API_CONFIG.useDemoMode) return rule;
    return apiRequest(API_ENDPOINTS.escalations.list, {
      method: 'POST',
      body: JSON.stringify(rule),
    });
  },

  async generateAndSendInvoice(invoice: Invoice) {
    if (API_CONFIG.useDemoMode) return invoice;
    return apiRequest(API_ENDPOINTS.rent.generateInvoice, {
      method: 'POST',
      body: JSON.stringify(invoice),
    });
  },
};
