import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cashRegisterService } from '../api/cashRegister.service';

const QUERY_KEYS = {
  currentSession: ['currentRegisterSession'],
  sessionById: (id) => ['registerSession', String(id)],
  sessionHistory: ['registerSessionHistory'],
  sessionTransactions: (id) => ['registerTransactions', String(id)],
  dailyReport: (id) => ['dailyReport', String(id)],
};

// Open Register
export const useOpenRegister = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cashRegisterService.openRegister,
    onSuccess: (data) => {
      queryClient.setQueryData(QUERY_KEYS.currentSession, data);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sessionHistory });
    },
  });
};

// Close Register
export const useCloseRegister = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, data }) => cashRegisterService.closeRegister(sessionId, data),
    onSuccess: (data) => {
      const id = data?.data?.id ?? data?.id;
      queryClient.setQueryData(QUERY_KEYS.currentSession, null);
      if (id) {
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sessionById(id) });
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dailyReport(id) });
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sessionHistory });
    },
  });
};

// Get Current Session
export const useCurrentSession = (businessId) => {
  return useQuery({
    queryKey: QUERY_KEYS.currentSession,
    queryFn: () => cashRegisterService.getCurrentSession(businessId),
    enabled: !!businessId,
  });
};

// Get Session by ID
export const useSessionById = (sessionId) => {
  return useQuery({
    queryKey: QUERY_KEYS.sessionById(sessionId),
    queryFn: () => cashRegisterService.getSessionById(sessionId),
    enabled: !!sessionId,
  });
};

// Add Cash In
export const useAddCashIn = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, data }) => cashRegisterService.addCashIn(sessionId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sessionById(variables.sessionId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sessionTransactions(variables.sessionId) });
    },
  });
};

// Add Cash Out
export const useAddCashOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, data }) => cashRegisterService.addCashOut(sessionId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sessionById(variables.sessionId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.sessionTransactions(variables.sessionId) });
    },
  });
};

// Generate Daily Report
export const useDailyReport = (sessionId) => {
  return useQuery({
    queryKey: QUERY_KEYS.dailyReport(sessionId),
    queryFn: () => cashRegisterService.generateDailyReport(sessionId),
    enabled: !!sessionId,
  });
};

// Get Session Transactions
export const useSessionTransactions = (sessionId) => {
  return useQuery({
    queryKey: QUERY_KEYS.sessionTransactions(sessionId),
    queryFn: () => cashRegisterService.getSessionTransactions(sessionId),
    enabled: !!sessionId,
  });
};

// Get Session History
export const useSessionHistory = (businessId, page = 0, size = 10) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.sessionHistory, businessId, page, size],
    queryFn: () => cashRegisterService.getSessionHistory(businessId, page, size),
    enabled: !!businessId,
  });
};
