import api from './axios';

/**
 * Procurement Service - Purchase Orders, Reorder Alerts, Product-Supplier Links
 */
export const procurementService = {
    // ============== PURCHASE ORDERS ==============

    /**
     * Get all purchase orders with optional filtering
     */
    async getPurchaseOrders(params = {}) {
        // Handle OVERDUE specially - it's not a stored status, it's a computed condition
        if (params.status === 'OVERDUE') {
            // Fetch SENT and PARTIAL orders, filter for overdue ones client-side
            const [sentRes, partialRes] = await Promise.all([
                api.get('/purchase-orders/by-status/SENT'),
                api.get('/purchase-orders/by-status/PARTIAL')
            ]);
            const allOrders = [...sentRes.data, ...partialRes.data];
            const today = new Date();
            const overdueOrders = allOrders.filter(order => {
                if (!order.expectedDelivery) return false;
                return new Date(order.expectedDelivery) < today && order.status !== 'RECEIVED';
            });
            return {
                data: overdueOrders,
                totalElements: overdueOrders.length,
                totalPages: 1,
                size: overdueOrders.length,
                number: 0
            };
        }
        
        // Use status-specific endpoint when filtering by status
        if (params.status) {
            const response = await api.get(`/purchase-orders/by-status/${params.status}`);
            // Wrap array in consistent format (backend returns array directly)
            return {
                data: response.data,
                totalElements: response.data.length,
                totalPages: 1,
                size: response.data.length,
                number: 0
            };
        }
        // Use main endpoint for all POs (returns Spring Page object)
        const response = await api.get('/purchase-orders', { params });
        // Convert Spring Page format to consistent format
        return {
            data: response.data.content || [],  // Spring Page has .content
            totalElements: response.data.totalElements || 0,
            totalPages: response.data.totalPages || 0,
            size: response.data.size || 0,
            number: response.data.number || 0
        };
    },

    /**
     * Get a single purchase order by ID
     */
    async getPurchaseOrderById(id) {
        const response = await api.get(`/purchase-orders/${id}`);
        return response.data;
    },

    /**
     * Create a new purchase order
     */
    async createPurchaseOrder(data) {
        const response = await api.post('/purchase-orders', {
            ...data,
            allowUnlinkedSupplier: true
        });
        return response.data;
    },

    /**
     * Send a purchase order to supplier (changes status DRAFT → SENT)
     */
    async sendPurchaseOrder(id) {
        const response = await api.put(`/purchase-orders/${id}/send`);
        return response.data;
    },

    /**
     * Receive goods for a purchase order
     * @param {number} id - PO ID
     * @param {object} data - { receivedItems: [{ lineItemId, quantityReceived, batchNumber }], actualDeliveryDate, notes }
     */
    async receiveGoods(id, data) {
        const response = await api.put(`/purchase-orders/${id}/receive`, data);
        return response.data;
    },

    /**
     * Cancel a purchase order
     */
    async cancelPurchaseOrder(id) {
        const response = await api.put(`/purchase-orders/${id}/cancel`);
        return response.data;
    },

    /**
     * Get overdue purchase orders
     */
    async getOverdueOrders() {
        const response = await api.get('/purchase-orders/overdue');
        return response.data;
    },

    /**
     * Get POs by status
     */
    async getPurchaseOrdersByStatus(status) {
        const response = await api.get(`/purchase-orders/by-status/${status}`);
        return response.data;
    },

    // ============== REORDER ALERTS ==============

    /**
     * Get all active reorder alerts
     */
    async getReorderAlerts() {
        const response = await api.get('/reorder-alerts/active');
        return response.data;
    },

    /**
     * Get count of active alerts (for badge)
     */
    async getAlertCount() {
        const response = await api.get('/reorder-alerts/count');
        return response.data;
    },

    /**
     * Dismiss an alert
     */
    async dismissAlert(id) {
        const response = await api.put(`/reorder-alerts/${id}/dismiss`);
        return response.data;
    },

    /**
     * Create a purchase order from an alert
     */
    async createPOFromAlert(id, supplierId) {
        const params = new URLSearchParams();
        if (supplierId) params.append('supplierId', supplierId);
        params.append('allowUnlinkedSupplier', 'true');
        const response = await api.post(`/reorder-alerts/${id}/create-po?${params.toString()}`);
        return response.data;
    },

    /**
     * Trigger manual alert check/generation
     */
    async checkAlerts() {
        const response = await api.post('/reorder-alerts/check');
        return response.data;
    },

    // ============== PRODUCT-SUPPLIER LINKS ==============

    /**
     * Get all suppliers linked to a product
     */
    async getProductSuppliers(productId) {
        const response = await api.get(`/product-suppliers/products/${productId}`);
        return response.data;
    },

    /**
     * Get best (ranked) suppliers for a product
     */
    async getBestSuppliers(productId, limit = 5) {
        const response = await api.get(`/product-suppliers/products/${productId}/best-suppliers`, {
            params: { limit }
        });
        return response.data;
    },

    /**
     * Link a supplier to a product
     */
    async linkProductSupplier(productId, supplierId, data) {
        const response = await api.post(`/product-suppliers/products/${productId}/suppliers/${supplierId}`, data);
        return response.data;
    },

    /**
     * Unlink a supplier from a product
     */
    async unlinkProductSupplier(productId, supplierId) {
        const response = await api.delete(`/product-suppliers/products/${productId}/suppliers/${supplierId}`);
        return response.data;
    },

    /**
     * Set a supplier as primary for a product
     */
    async setPrimarySupplier(productId, supplierId) {
        const response = await api.put(`/product-suppliers/products/${productId}/primary-supplier/${supplierId}`);
        return response.data;
    }
};
