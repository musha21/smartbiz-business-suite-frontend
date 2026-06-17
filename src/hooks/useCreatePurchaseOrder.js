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
            queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
            toast.success('Purchase order created successfully');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to create purchase order');
        },
    });
};
