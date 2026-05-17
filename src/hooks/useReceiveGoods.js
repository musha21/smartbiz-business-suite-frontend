import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { procurementService } from '../api';

/**
 * Hook to receive goods for a purchase order
 * @returns mutation function that accepts { id, data } where data has receivedItems array
 */
export const useReceiveGoods = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }) => procurementService.receiveGoods(id, data),
        onSuccess: (_, variables) => {
            // Invalidate specific PO and list
            queryClient.invalidateQueries({ queryKey: ['purchase-order', variables.id] });
            queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
            // Also invalidate batches and products since stock changed
            queryClient.invalidateQueries({ queryKey: ['batches'] });
            queryClient.invalidateQueries({ queryKey: ['products'] });
            toast.success('Goods received successfully. Stock updated.');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to receive goods');
        },
    });
};
