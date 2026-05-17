import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { procurementService } from '../api';

/**
 * Hook to dismiss a reorder alert
 */
export const useDismissAlert = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => procurementService.dismissAlert(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reorder-alerts'] });
            queryClient.invalidateQueries({ queryKey: ['alert-count'] });
            toast.success('Alert dismissed');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to dismiss alert');
        },
    });
};
