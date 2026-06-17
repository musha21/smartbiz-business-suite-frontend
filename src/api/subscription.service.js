import api from './axios';

export const subscriptionService = {
    // Admin Endpoints (ADMIN ONLY — blocked in axios interceptor)
    async fetchAllPlans() {
        const res = (await api.get('/admin/plans')).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async createPlan(data, config = {}) {
        const res = (await api.post('/admin/plans', data, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async updatePlan(id, data, config = {}) {
        const res = (await api.put(`/admin/plans/${id}`, data, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async updatePlanStatus(id, status, config = {}) {
        const res = (await api.patch(`/admin/plans/${id}/status`, { status }, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async fetchPlanLimits(id) {
        const res = (await api.get(`/admin/plans/${id}/limits`)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    // ✅ PUT expects { key, value }
    async updatePlanLimits(id, limits, config = {}) {
        const res = (await api.put(`/admin/plans/${id}/limits`, limits, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async assignSubscription(payload, config = {}) {
        const res = (await api.put('/admin/subscriptions/assign', payload, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    // Owner Endpoints
    async fetchActivePlans() {
        const res = (await api.get('/plans/active')).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async fetchMyPlan() {
        const res = (await api.get('/subscriptions/my')).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async cancelSubscription(config = {}) {
        const res = (await api.post('/subscriptions/cancel', {}, config)).data;
        return (res?.success && res?.data) ? res.data : res;
    },

    async getUsageCounters() {
        const res = (await api.get('/owner/usage')).data;
        return (res?.success && res?.data) ? res.data : res;
    },
};