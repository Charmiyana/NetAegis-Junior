// NetAegis Junior - Analysis Service

import api from './api';
import type { AnalysisResult, ThreatAnalysis, ApiResponse } from '../types';

export const analysisService = {
  async analyzeScreenshot(file: File): Promise<AnalysisResult> {
    const formData = new FormData();
    formData.append('screenshot', file);

    const response = await api.post<ApiResponse<AnalysisResult>>(
      '/analysis/screenshot',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      }
    );
    return response.data.data;
  },

  async analyzeVoice(file: File): Promise<AnalysisResult> {
    const formData = new FormData();
    formData.append('audio', file);

    const response = await api.post<ApiResponse<AnalysisResult>>(
      '/analysis/voice',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      }
    );
    return response.data.data;
  },

  async analyzeText(text: string): Promise<ThreatAnalysis> {
    const response = await api.post<ApiResponse<ThreatAnalysis>>('/analysis/text', { text });
    return response.data.data;
  },

  async getAnalysisHistory(
    type?: 'text' | 'screenshot' | 'voice',
    page: number = 1,
    limit: number = 20
  ): Promise<{ data: AnalysisResult[]; total: number }> {
    const response = await api.get<ApiResponse<{ data: AnalysisResult[]; total: number }>>(
      '/analysis/history',
      {
        params: { type, page, limit },
      }
    );
    return response.data.data;
  },

  async deleteAnalysis(id: string): Promise<void> {
    await api.delete(`/analysis/${id}`);
  },
};

export default analysisService;
