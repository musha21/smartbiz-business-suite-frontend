import api from './axios';

export const supplierService = {
    async getSuppliers(params) {
        const response = await api.get('/supplier', { params });
        return response.data;
    },

    async getArchivedSuppliers(params) {
        const response = await api.get('/supplier/archived', { params });
        return response.data;
    },

    async getSupplierById(id) {
        const response = await api.get(`/supplier/${id}`);
        return response.data;
    },

    async createSupplier(data, config = {}) {
        const res = (await api.post('/supplier', data, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async updateSupplier(id, data, config = {}) {
        const res = (await api.put(`/supplier/${id}`, data, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async deleteSupplier(id) {
        const response = await api.delete(`/supplier/${id}`);
        return response.data;
    },

    async archiveSupplier(id, config = {}) {
        const res = (await api.put(`/supplier/${id}/archive`, {}, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async restoreSupplier(id, config = {}) {
        const res = (await api.put(`/supplier/${id}/restore`, {}, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    }
};
