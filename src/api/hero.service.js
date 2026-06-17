import api from './axios';

export const heroService = {
    // Admin Endpoints
    getContent: async () => {
        const response = await api.get('/admin/hero');
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    updateContent: async (data) => {
        const response = await api.put('/admin/hero', data);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    // Public Endpoints
    getPublicContent: async () => {
        const response = await api.get('/public/hero');
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    }
};
