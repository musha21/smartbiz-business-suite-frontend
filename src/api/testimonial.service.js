import api from './axios';

export const testimonialService = {
    // Admin Endpoints
    fetchAllTestimonials: async () => {
        const response = await api.get('/admin/testimonials');
        return response.data;
    },

    createTestimonial: async (data) => {
        const response = await api.post('/admin/testimonials', data);
        return response.data;
    },

    updateTestimonial: async (id, data) => {
        const response = await api.put(`/admin/testimonials/${id}`, data);
        return response.data;
    },

    deleteTestimonial: async (id) => {
        const response = await api.delete(`/admin/testimonials/${id}`);
        return response.data;
    },

    toggleTestimonialStatus: async (id) => {
        const response = await api.patch(`/admin/testimonials/${id}/toggle`);
        return response.data;
    },

    // Public Endpoints (Direct axios to bypass interceptors if needed, but for now using shared instance)
    fetchPublicTestimonials: async () => {
        const response = await api.get('/public/testimonials');
        return response.data;
    }
};
