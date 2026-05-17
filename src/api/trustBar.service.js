import api from './axios';

export const trustBarService = {
    // Admin Endpoints
    fetchAllIntegrations: async () => {
        const response = await api.get('/admin/integrations');
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    createIntegration: async (data) => {
        const response = await api.post('/admin/integrations', data);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    updateIntegration: async (id, data) => {
        const response = await api.put(`/admin/integrations/${id}`, data);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    deleteIntegration: async (id) => {
        const response = await api.delete(`/admin/integrations/${id}`);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    toggleIntegrationStatus: async (id) => {
        const response = await api.patch(`/admin/integrations/${id}/toggle`);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    reorderIntegrations: async (orderData) => {
        const response = await api.put('/admin/integrations/reorder', orderData);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    // Public Endpoints
    fetchPublicIntegrations: async () => {
        const response = await api.get('/public/integrations');
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    }
};
