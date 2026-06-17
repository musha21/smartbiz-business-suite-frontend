import api from './axios';

const BASE_URL = '/cash-register';

export const cashRegisterService = {
  // Open Register
  openRegister: async (data) => {
    const response = await api.post(`${BASE_URL}/open`, data);
    return response.data;
  },

  // Close Register
  closeRegister: async (sessionId, data) => {
    const response = await api.post(`${BASE_URL}/${sessionId}/close`, data);
    return response.data;
  },

  // Get Current Session
  getCurrentSession: async (businessId) => {
    const response = await api.get(`${BASE_URL}/current/${businessId}`);
    return response.data;
  },

  // Get Session by ID
  getSessionById: async (sessionId) => {
    const response = await api.get(`${BASE_URL}/${sessionId}`);
    return response.data;
  },

  // Add Cash In
  addCashIn: async (sessionId, data) => {
    const response = await api.post(`${BASE_URL}/${sessionId}/cash-in`, data);
    return response.data;
  },

  // Add Cash Out
  addCashOut: async (sessionId, data) => {
    const response = await api.post(`${BASE_URL}/${sessionId}/cash-out`, data);
    return response.data;
  },

  // Generate Daily Report
  generateDailyReport: async (sessionId) => {
    const url = `${BASE_URL}/${sessionId}/report`;
    console.log(`[CashRegisterService] Generating daily report: ${url}`);
    try {
      const response = await api.get(url);
      console.log('[CashRegisterService] Daily report response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[CashRegisterService] Failed to generate daily report:', error);
      throw error;
    }
  },

  // Get Session Transactions
  getSessionTransactions: async (sessionId) => {
    const url = `${BASE_URL}/${sessionId}/transactions`;
    console.log(`[CashRegisterService] Fetching session transactions: ${url}`);
    try {
      const response = await api.get(url);
      console.log('[CashRegisterService] Session transactions response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[CashRegisterService] Failed to fetch session transactions:', error);
      throw error;
    }
  },

  // Get Session History
  getSessionHistory: async (businessId, page = 0, size = 10) => {
    const url = `${BASE_URL}/history/${businessId}`;
    console.log(`[CashRegisterService] Fetching session history: ${url}`, { businessId, page, size });

    try {
      const response = await api.get(url, {
        params: { page, size }
      });
      console.log('[CashRegisterService] Session history response:', response.data);
      return response.data;
    } catch (error) {
      console.error('[CashRegisterService] Failed to fetch session history:', error);
      throw error;
    }
  },
};
