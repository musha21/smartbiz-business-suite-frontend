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
    showLabel = true 
}) => {
    const statusConfig = {
        DRAFT: {
            color: 'gray',
            bg: 'bg-gray-100',
            text: 'text-gray-700',
            border: 'border-gray-200',
            icon: FileEdit,
            label: 'Draft'
        },
        SENT: {
            color: 'blue',
            bg: 'bg-blue-100',
            text: 'text-blue-700',
            border: 'border-blue-200',
            icon: Send,
            label: 'Sent'
        },
        PARTIAL: {
            color: 'amber',
            bg: 'bg-amber-100',
            text: 'text-amber-700',
            border: 'border-amber-200',
            icon: Truck,
            label: 'Partial'
        },
        RECEIVED: {
            color: 'green',
            bg: 'bg-green-100',
            text: 'text-green-700',
            border: 'border-green-200',
            icon: CheckCircle,
            label: 'Received'
        },
        CANCELLED: {
            color: 'red',
            bg: 'bg-red-100',
            text: 'text-red-700',
            border: 'border-red-200',
            icon: XCircle,
            label: 'Cancelled'
        }
    };

    const config = statusConfig[status] || {
        color: 'gray',
        bg: 'bg-gray-100',
        text: 'text-gray-700',
        border: 'border-gray-200',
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
