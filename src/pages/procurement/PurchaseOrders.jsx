import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
    Plus,
    Search,
    Send,
    Package,
    XCircle,
    Eye,
    Filter,
    Download,
    Printer,
    AlertCircle
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { 
    usePurchaseOrders, 
    useCreatePurchaseOrder, 
    useSendPurchaseOrder, 
    useCancelPurchaseOrder 
} from '../../hooks';
import POStatusBadge from '../../components/ui/POStatusBadge';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import DataTable from '../../components/ui/DataTable';
import PurchaseOrderForm from '../../components/procurement/PurchaseOrderForm';
import ReceiveGoodsForm from '../../components/procurement/ReceiveGoodsForm';
import { useReceiveGoods } from '../../hooks/useReceiveGoods';

const STATUS_TABS = [
    { key: 'ALL', label: 'All' },
    { key: 'DRAFT', label: 'Draft' },
    { key: 'SENT', label: 'Sent' },
    { key: 'PARTIAL', label: 'Partial' },
    { key: 'RECEIVED', label: 'Received' },
    { key: 'CANCELLED', label: 'Cancelled' },
    { key: 'OVERDUE', label: 'Overdue' },
];

const PurchaseOrders = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [searchInput, setSearchInput] = useState('');
    
    // Modal states
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
    const [selectedPO, setSelectedPO] = useState(null);

    // Debounce search
    React.useEffect(() => {
        const handler = setTimeout(() => setSearchTerm(searchInput), 400);
        return () => clearTimeout(handler);
    }, [searchInput]);

    // Queries
    const { data: ordersData, isLoading } = usePurchaseOrders({
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        search: searchTerm || undefined,
    });

    // Mutations
    const createPO = useCreatePurchaseOrder();
    const sendPO = useSendPurchaseOrder();
    const cancelPO = useCancelPurchaseOrder();
    const receiveGoods = useReceiveGoods();

    const orders = ordersData?.data || [];

    // Filter orders locally for search
    const filteredOrders = useMemo(() => {
        if (!searchTerm) return orders;
        const term = searchTerm.toLowerCase();
        return orders.filter(order => 
            order.poNumber?.toLowerCase().includes(term) ||
            order.supplierName?.toLowerCase().includes(term)
        );
    }, [orders, searchTerm]);

    const handleCreatePO = (data) => {
        createPO.mutate(data, {
            onSuccess: () => setIsCreateModalOpen(false),
        });
    };

    const handleSendPO = (id) => {
        if (confirm('Send this purchase order to the supplier?')) {
            sendPO.mutate(id);
        }
    };

    const handleCancelPO = (id) => {
        if (confirm('Cancel this purchase order? This action cannot be undone.')) {
            cancelPO.mutate(id);
        }
    };

    const handleReceiveClick = (order) => {
        setSelectedPO(order);
        setIsReceiveModalOpen(true);
    };

    const handleReceiveSubmit = (data) => {
        receiveGoods.mutate(
            { id: selectedPO.id, data },
            {
                onSuccess: () => {
                    setIsReceiveModalOpen(false);
                    setSelectedPO(null);
                },
            }
        );
    };

    const handleExportExcel = () => {
        const csvContent = [
            ['PO Number', 'Supplier', 'Order Date', 'Expected Delivery', 'Status', 'Total'].join(','),
            ...filteredOrders.map(order => [
                order.poNumber,
                order.supplierName || order.supplier?.name || 'N/A',
                order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'N/A',
                order.expectedDelivery ? new Date(order.expectedDelivery).toLocaleDateString() : 'N/A',
                order.status,
                order.total || 0
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `purchase-orders-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    };

    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Purchase Orders</title>
                    <style>
                        table { border-collapse: collapse; width: 100%; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; }
                    </style>
                </head>
                <body>
                    <h2>Purchase Orders</h2>
                    <table>
                        <tr>
                            <th>PO Number</th>
                            <th>Supplier</th>
                            <th>Order Date</th>
                            <th>Expected Delivery</th>
                            <th>Status</th>
                            <th>Total</th>
                        </tr>
                        ${filteredOrders.map(order => `
                            <tr>
                                <td>${order.poNumber}</td>
                                <td>${order.supplierName || order.supplier?.name || 'N/A'}</td>
                                <td>${order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'N/A'}</td>
                                <td>${order.expectedDelivery ? new Date(order.expectedDelivery).toLocaleDateString() : 'N/A'}</td>
                                <td>${order.status}</td>
                                <td>LKR ${(order.total || 0).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </table>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    const columns = [
        {
            key: 'poNumber',
            header: 'PO Number',
            render: (val, order) => (
                <span className="font-medium text-gray-900">{order.poNumber}</span>
            ),
        },
        {
            key: 'supplier',
            header: 'Supplier',
            render: (val, order) => (
                <div>
                    <p className="font-medium text-gray-900">{order.supplier?.name || order.supplierName || 'N/A'}</p>
                    <p className="text-sm text-gray-500">{order.supplier?.email || order.supplierEmail || '-'}</p>
                </div>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            render: (val, order) => <POStatusBadge status={order.status} size="sm" />,
        },
        {
            key: 'dates',
            header: 'Dates',
            render: (val, order) => (
                <div className="text-sm">
                    <p className="text-gray-700">
                        <span className="text-gray-500">Order:</span>{' '}
                        {order.orderDate ? new Date(order.orderDate).toLocaleDateString() : '-'}
                    </p>
                    {order.expectedDelivery && (
                        <p className={`${order.isOverdue ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                            <span className="text-gray-500">Delivery:</span>{' '}
                            {order.expectedDelivery ? new Date(order.expectedDelivery).toLocaleDateString() : '-'}
                            {order.isOverdue && ' (Overdue)'}
                        </p>
                    )}
                </div>
            ),
        },
        {
            key: 'total',
            header: 'Total',
            render: (val, order) => (
                <span className="font-medium text-gray-900">
                    LKR {(order.total ?? 0).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
            ),
        },
        {
            key: 'actions',
            header: 'Actions',
            render: (val, order) => {
                const canSend = order.status === 'DRAFT';
                const canReceive = order.status === 'SENT' || order.status === 'PARTIAL';
                const canCancel = order.status === 'DRAFT' || order.status === 'SENT';

                return (
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => navigate(`/purchase-orders/${order.id}`)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
                            title="View Details"
                        >
                            <Eye className="w-4 h-4" />
                        </button>
                        
                        {canSend && (
                            <button
                                onClick={() => handleSendPO(order.id)}
                                className="p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-600"
                                title="Send to Supplier"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        )}
                        
                        {canReceive && (
                            <button
                                onClick={() => handleReceiveClick(order)}
                                className="p-2 hover:bg-green-50 rounded-lg transition-colors text-green-600"
                                title="Receive Goods"
                            >
                                <Package className="w-4 h-4" />
                            </button>
                        )}
                        
                        {canCancel && (
                            <button
                                onClick={() => handleCancelPO(order.id)}
                                className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-600"
                                title="Cancel PO"
                            >
                                <XCircle className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                );
            },
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Purchase Orders</h1>
                    <p className="text-gray-500">Manage purchase orders and track deliveries</p>
                </div>
                <Button
                    variant="primary"
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    Create Purchase Order
                </Button>
            </div>

            {/* Status Tabs */}
            <div className="border-b border-gray-200">
                <div className="flex gap-1 overflow-x-auto pb-1">
                    {STATUS_TABS.map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setStatusFilter(tab.key)}
                            className={`px-4 py-2 text-sm font-medium rounded-t-lg whitespace-nowrap transition-colors ${
                                statusFilter === tab.key
                                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        type="text"
                        placeholder="Search by PO number or supplier..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Button variant="secondary" className="flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    Filters
                </Button>
                <Button variant="secondary" className="flex items-center gap-2" onClick={handleExportExcel}>
                    <Download className="w-4 h-4" />
                    Export
                </Button>
                <Button variant="secondary" className="flex items-center gap-2" onClick={handlePrint}>
                    <Printer className="w-4 h-4" />
                    Print
                </Button>
            </div>

            {/* Table */}
            <DataTable
                columns={columns}
                data={filteredOrders}
                isLoading={isLoading}
                emptyState={{
                    icon: AlertCircle,
                    title: 'No purchase orders found',
                    description: statusFilter === 'ALL' 
                        ? 'Create your first purchase order to get started'
                        : `No ${statusFilter.toLowerCase()} purchase orders found`,
                    action: {
                        label: 'Create Purchase Order',
                        onClick: () => setIsCreateModalOpen(true),
                    },
                }}
            />

            {/* Create Modal */}
            <Modal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                title="Create Purchase Order"
                maxWidth="max-w-5xl"
            >
                <PurchaseOrderForm
                    onSubmit={handleCreatePO}
                    onCancel={() => setIsCreateModalOpen(false)}
                    isSubmitting={createPO.isPending}
                />
            </Modal>

            {/* Receive Modal */}
            <Modal
                isOpen={isReceiveModalOpen}
                onClose={() => {
                    setIsReceiveModalOpen(false);
                    setSelectedPO(null);
                }}
                title={`Receive Goods - ${selectedPO?.poNumber}`}
                size="2xl"
            >
                {selectedPO && (
                    <ReceiveGoodsForm
                        purchaseOrder={selectedPO}
                        onSubmit={handleReceiveSubmit}
                        onCancel={() => {
                            setIsReceiveModalOpen(false);
                            setSelectedPO(null);
                        }}
                        isSubmitting={receiveGoods.isPending}
                    />
                )}
            </Modal>
        </div>
    );
};

export default PurchaseOrders;
