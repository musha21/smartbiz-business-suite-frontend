import api from './axios';

export const paymentService = {
    async initiateCheckout(planId, billingCycle, config = {}) {
        const response = await api.post('/payments/checkout', { planId, billingCycle }, config);
        return response.data;
    },

    async getPaymentStatus(orderId, config = {}) {
        const response = await api.get(`/payments/status/${orderId}`, config);
        return response.data;
    },

    async getPaymentHistory(config = {}) {
        const response = await api.get('/payments/history', config);
        return response.data;
    }
};
