import api from './axios';

export const expenseService = {
    // GET /v1/api/expenses
    async getExpenses() {
        const response = await api.get('/expenses');
        return response.data;
    },

    // GET /v1/api/expenses/{id}
    async getExpenseById(id) {
        const response = await api.get(`/expenses/${id}`);
        return response.data;
    },

    // POST /v1/api/expenses
    async createExpense(data, config = {}) {
        const response = await api.post('/expenses', data, config);
        return response.data;
    },

    // PUT /v1/api/expenses/{id}
    async updateExpense(id, data, config = {}) {
        const response = await api.put(`/expenses/${id}`, data, config);
        return response.data;
    },

    // DELETE /v1/api/expenses/{id}
    async deleteExpense(id, config = {}) {
        const response = await api.delete(`/expenses/${id}`, config);
        return response.data;
    },

    // GET /v1/api/expenses/stats
    async getExpenseStats() {
        const response = await api.get('/expenses/stats');
        return response.data;
    },

    // GET /v1/api/expenses/session/{sessionId}
    async getExpensesBySessionId(sessionId) {
        const response = await api.get(`/expenses/session/${sessionId}`);
        return response.data;
    }
};
