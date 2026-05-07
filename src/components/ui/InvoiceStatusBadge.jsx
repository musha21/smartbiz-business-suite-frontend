import React from 'react';
import Badge from './Badge';

/**
 * Reusable status badge for Invoices.
 * 
 * Props:
 *  - status {string} One of: DRAFT, PENDING, PAID, CANCELLED
 */
const InvoiceStatusBadge = ({ status }) => {
    const getVariant = () => {
        switch (status?.toUpperCase()) {
            case 'PAID':
                return 'success'; // Green
            case 'PENDING':
                return 'warning'; // Amber
            case 'CANCELLED':
                return 'danger';  // Red
            case 'DRAFT':
            default:
                return 'secondary'; // Gray
        }
    };

    return (
        <Badge variant={getVariant()}>
            {status || 'Unknown'}
        </Badge>
    );
};

export default InvoiceStatusBadge;
