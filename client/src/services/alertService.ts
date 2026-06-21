// NetAegis Junior - Alert Service

import api from './api';
import type { Alert, AlertFilters, ApiResponse, PaginatedResponse } from '../types';

export const alertService = {
  async getAlerts(filters?: AlertFilters): Promise<PaginatedResponse<Alert>> {
    const response = await api.get<PaginatedResponse<Alert>>('/alerts', {
      params: filters,
    });
    return response.data;
  },

  async getAlertById(id: string): Promise<Alert> {
    const response = await api.get<ApiResponse<Alert>>(`/alerts/${id}`);
    return response.data.data;
  },

  async resolveAlert(id: string, notes?: string): Promise<Alert> {
    const response = await api.patch<ApiResponse<Alert>>(`/alerts/${id}/resolve`, { notes });
    return response.data.data;
  },

  async dismissAlert(id: string): Promise<Alert> {
    const response = await api.patch<ApiResponse<Alert>>(`/alerts/${id}/dismiss`);
    return response.data.data;
  },

  async getAlertStats(): Promise<{
    total: number;
    active: number;
    resolved: number;
    dismissed: number;
    bySeverity: Record<string, number>;
    byPlatform: Record<string, number>;
  }> {
    const response = await api.get<
      ApiResponse<{
        total: number;
        active: number;
        resolved: number;
        dismissed: number;
        bySeverity: Record<string, number>;
        byPlatform: Record<string, number>;
      }>
    >('/alerts/stats');
    return response.data.data;
  },

  async escalateAlert(id: string): Promise<Alert> {
    const response = await api.patch<ApiResponse<Alert>>(`/alerts/${id}/escalate`);
    return response.data.data;
  },
};

export default alertService;
