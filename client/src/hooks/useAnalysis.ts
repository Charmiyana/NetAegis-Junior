// NetAegis Junior - useAnalysis Hook

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { analysisService } from '../services/analysisService';
import { threatService } from '../services/threatService';
import toast from 'react-hot-toast';

export function useTextAnalysis() {
  return useMutation({
    mutationFn: (text: string) => threatService.analyzeText(text),
    onSuccess: () => {
      toast.success('Text analysis complete');
    },
    onError: () => {
      toast.error('Failed to analyze text');
    },
  });
}

export function useScreenshotAnalysis() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => analysisService.analyzeScreenshot(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['analysisHistory'] });
      toast.success('Screenshot analysis complete');
    },
    onError: () => {
      toast.error('Failed to analyze screenshot');
    },
  });
}

export function useVoiceAnalysis() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => analysisService.analyzeVoice(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['analysisHistory'] });
      toast.success('Voice analysis complete');
    },
    onError: () => {
      toast.error('Failed to analyze voice recording');
    },
  });
}

export function useAnalysisHistory(type?: 'text' | 'screenshot' | 'voice') {
  return useQuery({
    queryKey: ['analysisHistory', type],
    queryFn: () => analysisService.getAnalysisHistory(type),
    staleTime: 30000,
  });
}

export function useThreatStats() {
  return useQuery({
    queryKey: ['threatStats'],
    queryFn: () => threatService.getStats(),
    refetchInterval: 60000,
    staleTime: 30000,
  });
}
