/**
 * Role-Based Access Control (RBAC) Permissions
 */

export const PERMISSIONS = {
    VIEW_DASHBOARD: 'view_dashboard',
    MANAGE_PRODUCTS: 'manage_products',
    MANAGE_INVENTORY: 'manage_inventory',
    PROCESS_SALES: 'process_sales',
    MANAGE_EXPENSES: 'manage_expenses',
    VIEW_REPORTS: 'view_reports',
    MANAGE_TEAM: 'manage_team',
    MANAGE_SETTINGS: 'manage_settings',
    MANAGE_SUBSCRIPTION: 'manage_subscription',
};

const ROLE_PERMISSIONS = {
    ADMIN: Object.values(PERMISSIONS),
    OWNER: Object.values(PERMISSIONS),
    MANAGER: [
        PERMISSIONS.VIEW_DASHBOARD,
        PERMISSIONS.MANAGE_PRODUCTS,
        PERMISSIONS.MANAGE_INVENTORY,
        PERMISSIONS.PROCESS_SALES,
        PERMISSIONS.MANAGE_EXPENSES,
        PERMISSIONS.VIEW_REPORTS,
    ],
    CASHIER: [
        PERMISSIONS.PROCESS_SALES,
        PERMISSIONS.MANAGE_INVENTORY,
    ],
};

/**
 * Checks if a user role has a specific permission.
 * @param {string} role - User role (ADMIN, OWNER, MANAGER, CASHIER)
 * @param {string} permission - Permission key from PERMISSIONS
 * @returns {boolean}
 */
export const hasPermission = (role, permission) => {
    const permissions = ROLE_PERMISSIONS[role] || [];
    return permissions.includes(permission);
};

/**
 * Higher-order permission check for components.
 */
export const canAccess = (user, permission) => {
    if (!user) return false;
    return hasPermission(user.role, permission);
};
