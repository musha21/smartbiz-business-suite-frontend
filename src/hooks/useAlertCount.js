import { useQuery } from '@tanstack/react-query';
import { procurementService } from '../api';

/**
 * Hook to fetch count of active reorder alerts (for badges)
 */
export const useAlertCount = () => {
    return useQuery({
        queryKey: ['alert-count'],
        queryFn: () => procurementService.getAlertCount(),
        staleTime: 1 * 60 * 1000, // 1 minute
        refetchInterval: 5 * 60 * 1000,
    });
};
