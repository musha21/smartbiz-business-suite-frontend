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
    Loader2
} from 'lucide-react';
import { 
    usePurchaseOrder, 
    useSendPurchaseOrder, 
    useCancelPurchaseOrder,
    useReceiveGoods 
} from '../../hooks';
import POStatusBadge from '../../components/ui/POStatusBadge';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import ReceiveGoodsForm from '../../components/procurement/ReceiveGoodsForm';

const PurchaseOrderDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);

    // Query
    const { data: order, isLoading, error } = usePurchaseOrder(id);

    // Mutations
    const sendPO = useSendPurchaseOrder();
    const cancelPO = useCancelPurchaseOrder();
    const receiveGoods = useReceiveGoods();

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

    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Purchase Order ${order.poNumber}</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 20px; }
                        table { border-collapse: collapse; width: 100%; margin-top: 20px; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; }
                        .header { margin-bottom: 20px; }
                        .info { margin: 10px 0; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h2>Purchase Order: ${order.poNumber}</h2>
                        <div class="info"><strong>Status:</strong> ${order.status}</div>
                        <div class="info"><strong>Supplier:</strong> ${order.supplier?.name || order.supplierName || 'N/A'}</div>
                        <div class="info"><strong>Order Date:</strong> ${order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'N/A'}</div>
                        <div class="info"><strong>Expected Delivery:</strong> ${order.expectedDelivery ? new Date(order.expectedDelivery).toLocaleDateString() : 'N/A'}</div>
                    </div>
                    <table>
                        <tr>
                            <th>Item</th>
                            <th>Quantity</th>
                            <th>Unit Price</th>
                            <th>Total</th>
                        </tr>
                        ${(order.items || []).map(item => `
                            <tr>
                                <td>${item.productName || item.product?.name || 'N/A'}</td>
                                <td>${item.quantity}</td>
                                <td>LKR ${(item.unitPrice || 0).toFixed(2)}</td>
                                <td>LKR ${(item.total || item.quantity * item.unitPrice || 0).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </table>
                    <div style="margin-top: 20px; text-align: right;">
                        <strong>Total: LKR ${(order.total || 0).toFixed(2)}</strong>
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
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="text-center py-12">
                <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900">Purchase Order Not Found</h3>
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
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-gray-900">{order.poNumber}</h1>
                            <POStatusBadge status={order.status} />
                        </div>
                        <p className="text-gray-500 mt-1">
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
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <User className="w-5 h-5 text-gray-500" />
                            Supplier Information
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500">Name</p>
                                <p className="font-medium text-gray-900">{order.supplier?.name || order.supplierName || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Email</p>
                                <p className="font-medium text-gray-900">{order.supplier?.email || order.supplierEmail || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Phone</p>
                                <p className="font-medium text-gray-900">{order.supplier?.phone || order.supplierPhone || 'N/A'}</p>
                            </div>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Address</p>
                            <p className="font-medium text-gray-900">{order.supplier?.address || order.supplierAddress || 'N/A'}</p>
                        </div>
                    </div>

                    {/* Line Items */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="p-6 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                                <Package className="w-5 h-5 text-gray-500" />
                                Line Items
                            </h3>
                        </div>
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Ordered</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Received</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Unit Cost</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Line Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {(order.lineItems || []).map((item) => (
                                    <tr key={item.id}>
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-medium text-gray-900">{item.productName}</p>
                                                <p className="text-sm text-gray-500">SKU: {item.productSku}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">{item.quantityOrdered}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={item.quantityReceived > 0 ? 'text-green-600 font-medium' : 'text-gray-400'}>
                                                {item.quantityReceived || 0}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">${item.unitCost?.toFixed(2)}</td>
                                        <td className="px-6 py-4 text-right font-medium">
                                            ${(item.quantityOrdered * item.unitCost).toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-gray-50">
                                <tr>
                                    <td colSpan={4} className="px-6 py-4 text-right font-medium text-gray-900">
                                        Total Amount
                                    </td>
                                    <td className="px-6 py-4 text-right font-bold text-lg text-gray-900">
                                        ${order.totalAmount?.toFixed(2)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    {/* Notes */}
                    {order.notes && (
                        <div className="bg-yellow-50 rounded-xl border border-yellow-200 p-6">
                            <h3 className="text-sm font-medium text-yellow-800 mb-2 flex items-center gap-2">
                                <FileText className="w-4 h-4" />
                                Notes
                            </h3>
                            <p className="text-yellow-700">{order.notes}</p>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Timeline */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-500" />
                            Timeline
                        </h3>
                        <div className="space-y-4">
                            {timeline.map((step, index) => (
                                <div key={step.status} className="flex items-start gap-3">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                                        step.complete ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                                    }`}>
                                        <step.icon className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className={`font-medium ${step.complete ? 'text-gray-900' : 'text-gray-500'}`}>
                                            {step.status}
                                        </p>
                                        {step.date && (
                                            <p className="text-sm text-gray-500">
                                                {new Date(step.date).toLocaleString()}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Order Info */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-500" />
                            Order Details
                        </h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Order Date</span>
                                <span className="font-medium">{new Date(order.orderDate).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Expected Delivery</span>
                                <span className="font-medium">
                                    {order.expectedDelivery 
                                        ? new Date(order.expectedDelivery).toLocaleDateString()
                                        : 'Not specified'
                                    }
                                </span>
                            </div>
                            {order.actualDeliveryDate && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Actual Delivery</span>
                                    <span className="font-medium text-green-600">
                                        {new Date(order.actualDeliveryDate).toLocaleDateString()}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span className="text-gray-500">Items</span>
                                <span className="font-medium">{(order.lineItems || []).length}</span>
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
            >
                <ReceiveGoodsForm
                    purchaseOrder={order}
                    onSubmit={handleReceiveSubmit}
                    onCancel={() => setIsReceiveModalOpen(false)}
                    isSubmitting={receiveGoods.isPending}
                />
            </Modal>
        </div>
    );
};

export default PurchaseOrderDetails;
