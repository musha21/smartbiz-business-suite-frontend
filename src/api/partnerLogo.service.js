import api from './axios';

export const partnerLogoService = {
    // Admin Endpoints
    fetchAllLogos: async () => {
        const response = await api.get('/admin/partner-logos');
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    createLogo: async (formData) => {
        const response = await api.post('/admin/partner-logos', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    updateLogo: async (id, formData) => {
        const response = await api.put(`/admin/partner-logos/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    deleteLogo: async (id) => {
        const response = await api.delete(`/admin/partner-logos/${id}`);
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    toggleLogoStatus: async (id, active) => {
        const response = await api.patch(`/admin/partner-logos/${id}/toggle`, { active });
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    },

    // Public Endpoints
    fetchPublicLogos: async () => {
        const response = await api.get('/public/partner-logos/active');
        const res = response.data;
        return (res?.success && res?.data) ? res.data : res;
    }
};
