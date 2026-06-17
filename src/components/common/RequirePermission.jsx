import React from 'react';
import { useAuth } from '../../context/AuthContext';

export default function RequirePermission({ permission, children, fallback = null }) {
    const { user, hasPermission } = useAuth();
    
    // Admins and Owners always have access
    if (user?.role === 'OWNER' || user?.role === 'ADMIN') {
        return <>{children}</>;
    }

    if (hasPermission(permission)) {
        return <>{children}</>;
    }

    return fallback;
}
