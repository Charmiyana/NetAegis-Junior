// NetAegis Junior - useAlerts Hook

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { alertService } from '../services/alertService';
import type { AlertFilters } from '../types';
import toast from 'react-hot-toast';

export function useAlerts(filters?: AlertFilters) {
  const queryClient = useQueryClient();

  const alertsQuery = useQuery({
    queryKey: ['alerts', filters],
    queryFn: () => alertService.getAlerts(filters),
    refetchInterval: 30000, // Auto-refresh every 30 seconds
    staleTime: 10000,
  });

  const alertStatsQuery = useQuery({
    queryKey: ['alertStats'],
    queryFn: () => alertService.getAlertStats(),
    refetchInterval: 60000,
    staleTime: 30000,
  });

  const resolveAlertMutation = useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
      alertService.resolveAlert(id, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      queryClient.invalidateQueries({ queryKey: ['alertStats'] });
      toast.success('Alert resolved successfully');
    },
    onError: () => {
      toast.error('Failed to resolve alert');
    },
  });

  const dismissAlertMutation = useMutation({
    mutationFn: (id: string) => alertService.dismissAlert(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      queryClient.invalidateQueries({ queryKey: ['alertStats'] });
      toast.success('Alert dismissed');
    },
    onError: () => {
      toast.error('Failed to dismiss alert');
    },
  });

  return {
    alerts: alertsQuery.data?.data ?? [],
    totalAlerts: alertsQuery.data?.total ?? 0,
    totalPages: alertsQuery.data?.totalPages ?? 0,
    isLoading: alertsQuery.isLoading,
    isError: alertsQuery.isError,
    error: alertsQuery.error,
    refetch: alertsQuery.refetch,
    stats: alertStatsQuery.data,
    statsLoading: alertStatsQuery.isLoading,
    resolveAlert: resolveAlertMutation.mutate,
    dismissAlert: dismissAlertMutation.mutate,
    isResolving: resolveAlertMutation.isPending,
    isDismissing: dismissAlertMutation.isPending,
  };
}

export function useAlertDetail(id: string) {
  return useQuery({
    queryKey: ['alert', id],
    queryFn: () => alertService.getAlertById(id),
    enabled: !!id,
  });
}

export default useAlerts;
