import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Send,
    Package,
    XCircle,
    Printer,
    Download,
    FileText,
    Calendar,
    User,
    Truck,
    Clock,
    CheckCircle,
    AlertCircle,
    Loader2,
    Building2,
    Pencil
} from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import { useTheme } from '../../context/ThemeContext';
import PurchaseOrderForm from '../../components/procurement/PurchaseOrderForm';
import { formatCurrency as fmtCurrency } from '../../utils/formatters';
import { 
    usePurchaseOrder, 
    useSendPurchaseOrder, 
    useCancelPurchaseOrder,
    useReceiveGoods,
    useUpdatePurchaseOrder
} from '../../hooks';
import POStatusBadge from '../../components/ui/POStatusBadge';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import ReceiveGoodsForm from '../../components/procurement/ReceiveGoodsForm';

const PurchaseOrderDetails = () => {
    const { id } = useParams();
    const { currency, formatCurrency } = useCurrency();
    const { isDarkMode } = useTheme();
    const navigate = useNavigate();
    const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    // Query
    const { data: order, isLoading, error } = usePurchaseOrder(id);

    // Mutations
    const sendPO = useSendPurchaseOrder();
    const cancelPO = useCancelPurchaseOrder();
    const receiveGoods = useReceiveGoods();
    const updatePO = useUpdatePurchaseOrder();

    const handleSend = () => {
        if (confirm('Send this purchase order to the supplier?')) {
            sendPO.mutate(id);
        }
    };

    const handleCancel = () => {
        if (confirm('Cancel this purchase order? This action cannot be undone.')) {
            cancelPO.mutate(id);
        }
    };

    const handleReceiveSubmit = (data) => {
        receiveGoods.mutate(
            { id, data },
            {
                onSuccess: () => setIsReceiveModalOpen(false),
            }
        );
    };

    const handleEditSubmit = (data) => {
        updatePO.mutate(
            { id, data },
            { onSuccess: () => setIsEditModalOpen(false) }
        );
    };

    const handlePrint = () => {
        const sym = currency || localStorage.getItem('app_currency') || 'Rs.';
        const fmt = (n) => fmtCurrency(n, sym);
        const sup = { name: order.supplierName, email: order.supplierEmail, phone: order.supplierPhone, address: order.supplierAddress };
        const lineItems = order.lineItems || [];
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Purchase Order — ${order.poNumber}</title>
                <style>
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap');
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { font-family: 'Inter', Arial, sans-serif; background: #fff; color: #1e293b; font-size: 13px; }
                    .page { max-width: 900px; margin: 0 auto; padding: 40px; }
                    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 36px; border-bottom: 2px solid #6366f1; padding-bottom: 24px; }
                    .brand { font-size: 22px; font-weight: 900; color: #6366f1; letter-spacing: -1px; text-transform: uppercase; }
                    .po-badge { background: #6366f1; color: #fff; font-weight: 900; font-size: 12px; padding: 6px 18px; border-radius: 999px; letter-spacing: 0.15em; text-transform: uppercase; }
                    .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 28px; }
                    .meta-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px 20px; }
                    .meta-card h4 { font-size: 9px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.15em; color: #94a3b8; margin-bottom: 10px; }
                    .meta-row { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 12px; }
                    .meta-row span:first-child { color: #64748b; }
                    .meta-row span:last-child { font-weight: 600; color: #1e293b; }
                    table { width: 100%; border-collapse: collapse; margin-bottom: 0; }
                    thead tr { background: #6366f1; color: #fff; }
                    thead th { padding: 11px 14px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; text-align: left; }
                    thead th.right { text-align: right; }
                    tbody tr { border-bottom: 1px solid #e2e8f0; }
                    tbody tr:hover { background: #f8fafc; }
                    tbody td { padding: 12px 14px; vertical-align: top; }
                    tbody td.right { text-align: right; font-weight: 600; }
                    tbody td.center { text-align: center; }
                    .product-name { font-weight: 700; color: #1e293b; }
                    .product-sku { font-size: 10px; color: #94a3b8; margin-top: 2px; }
                    .stock-chip { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; }
                    .stock-ok { background: #dcfce7; color: #16a34a; }
                    .stock-low { background: #fef2f2; color: #dc2626; }
                    tfoot tr { background: #f1f5f9; }
                    tfoot td { padding: 14px; font-weight: 700; font-size: 14px; }
                    .total-label { text-align: right; color: #64748b; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; }
                    .total-value { text-align: right; color: #6366f1; font-size: 18px; font-weight: 900; }
                    .notes { margin-top: 24px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 14px 18px; font-size: 12px; color: #92400e; }
                    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 10px; color: #94a3b8; }
                    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
                </style>
            </head>
            <body>
            <div class="page">
                <div class="header">
                    <div>
                        <div class="brand">Purchase Order</div>
                        <div style="font-size:22px;font-weight:900;color:#1e293b;margin-top:4px;letter-spacing:-1px">#${order.poNumber}</div>
                    </div>
                    <div class="po-badge">${order.status}</div>
                </div>

                <div class="meta-grid">
                    <div class="meta-card">
                        <h4>Supplier Details</h4>
                        <div class="meta-row"><span>Name</span><span>${sup.name || order.supplierName || 'N/A'}</span></div>
                        <div class="meta-row"><span>Email</span><span>${sup.email || order.supplierEmail || 'N/A'}</span></div>
                        <div class="meta-row"><span>Phone</span><span>${sup.phone || order.supplierPhone || 'N/A'}</span></div>
                        <div class="meta-row"><span>Address</span><span>${sup.address || order.supplierAddress || 'N/A'}</span></div>
                    </div>
                    <div class="meta-card">
                        <h4>Order Details</h4>
                        <div class="meta-row"><span>Order Date</span><span>${order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'N/A'}</span></div>
                        <div class="meta-row"><span>Expected Delivery</span><span>${order.expectedDelivery ? new Date(order.expectedDelivery).toLocaleDateString() : 'N/A'}</span></div>
                        <div class="meta-row"><span>Currency</span><span>${sym}</span></div>
                        <div class="meta-row"><span>Items</span><span>${lineItems.length}</span></div>
                    </div>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th class="center">Ordered Qty</th>
                            <th class="center">Received Qty</th>
                            <th class="center">Current Stock</th>
                            <th class="right">Unit Cost</th>
                            <th class="right">Line Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${lineItems.map(item => {
                            const lineTotal = (item.quantityOrdered || item.quantity || 0) * (item.unitCost || item.unitPrice || 0);
                            const stock = item.currentStock ?? item.availableStock ?? item.stockQty ?? null;
                            const stockLabel = stock !== null ? stock : '—';
                            const stockClass = stock !== null ? (stock <= 5 ? 'stock-low' : 'stock-ok') : '';
                            return `
                            <tr>
                                <td>
                                    <div class="product-name">${item.productName || item.product?.name || 'N/A'}</div>
                                    ${item.productSku ? '<div class="product-sku">SKU: ' + item.productSku + '</div>' : ''}
                                </td>
                                <td class="center">${item.quantityOrdered || item.quantity || 0}</td>
                                <td class="center">${item.quantityReceived || 0}</td>
                                <td class="center"><span class="stock-chip ${stockClass}">${stockLabel}</span></td>
                                <td class="right">${fmt(item.unitCost || item.unitPrice || 0)}</td>
                                <td class="right">${fmt(lineTotal)}</td>
                            </tr>`;
                        }).join('')}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="5" class="total-label">Grand Total</td>
                            <td class="total-value">${fmt(order.total || 0)}</td>
                        </tr>
                    </tfoot>
                </table>

                ${order.notes ? '<div class="notes"><strong>Notes:</strong> ' + order.notes + '</div>' : ''}

                <div class="footer">
                    <span>Generated on ${new Date().toLocaleString()}</span>
                    <span>PO #${order.poNumber} — ${order.status}</span>
                </div>
            </div>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    const handleExport = () => {
        const csvContent = [
            ['PO Number', 'Status', 'Supplier', 'Order Date', 'Expected Delivery', 'Total'].join(','),
            [
                order.poNumber,
                order.status,
                order.supplier?.name || order.supplierName || 'N/A',
                order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'N/A',
                order.expectedDelivery ? new Date(order.expectedDelivery).toLocaleDateString() : 'N/A',
                order.total || 0
            ].join(',')
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `po-${order.poNumber}-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600 dark:text-blue-400" />
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="text-center py-12">
                <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Purchase Order Not Found</h3>
                <Button variant="secondary" onClick={() => navigate('/purchase-orders')} className="mt-4">
                    Back to Purchase Orders
                </Button>
            </div>
        );
    }

    const canSend = order.status === 'DRAFT';
    const canReceive = order.status === 'SENT' || order.status === 'PARTIAL';
    const canCancel = order.status === 'DRAFT' || order.status === 'SENT';

    const timeline = [
        { 
            status: 'Created', 
            date: order.createdAt, 
            icon: FileText,
            complete: true 
        },
        { 
            status: 'Sent', 
            date: order.sentAt, 
            icon: Send,
            complete: ['SENT', 'PARTIAL', 'RECEIVED'].includes(order.status) 
        },
        { 
            status: 'Received', 
            date: order.receivedAt || (order.status === 'RECEIVED' ? order.updatedAt : null), 
            icon: CheckCircle,
            complete: order.status === 'RECEIVED' 
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/purchase-orders')}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{order.poNumber}</h1>
                            <POStatusBadge status={order.status} isDarkMode={isDarkMode} />
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">
                            Created {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button variant="secondary" className="flex items-center gap-2" onClick={handlePrint}>
                        <Printer className="w-4 h-4" />
                        Print
                    </Button>
                    <Button variant="secondary" className="flex items-center gap-2" onClick={handleExport}>
                        <Download className="w-4 h-4" />
                        Export
                    </Button>

                    {order.status === 'DRAFT' && (
                        <Button
                            variant="secondary"
                            onClick={() => setIsEditModalOpen(true)}
                            className="flex items-center gap-2"
                        >
                            <Pencil className="w-4 h-4" />
                            Edit
                        </Button>
                    )}
                    
                    {canSend && (
                        <Button 
                            variant="primary" 
                            onClick={handleSend}
                            isLoading={sendPO.isPending}
                            className="flex items-center gap-2"
                        >
                            <Send className="w-4 h-4" />
                            Send to Supplier
                        </Button>
                    )}
                    
                    {canReceive && (
                        <Button 
                            variant="primary" 
                            onClick={() => setIsReceiveModalOpen(true)}
                            className="flex items-center gap-2"
                        >
                            <Package className="w-4 h-4" />
                            Receive Goods
                        </Button>
                    )}
                    
                    {canCancel && (
                        <Button 
                            variant="danger" 
                            onClick={handleCancel}
                            isLoading={cancelPO.isPending}
                            className="flex items-center gap-2"
                        >
                            <XCircle className="w-4 h-4" />
                            Cancel
                        </Button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Supplier Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                            Supplier Information
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Name</p>
                                <p className="font-medium text-gray-900 dark:text-white">{order.supplierName || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
                                <p className="font-medium text-gray-900 dark:text-white">{order.supplierEmail || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Phone</p>
                                <p className="font-medium text-gray-900 dark:text-white">{order.supplierPhone || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Address</p>
                                <p className="font-medium text-gray-900 dark:text-white">{order.supplierAddress || 'N/A'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Line Items */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <Package className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                                Line Items
                            </h3>
                        </div>
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Product</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Ordered</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Received</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Unit Cost</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Line Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {(order.lineItems || []).map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-medium text-gray-900 dark:text-white">{item.productName}</p>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">SKU: {item.productSku}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center text-gray-700 dark:text-gray-300">{item.quantityOrdered}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={item.quantityReceived > 0 ? 'text-green-600 dark:text-green-400 font-medium' : 'text-gray-400 dark:text-gray-500'}>
                                                {item.quantityReceived || 0}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right text-gray-700 dark:text-gray-300">{formatCurrency(item.unitCost || 0)}</td>
                                        <td className="px-6 py-4 text-right font-medium text-gray-900 dark:text-white">
                                            {formatCurrency(item.quantityOrdered * (item.unitCost || 0))}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-gray-50 dark:bg-gray-700/50">
                                <tr>
                                    <td colSpan={4} className="px-6 py-4 text-right font-medium text-gray-900 dark:text-white">
                                        Total Amount
                                    </td>
                                    <td className="px-6 py-4 text-right font-bold text-lg text-gray-900 dark:text-white">
                                        {formatCurrency(order.total || 0)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    {/* Notes */}
                    {order.notes && (
                        <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-700/50 p-6">
                            <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-300 mb-2 flex items-center gap-2">
                                <FileText className="w-4 h-4" />
                                Notes
                            </h3>
                            <p className="text-yellow-700 dark:text-yellow-400">{order.notes}</p>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Timeline */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                            Timeline
                        </h3>
                        <div className="space-y-4">
                            {timeline.map((step, index) => (
                                <div key={step.status} className="flex items-start gap-3">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                                        step.complete
                                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500'
                                    }`}>
                                        <step.icon className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className={`font-medium ${
                                            step.complete
                                                ? 'text-gray-900 dark:text-white'
                                                : 'text-gray-500 dark:text-gray-400'
                                        }`}>
                                            {step.status}
                                        </p>
                                        {step.date && (
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                {new Date(step.date).toLocaleString()}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Order Info */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                            Order Details
                        </h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Order Date</span>
                                <span className="font-medium text-gray-900 dark:text-white">{order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'N/A'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Expected Delivery</span>
                                <span className="font-medium text-gray-900 dark:text-white">{order.expectedDelivery ? new Date(order.expectedDelivery).toLocaleDateString() : 'N/A'}</span>
                            </div>
                            {order.actualDelivery && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500 dark:text-gray-400">Actual Delivery</span>
                                    <span className="font-medium text-green-600 dark:text-green-400">
                                        {new Date(order.actualDelivery).toLocaleDateString()}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Items</span>
                                <span className="font-medium text-gray-900 dark:text-white">{(order.lineItems || []).length}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Receive Modal */}
            <Modal
                isOpen={isReceiveModalOpen}
                onClose={() => setIsReceiveModalOpen(false)}
                title="Receive Goods"
                size="2xl"
                dark={isDarkMode}
            >
                <ReceiveGoodsForm
                    purchaseOrder={order}
                    onSubmit={handleReceiveSubmit}
                    onCancel={() => setIsReceiveModalOpen(false)}
                    isSubmitting={receiveGoods.isPending}
                />
            </Modal>

            {/* Edit Modal */}
            <Modal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                title={`Edit ${order.poNumber}`}
                maxWidth="max-w-5xl"
                dark={isDarkMode}
            >
                <PurchaseOrderForm
                    initialData={order}
                    onSubmit={handleEditSubmit}
                    onCancel={() => setIsEditModalOpen(false)}
                    isSubmitting={updatePO.isPending}
                />
            </Modal>
        </div>
    );
};

export default PurchaseOrderDetails;
