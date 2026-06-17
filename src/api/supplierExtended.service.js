import api from './axios';

/**
 * Supplier Extended Service - Procurement-specific supplier operations
 */
export const supplierExtendedService = {
    /**
     * Get all suppliers with extended procurement fields
     */
    async getSuppliersExtended() {
        const response = await api.get('/supplier/extended');
        return response.data;
    },

    /**
     * Get a single supplier with extended fields
     */
    async getSupplierExtendedById(id) {
        const response = await api.get(`/supplier/extended/${id}`);
        return response.data;
    },

    /**
     * Create a supplier with extended procurement fields
     */
    async createSupplierExtended(data) {
        const response = await api.post('/supplier/extended', data);
        return response.data;
    },

    /**
     * Update a supplier with extended fields
     */
    async updateSupplierExtended(id, data) {
        const response = await api.put(`/supplier/extended/${id}`, data);
        return response.data;
    }
};
