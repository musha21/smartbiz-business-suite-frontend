import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { procurementService } from '../api';

/**
 * Hook to cancel a purchase order
 */
export const useCancelPurchaseOrder = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => procurementService.cancelPurchaseOrder(id),
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['purchase-order', id] });
            queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
            toast.success('Purchase order cancelled');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to cancel purchase order');
        },
    });
};
