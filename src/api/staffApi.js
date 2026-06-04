import axiosInstance from './axios';

export const staffApi = {
    // Roles
    createRole: (data) => axiosInstance.post('/staff-management/roles', data),
    getRoles: () => axiosInstance.get('/staff-management/roles').then(res => res.data),
    updateRole: (id, data) => axiosInstance.put(`/staff-management/roles/${id}`, data),
    deleteRole: (id) => axiosInstance.delete(`/staff-management/roles/${id}`),

    // Staff
    createStaff: (data) => axiosInstance.post('/staff-management/staff', data),
    getStaff: () => axiosInstance.get('/staff-management/staff').then(res => res.data),
    updateStaff: (id, data) => axiosInstance.put(`/staff-management/staff/${id}`, data),
    deleteStaff: (id) => axiosInstance.delete(`/staff-management/staff/${id}`),
};
