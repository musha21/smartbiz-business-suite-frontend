import api from './axios';

export const statsService = {
    // Admin Endpoints
    fetchAllStats: async () => {
        const response = await api.get('/admin/stats');
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    createStat: async (data) => {
        const response = await api.post('/admin/stats', data);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    updateStat: async (id, data) => {
        const response = await api.put(`/admin/stats/${id}`, data);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    deleteStat: async (id) => {
        const response = await api.delete(`/admin/stats/${id}`);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    toggleStatStatus: async (id) => {
        const response = await api.patch(`/admin/stats/${id}/toggle`);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    // Public Endpoints
    fetchPublicStats: async () => {
        const response = await api.get('/public/stats');
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    }
};
