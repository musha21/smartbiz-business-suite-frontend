import api from './axios';

export const walkInService = {
    async createWalkInCustomer(name = null, config = {}) {
        const params = name ? `?name=${encodeURIComponent(name)}` : '';
        const res = (await api.post(`/customer/walkin${params}`, {}, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async getWalkInCustomers(config = {}) {
        const res = (await api.get('/customer/walkin', config)).data;
        return (res?.success && Array.isArray(res?.data)) ? res.data : (Array.isArray(res) ? res : (res?.data || []));
    },

    async getDefaultWalkIn(config = {}) {
        const res = (await api.get('/customer/walkin/default', config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async convertWalkInToRegular(id, data, config = {}) {
        const res = (await api.post(`/customer/walkin/${id}/convert`, data, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    }
};
