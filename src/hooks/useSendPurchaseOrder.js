import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { procurementService } from '../api';

/**
 * Hook to send a purchase order to supplier
 */
export const useSendPurchaseOrder = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => procurementService.sendPurchaseOrder(id),
        onSuccess: (_, id) => {
            // Invalidate specific PO and list
            queryClient.invalidateQueries({ queryKey: ['purchase-order', id] });
            queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
            toast.success('Purchase order sent to supplier');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to send purchase order');
        },
    });
};
