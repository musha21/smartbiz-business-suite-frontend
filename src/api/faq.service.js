import api from './axios';

export const faqService = {
    // Admin Endpoints
    fetchAllFAQs: async () => {
        const response = await api.get('/admin/faqs');
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    createFAQ: async (data) => {
        const response = await api.post('/admin/faqs', data);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    updateFAQ: async (id, data) => {
        const response = await api.put(`/admin/faqs/${id}`, data);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    deleteFAQ: async (id) => {
        const response = await api.delete(`/admin/faqs/${id}`);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    toggleFAQStatus: async (id) => {
        const response = await api.patch(`/admin/faqs/${id}/toggle`);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    // Public Endpoints
    fetchPublicFAQs: async () => {
        const response = await api.get('/public/faqs');
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    }
};
