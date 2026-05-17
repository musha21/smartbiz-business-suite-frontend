import { useQuery } from '@tanstack/react-query';
import { procurementService } from '../api';

/**
 * Hook to fetch a single purchase order by ID
 * @param {number|string} id - Purchase order ID
 */
export const usePurchaseOrder = (id) => {
    return useQuery({
        queryKey: ['purchase-order', id],
        queryFn: () => procurementService.getPurchaseOrderById(id),
        enabled: !!id, // Only fetch if id is provided
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
    });
};
