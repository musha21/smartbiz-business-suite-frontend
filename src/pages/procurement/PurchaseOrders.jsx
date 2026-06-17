import React, { useState, useMemo } from 'react';
import { useCurrency } from '../../context/CurrencyContext';
import { useTheme } from '../../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import {
    Plus, Search, Send, Package, XCircle,
    Eye, Filter, Download, Printer, Pencil, AlertTriangle,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import {
    usePurchaseOrders, useCreatePurchaseOrder,
    useSendPurchaseOrder, useCancelPurchaseOrder,
    useCreateDirectPurchase,
} from '../../hooks';
import { useReceiveGoods } from '../../hooks/useReceiveGoods';
import POStatusBadge from '../../components/ui/POStatusBadge';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import DataTable from '../../components/ui/DataTable';
import PurchaseOrderForm from '../../components/procurement/PurchaseOrderForm';
import ReceiveGoodsForm from '../../components/procurement/ReceiveGoodsForm';
import DirectPurchaseForm from '../../components/procurement/DirectPurchaseForm';

const STATUS_TABS = [
    { key: 'ALL',       label: 'All' },
    { key: 'DRAFT',     label: 'Draft' },
    { key: 'SENT',      label: 'Sent' },
    { key: 'PARTIAL',   label: 'Partial' },
    { key: 'RECEIVED',  label: 'Received' },
    { key: 'CANCELLED', label: 'Cancelled' },
    { key: 'OVERDUE',   label: 'Overdue' },
];

