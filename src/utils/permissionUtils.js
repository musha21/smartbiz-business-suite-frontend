/**
 * Role-Based Access Control (RBAC) Permissions
 */

export const PERMISSIONS = {
    // Core Operations
    POS_ACCESS: 'POS_ACCESS',
    INVENTORY_MANAGE: 'INVENTORY_MANAGE',
    CUSTOMERS_MANAGE: 'CUSTOMERS_MANAGE',
    SUPPLIERS_MANAGE: 'SUPPLIERS_MANAGE',
    EXPENSES_MANAGE: 'EXPENSES_MANAGE',
    
    // Viewing & Reporting
    REPORTS_VIEW: 'REPORTS_VIEW',
    DASHBOARD_VIEW: 'DASHBOARD_VIEW',

    // Owner-Only (never assignable to staff)
    TEAM_MANAGE: 'TEAM_MANAGE',
    SETTINGS_MANAGE: 'SETTINGS_MANAGE',
    SUBSCRIPTION_MANAGE: 'SUBSCRIPTION_MANAGE',
};

/**
 * Checks if a user has a specific permission.
 * @param {object} user - User object containing role and permissions array
 * @param {string} permission - Permission key from PERMISSIONS
 * @returns {boolean}
 */
export const hasPermission = (user, permission) => {
    if (!user) return false;
    if (user.role === 'OWNER' || user.role === 'ADMIN') return true;
    return user.permissions?.includes(permission) || false;
};

/**
 * Higher-order permission check for components.
 */
export const canAccess = (user, permission) => {
    return hasPermission(user, permission);
};
