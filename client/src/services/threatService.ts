// NetAegis Junior - Threat Service

import api from './api';
import type { Threat, ThreatAnalysis, ApiResponse, PaginatedResponse } from '../types';

export const threatService = {
  async analyzeText(text: string): Promise<ThreatAnalysis> {
    const response = await api.post<ApiResponse<ThreatAnalysis>>('/threats/analyze', { text });
    return response.data.data;
  },

  async getHistory(page: number = 1, limit: number = 20): Promise<PaginatedResponse<Threat>> {
    const response = await api.get<PaginatedResponse<Threat>>('/threats/history', {
      params: { page, limit },
    });
    return response.data;
  },

  async getThreatById(id: string): Promise<Threat> {
    const response = await api.get<ApiResponse<Threat>>(`/threats/${id}`);
    return response.data.data;
  },

  async getStats(): Promise<{
    totalThreats: number;
    threatsToday: number;
    averageRiskScore: number;
    topThreatTypes: Array<{ type: string; count: number }>;
  }> {
    const response = await api.get<
      ApiResponse<{
        totalThreats: number;
        threatsToday: number;
        averageRiskScore: number;
        topThreatTypes: Array<{ type: string; count: number }>;
      }>
    >('/threats/stats');
    return response.data.data;
  },

  async deleteThreat(id: string): Promise<void> {
    await api.delete(`/threats/${id}`);
  },
};

export default threatService;
