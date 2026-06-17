import React from 'react';
import { FileEdit, Send, Truck, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

/**
 * PO Status Badge - Color-coded status indicator for Purchase Orders
 * @param {string} status - PO status: DRAFT, SENT, PARTIAL, RECEIVED, CANCELLED
 * @param {string} size - 'sm' | 'md' | 'lg'
 * @param {boolean} showIcon - Whether to show the icon
 * @param {boolean} showLabel - Whether to show the text label
 */
const POStatusBadge = ({
    status,
    size = 'md',
    showIcon = true,
    showLabel = true,
    isDarkMode = false
}) => {
    const statusConfig = {
        DRAFT: {
            color: 'gray',
            bg: isDarkMode ? 'bg-gray-500/20' : 'bg-gray-100',
            text: isDarkMode ? 'text-gray-400' : 'text-gray-700',
            border: isDarkMode ? 'border-gray-500/30' : 'border-gray-200',
            icon: FileEdit,
            label: 'Draft'
        },
        SENT: {
            color: 'blue',
            bg: isDarkMode ? 'bg-blue-500/20' : 'bg-blue-100',
            text: isDarkMode ? 'text-blue-400' : 'text-blue-700',
            border: isDarkMode ? 'border-blue-500/30' : 'border-blue-200',
            icon: Send,
            label: 'Sent'
        },
        PARTIAL: {
            color: 'amber',
            bg: isDarkMode ? 'bg-amber-500/20' : 'bg-amber-100',
            text: isDarkMode ? 'text-amber-400' : 'text-amber-700',
            border: isDarkMode ? 'border-amber-500/30' : 'border-amber-200',
            icon: Truck,
            label: 'Partial'
        },
        RECEIVED: {
            color: 'green',
            bg: isDarkMode ? 'bg-green-500/20' : 'bg-green-100',
            text: isDarkMode ? 'text-green-400' : 'text-green-700',
            border: isDarkMode ? 'border-green-500/30' : 'border-green-200',
            icon: CheckCircle,
            label: 'Received'
        },
        CANCELLED: {
            color: 'red',
            bg: isDarkMode ? 'bg-red-500/20' : 'bg-red-100',
            text: isDarkMode ? 'text-red-400' : 'text-red-700',
            border: isDarkMode ? 'border-red-500/30' : 'border-red-200',
            icon: XCircle,
            label: 'Cancelled'
        },
        OVERDUE: {
            color: 'orange',
            bg: isDarkMode ? 'bg-orange-500/20' : 'bg-orange-100',
            text: isDarkMode ? 'text-orange-400' : 'text-orange-700',
            border: isDarkMode ? 'border-orange-500/30' : 'border-orange-200',
            icon: AlertCircle,
            label: 'Overdue'
        }
    };

    const config = statusConfig[status] || {
        color: 'gray',
        bg: isDarkMode ? 'bg-gray-500/20' : 'bg-gray-100',
        text: isDarkMode ? 'text-gray-400' : 'text-gray-700',
        border: isDarkMode ? 'border-gray-500/30' : 'border-gray-200',
        icon: AlertCircle,
        label: status || 'Unknown'
    };

    const sizeClasses = {
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-3 py-1 text-sm',
        lg: 'px-4 py-1.5 text-base'
    };

    const iconSizes = {
        sm: 12,
        md: 14,
        lg: 16
    };

    const Icon = config.icon;

    return (
        <span className={`
            inline-flex items-center gap-1.5 font-medium rounded-full border
            ${config.bg} ${config.text} ${config.border}
            ${sizeClasses[size]}
        `}>
            {showIcon && <Icon size={iconSizes[size]} />}
            {showLabel && <span>{config.label}</span>}
        </span>
    );
};

export default POStatusBadge;
