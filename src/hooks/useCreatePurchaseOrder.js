import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { procurementService } from '../api';

/**
 * Hook to create a new purchase order
 */
export const useCreatePurchaseOrder = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: procurementService.createPurchaseOrder,
        onSuccess: () => {
            // Invalidate purchase orders list
            queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
            // Invalidate reorder alerts (in case PO was created from alert)
            queryClient.invalidateQueries({ queryKey: ['reorder-alerts'] });
            queryClient.invalidateQueries({ queryKey: ['alert-count'] });
            toast.success('Purchase order created successfully');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to create purchase order');
        },
    });
};
