import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { procurementService } from '../api';

/**
 * Hook to create a direct purchase (purchase order directly in RECEIVED state)
 */
export const useCreateDirectPurchase = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: procurementService.createDirectPurchase,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
            queryClient.invalidateQueries({ queryKey: ['products'] });
            toast.success('Direct purchase recorded and stock updated successfully');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to record direct purchase');
        },
    });
};
