import api from './axios';

export const categoryService = {
    async getCategories() {
        const response = await api.get('/categories');
        return response.data;
    },

    async createCategory(data, config = {}) {
        const response = await api.post('/categories', data, config);
        return response.data;
    }
};