const PurchaseOrders = () => {
    const { formatCurrency, currencySymbol } = useCurrency();
    const { isDarkMode } = useTheme();
    const navigate = useNavigate();

    const [statusFilter, setStatusFilter] = useState('ALL');
    const [searchInput, setSearchInput] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // Modal states
    const [isCreateModalOpen, setIsCreateModalOpen]   = useState(false);
    const [isDirectModalOpen, setIsDirectModalOpen]   = useState(false);
    const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
    const [selectedPO, setSelectedPO]                 = useState(null);

    // ── Confirm modal ────────────────────────────────────────────────────────
    const [confirmAction, setConfirmAction] = useState(null);

    const openConfirm = (title, message, onConfirm) =>
        setConfirmAction({ title, message, onConfirm });
    const closeConfirm = () => setConfirmAction(null);
    // ─────────────────────────────────────────────────────────────────────────

    // Debounce search
    React.useEffect(() => {
        const h = setTimeout(() => setSearchTerm(searchInput), 400);
        return () => clearTimeout(h);
    }, [searchInput]);

    const { data: ordersData, isLoading } = usePurchaseOrders({
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        search: searchTerm || undefined,
    });

    const createPO       = useCreatePurchaseOrder();
    const createDirectPO = useCreateDirectPurchase();
    const sendPO         = useSendPurchaseOrder();
    const cancelPO       = useCancelPurchaseOrder();
    const receiveGoods   = useReceiveGoods();

    const orders = ordersData?.data ?? [];

    const filteredOrders = useMemo(() => {
        if (!searchTerm) return orders;
        const t = searchTerm.toLowerCase();
        return orders.filter(o =>
            o.poNumber?.toLowerCase().includes(t) ||
            o.supplierName?.toLowerCase().includes(t)
        );
    }, [orders, searchTerm]);

    // ── Handlers ─────────────────────────────────────────────────────────────
    const handleCreatePO = (data) =>
        createPO.mutate(data, { onSuccess: () => setIsCreateModalOpen(false) });

    const handleCreateDirectPO = (data) =>
        createDirectPO.mutate(data, { onSuccess: () => setIsDirectModalOpen(false) });

    const handleSendPO = (id) =>
        openConfirm(
            'Send Purchase Order',
            'This will send the purchase order to the supplier. Continue?',
            () => { sendPO.mutate(id); closeConfirm(); }
        );

    const handleCancelPO = (id) =>
        openConfirm(
            'Cancel Purchase Order',
            'This action cannot be undone. The order will be permanently cancelled.',
            () => { cancelPO.mutate(id); closeConfirm(); }
        );

    const handleReceiveClick = (order) => {
        setSelectedPO(order);
        setIsReceiveModalOpen(true);
    };

    const handleReceiveSubmit = (data) =>
        receiveGoods.mutate(
            { id: selectedPO.id, data },
            { onSuccess: () => { setIsReceiveModalOpen(false); setSelectedPO(null); } }
        );

    const handleExportExcel = () => {
        const rows = [
            ['PO Number', 'Supplier', 'Order Date', 'Expected Delivery', 'Status', 'Total'],
            ...filteredOrders.map(o => [
                o.poNumber,
                o.supplierName || o.supplier?.name || 'N/A',
                o.orderDate        ? new Date(o.orderDate).toLocaleDateString()        : 'N/A',
                o.expectedDelivery ? new Date(o.expectedDelivery).toLocaleDateString() : 'N/A',
                o.status,
                o.total ?? 0,
            ]),
        ];
        const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `purchase-orders-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    const handlePrint = () => {
        const w = window.open('', '_blank');
        w.document.write(`
            <html><head><title>Purchase Orders</title>
            <style>table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f2f2f2}</style>
            </head><body><h2>Purchase Orders</h2><table>
            <tr><th>PO#</th><th>Supplier</th><th>Order Date</th><th>Expected</th><th>Status</th><th>Total</th></tr>
            ${filteredOrders.map(o => `<tr>
                <td>${o.poNumber}</td>
                <td>${o.supplierName || o.supplier?.name || 'N/A'}</td>
                <td>${o.orderDate ? new Date(o.orderDate).toLocaleDateString() : '-'}</td>
                <td>${o.expectedDelivery ? new Date(o.expectedDelivery).toLocaleDateString() : '-'}</td>
                <td>${o.status}</td>
                <td>${currencySymbol} ${(o.total ?? 0).toFixed(2)}</td>
            </tr>`).join('')}
            </table></body></html>
        `);
        w.document.close();
        w.print();
    };
    // ─────────────────────────────────────────────────────────────────────────

    // ── Theme tokens ──────────────────────────────────────────────────────────
    const tk = isDarkMode ? {
        // text
        primary:    'text-slate-100',
        secondary:  'text-slate-300',
        muted:      'text-slate-500',
        overdue:    'text-red-400 font-medium',
        // icon action buttons
        iconBase:   'p-2 rounded-lg transition-colors duration-150 text-slate-400 hover:text-slate-100 hover:bg-white/10',
        iconView:   'text-slate-400 hover:text-slate-100 hover:bg-white/10',
        iconEdit:   'text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/15',
        iconSend:   'text-blue-400   hover:text-blue-300   hover:bg-blue-500/15',
        iconReceive:'text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/15',
        iconCancel: 'text-rose-400   hover:text-rose-300   hover:bg-rose-500/15',
        // tabs
        tabActive:   'text-blue-400 border-b-2 border-blue-400 bg-blue-900/20',
        tabInactive: 'text-slate-400 hover:text-slate-200 hover:bg-white/5',
        tabBorder:   'border-white/10',
        // page
        pageTitle:    'text-white',
        pageSubtitle: 'text-slate-400',
        searchIcon:   'text-slate-500',
        // confirm modal
        confirmText:   'text-slate-300',
        confirmIcon:   'text-amber-400',
    } : {
        // text
        primary:    'text-gray-900',
        secondary:  'text-gray-700',
        muted:      'text-gray-500',
        overdue:    'text-red-600 font-medium',
        // icon action buttons — visible strokes + clear hover fills in light mode
        iconBase:   'p-2 rounded-lg transition-colors duration-150 text-gray-500 hover:text-gray-700 hover:bg-gray-100',
        iconView:   'text-gray-500   hover:text-gray-700   hover:bg-gray-100',
        iconEdit:   'text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50',
        iconSend:   'text-blue-600   hover:text-blue-700   hover:bg-blue-50',
        iconReceive:'text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50',
        iconCancel: 'text-rose-600   hover:text-rose-700   hover:bg-rose-50',
        // tabs
        tabActive:   'text-blue-600 border-b-2 border-blue-600 bg-blue-50',
        tabInactive: 'text-gray-500 hover:text-gray-800 hover:bg-gray-100',
        tabBorder:   'border-gray-200',
        // page
        pageTitle:    'text-gray-900',
        pageSubtitle: 'text-gray-500',
        searchIcon:   'text-gray-400',
        // confirm modal
        confirmText:   'text-gray-600',
        confirmIcon:   'text-amber-500',
    };

    const iconBtn = (colorKey) =>
        `p-2 rounded-lg transition-colors duration-150 ${tk[colorKey]}`;
    // ─────────────────────────────────────────────────────────────────────────

    const columns = [
        {
            key: 'poNumber',
            label: 'PO Number',
            render: (_, order) => (
                <span className={`font-semibold ${tk.primary}`}>{order.poNumber}</span>
            ),
        },
        {
            key: 'supplier',
            label: 'Supplier',
            render: (_, order) => (
                <span className={`font-medium ${tk.primary}`}>
                    {order.supplierName || order.supplier?.name || '—'}
                </span>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            render: (_, order) => (
                <POStatusBadge status={order.status} size="sm" isDarkMode={isDarkMode} />
            ),
        },
        {
            key: 'dates',
            label: 'Dates',
            render: (_, order) => (
                <div className="text-sm space-y-0.5">
                    <p className={tk.secondary}>
                        <span className={tk.muted}>Order: </span>
                        {order.orderDate ? new Date(order.orderDate).toLocaleDateString() : '—'}
                    </p>
                    {order.expectedDelivery && (
                        <p className={order.isOverdue ? tk.overdue : tk.muted}>
                            <span className={tk.muted}>Delivery: </span>
                            {new Date(order.expectedDelivery).toLocaleDateString()}
                            {order.isOverdue && ' (Overdue)'}
                        </p>
                    )}
                </div>
            ),
        },
        {
            key: 'total',
            label: 'Total',
            render: (_, order) => (
                <span className={`font-semibold ${tk.primary}`}>
                    {formatCurrency(order.total ?? 0)}
                </span>
            ),
        },
        {
            key: 'rowActions',
            label: 'Actions',
            render: (_, order) => {
                const canSend    = order.status === 'DRAFT';
                const canReceive = order.status === 'SENT' || order.status === 'PARTIAL';
                const canCancel  = order.status === 'DRAFT' || order.status === 'SENT';

                return (
                    <div className="flex items-center gap-1">
                        {/* View */}
                        <button
                            onClick={() => navigate(`/purchase-orders/${order.id}`)}
                            className={iconBtn('iconView')}
                            title="View Details"
                        >
                            <Eye className="w-4 h-4" />
                        </button>

                        {/* Edit (DRAFT only) */}
                        {order.status === 'DRAFT' && (
                            <button
                                onClick={() => navigate(`/purchase-orders/${order.id}`)}
                                className={iconBtn('iconEdit')}
                                title="Edit Draft"
                            >
                                <Pencil className="w-4 h-4" />
                            </button>
                        )}

                        {/* Send */}
                        {canSend && (
                            <button
                                onClick={() => handleSendPO(order.id)}
                                className={iconBtn('iconSend')}
                                title="Send to Supplier"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        )}

                        {/* Receive */}
                        {canReceive && (
                            <button
                                onClick={() => handleReceiveClick(order)}
                                className={iconBtn('iconReceive')}
                                title="Receive Goods"
                            >
                                <Package className="w-4 h-4" />
                            </button>
                        )}

                        {/* Cancel */}
                        {canCancel && (
                            <button
                                onClick={() => handleCancelPO(order.id)}
                                className={iconBtn('iconCancel')}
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
        <div className="space-y-6 min-h-screen">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className={`text-2xl font-bold ${tk.pageTitle}`}>Purchase Orders</h1>
                    <p className={tk.pageSubtitle}>Manage purchase orders and track deliveries</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        variant="secondary"
                        onClick={() => setIsDirectModalOpen(true)}
                        className="flex items-center gap-2 !bg-emerald-600 !text-white hover:!bg-emerald-700 !shadow-lg !shadow-emerald-200/20 dark:!bg-emerald-600 dark:hover:!bg-emerald-700"
                    >
                        <Package className="w-4 h-4" />
                        Record Direct Purchase
                    </Button>
                    <Button
                        variant="primary"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        Create Purchase Order
                    </Button>
                </div>
            </div>

            {/* Status Tabs */}
            <div className={`border-b ${tk.tabBorder}`}>
                <div className="flex gap-1 overflow-x-auto pb-1">
                    {STATUS_TABS.map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setStatusFilter(tab.key)}
                            className={`px-4 py-2 text-sm font-medium rounded-t-lg whitespace-nowrap transition-colors duration-150 ${
                                statusFilter === tab.key ? tk.tabActive : tk.tabInactive
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Filters / toolbar */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${tk.searchIcon}`} />
                    <Input
                        type="text"
                        placeholder="Search by PO number or supplier..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Button
                    variant="outline"
                    className={`flex items-center gap-2 border transition-all ${
                        isDarkMode
                            ? '!border-indigo-500/20 !text-indigo-400 hover:!bg-indigo-500/10'
                            : '!border-indigo-100 !bg-indigo-50/40 !text-indigo-600 hover:!bg-indigo-50 hover:!border-indigo-200'
                    }`}
                >
                    <Filter className="w-4 h-4" /> Filters
                </Button>
                <Button
                    variant="outline"
                    className={`flex items-center gap-2 border transition-all ${
                        isDarkMode
                            ? '!border-emerald-500/20 !text-emerald-400 hover:!bg-emerald-500/10'
                            : '!border-emerald-100 !bg-emerald-50/40 !text-emerald-600 hover:!bg-emerald-50 hover:!border-emerald-200'
                    }`}
                    onClick={handleExportExcel}
                >
                    <Download className="w-4 h-4" /> Export
                </Button>
                <Button
                    variant="outline"
                    className={`flex items-center gap-2 border transition-all ${
                        isDarkMode
                            ? '!border-amber-500/20 !text-amber-400 hover:!bg-amber-500/10'
                            : '!border-amber-100 !bg-amber-50/40 !text-amber-600 hover:!bg-amber-50 hover:!border-amber-200'
                    }`}
                    onClick={handlePrint}
                >
                    <Printer className="w-4 h-4" /> Print
                </Button>
            </div>

            {/* Table */}
            <DataTable
                columns={columns}
                data={filteredOrders}
                dark={isDarkMode}
                isLoading={isLoading}
                emptyTitle="No purchase orders found"
                emptyMessage={
                    statusFilter === 'ALL'
                        ? 'Create your first purchase order to get started'
                        : `No ${statusFilter.toLowerCase()} purchase orders found`
                }
                emptyAction={() => setIsCreateModalOpen(true)}
                emptyActionLabel="Create Purchase Order"
            />

            {/* Create PO Modal */}
            <Modal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                title="Create Purchase Order"
                maxWidth="max-w-5xl"
                dark={isDarkMode}
            >
                <PurchaseOrderForm
                    onSubmit={handleCreatePO}
                    onCancel={() => setIsCreateModalOpen(false)}
                    isSubmitting={createPO.isPending}
                />
            </Modal>

            {/* Direct Purchase Modal */}
            <Modal
                isOpen={isDirectModalOpen}
                onClose={() => setIsDirectModalOpen(false)}
                title="Record Direct Purchase"
                maxWidth="max-w-5xl"
                dark={isDarkMode}
            >
                <DirectPurchaseForm
                    onSubmit={handleCreateDirectPO}
                    onCancel={() => setIsDirectModalOpen(false)}
                    isSubmitting={createDirectPO.isPending}
                />
            </Modal>

            {/* Receive Goods Modal */}
            <Modal
                isOpen={isReceiveModalOpen}
                onClose={() => { setIsReceiveModalOpen(false); setSelectedPO(null); }}
                title={`Receive Goods — ${selectedPO?.poNumber ?? ''}`}
                size="2xl"
                dark={isDarkMode}
            >
                {selectedPO && (
                    <ReceiveGoodsForm
                        purchaseOrder={selectedPO}
                        onSubmit={handleReceiveSubmit}
                        onCancel={() => { setIsReceiveModalOpen(false); setSelectedPO(null); }}
                        isSubmitting={receiveGoods.isPending}
                    />
                )}
            </Modal>

            {/* ── Confirm Modal ──────────────────────────────────────────────── */}
            <Modal
                isOpen={!!confirmAction}
                onClose={closeConfirm}
                title={confirmAction?.title ?? ''}
                maxWidth="max-w-sm"
                dark={isDarkMode}
            >
                <div className="space-y-4">
                    <div className="flex gap-3">
                        <AlertTriangle className={`w-5 h-5 mt-0.5 shrink-0 ${tk.confirmIcon}`} />
                        <p className={`text-sm ${tk.confirmText}`}>
                            {confirmAction?.message}
                        </p>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="secondary" onClick={closeConfirm}>Cancel</Button>
                        <Button variant="danger"    onClick={confirmAction?.onConfirm}>Confirm</Button>
                    </div>
                </div>
            </Modal>
            {/* ──────────────────────────────────────────────────────────────── */}
        </div>
    );
};

export default PurchaseOrders;