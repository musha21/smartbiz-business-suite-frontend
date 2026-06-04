import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { expenseService } from '../api/expense.service';

const QUERY_KEYS = {
  expenses: ['expenses'],
  expense: (id) => ['expense', id],
};

// Get all expenses
export const useExpenses = () => {
  return useQuery({
    queryKey: QUERY_KEYS.expenses,
    queryFn: expenseService.getExpenses,
  });
};

// Get single expense
export const useExpense = (id) => {
  return useQuery({
    queryKey: QUERY_KEYS.expense(id),
    queryFn: () => expenseService.getExpenseById(id),
    enabled: !!id,
  });
};

// Create expense
export const useCreateExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: expenseService.createExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.expenses });
    },
  });
};

// Update expense
export const useUpdateExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => expenseService.updateExpense(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.expenses });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.expense(variables.id) });
    },
  });
};

// Delete expense
export const useDeleteExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: expenseService.deleteExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.expenses });
    },
  });
};

// Get expense statistics
export const useExpenseStats = () => {
  return useQuery({
    queryKey: ['expenseStats'],
    queryFn: expenseService.getExpenseStats,
  });
};
