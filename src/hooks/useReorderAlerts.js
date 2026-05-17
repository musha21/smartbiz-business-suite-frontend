import { useQuery } from '@tanstack/react-query';
import { procurementService } from '../api';

/**
 * Hook to fetch all active reorder alerts
 */
export const useReorderAlerts = () => {
    return useQuery({
        queryKey: ['reorder-alerts'],
        queryFn: () => procurementService.getReorderAlerts(),
        staleTime: 2 * 60 * 1000, // 2 minutes
        refetchInterval: 5 * 60 * 1000, // Auto-refresh every 5 minutes
        refetchOnWindowFocus: true,
    });
};
