import { useMutation, useQueryClient } from '@tanstack/react-query';
import { procurementService } from '../api';
import { toast } from 'react-toastify';

/**
 * Hook to update a draft purchase order
 */
export const useUpdatePurchaseOrder = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }) => procurementService.updatePurchaseOrder(id, data),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
            queryClient.invalidateQueries({ queryKey: ['purchase-order', String(id)] });
            toast.success('Purchase order updated successfully');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to update purchase order');
        },
    });
};
