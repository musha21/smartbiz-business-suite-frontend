import React from 'react';
import { AlertTriangle, Bell, Info } from 'lucide-react';

/**
 * Alert Severity Badge - Shows reorder alert priority level
 * @param {number} currentStock - Current available stock
 * @param {number} reorderPoint - Reorder point threshold
 * @param {string} size - 'sm' | 'md' | 'lg'
 */
const AlertSeverityBadge = ({ 
    currentStock, 
    reorderPoint,
    size = 'md'
}) => {
    const ratio = currentStock / reorderPoint;
    
    let config;
    if (ratio <= 0.5) {
        config = {
            color: 'red',
            bg: 'bg-red-100',
            text: 'text-red-700',
            border: 'border-red-200',
            icon: AlertTriangle,
            label: 'Critical'
        };
    } else if (ratio <= 0.8) {
        config = {
            color: 'orange',
            bg: 'bg-orange-100',
            text: 'text-orange-700',
            border: 'border-orange-200',
            icon: Bell,
            label: 'High'
        };
    } else {
        config = {
            color: 'yellow',
            bg: 'bg-yellow-100',
            text: 'text-yellow-700',
            border: 'border-yellow-200',
            icon: Info,
            label: 'Warning'
        };
    }

    const sizeClasses = {
        sm: 'px-2 py-0.5 text-xs gap-1',
        md: 'px-3 py-1 text-sm gap-1.5',
        lg: 'px-4 py-1.5 text-base gap-2'
    };

    const iconSizes = {
        sm: 12,
        md: 14,
        lg: 16
    };

    const Icon = config.icon;

    return (
        <span className={`
            inline-flex items-center font-medium rounded-full border
            ${config.bg} ${config.text} ${config.border}
            ${sizeClasses[size]}
        `}>
            <Icon size={iconSizes[size]} />
            <span>{config.label}</span>
        </span>
    );
};

export default AlertSeverityBadge;
