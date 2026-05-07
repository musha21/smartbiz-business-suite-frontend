import api from './axios';

export const customerService = {
    async getCustomers() {
        const res = (await api.get('/customer')).data;
        return (res?.success && Array.isArray(res?.data)) ? res.data : (Array.isArray(res) ? res : (res?.data || []));
    },

    async getArchivedCustomers() {
        const res = (await api.get('/customer/archived')).data;
        return (res?.success && Array.isArray(res?.data)) ? res.data : (Array.isArray(res) ? res : (res?.data || []));
    },

    async createCustomer(data, config = {}) {
        const res = (await api.post('/customer', data, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async updateCustomer(id, data, config = {}) {
        const res = (await api.put(`/customer/${id}`, data, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async deleteCustomer(id, config = {}) {
        const res = (await api.delete(`/customer/${id}`, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async archiveCustomer(id, config = {}) {
        const res = (await api.put(`/customer/${id}/archive`, {}, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async restoreCustomer(id, config = {}) {
        const res = (await api.put(`/customer/${id}/restore`, {}, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    }
};
