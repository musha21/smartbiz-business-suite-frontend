import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { procurementService } from '../api';

/**
 * Hook to create a purchase order from a reorder alert
 */
export const useCreatePOFromAlert = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ alertId, supplierId }) => procurementService.createPOFromAlert(alertId, supplierId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reorder-alerts'] });
            queryClient.invalidateQueries({ queryKey: ['alert-count'] });
            queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
            toast.success('Purchase order created from alert');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to create purchase order');
        },
    });
};
