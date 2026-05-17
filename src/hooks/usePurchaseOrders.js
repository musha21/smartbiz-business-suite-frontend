import { useQuery } from '@tanstack/react-query';
import { procurementService } from '../api';

/**
 * Hook to fetch purchase orders with optional filtering
 * @param {object} params - Filter params (status, page, size, etc.)
 */
export const usePurchaseOrders = (params = {}) => {
    return useQuery({
        queryKey: ['purchase-orders', params],
        queryFn: () => procurementService.getPurchaseOrders(params),
        staleTime: 5 * 60 * 1000, // 5 minutes
        refetchOnWindowFocus: false,
    });
};
