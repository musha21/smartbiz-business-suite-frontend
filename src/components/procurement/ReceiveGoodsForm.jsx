import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, Package, ClipboardList } from 'lucide-react';
import Button from '../ui/Button';

// Validation schema
const receiveGoodsSchema = z.object({
    actualDeliveryDate: z.string().min(1, 'Delivery date is required'),
    notes: z.string().optional(),
});

/**
 * Receive Goods Form - For receiving goods against a purchase order
 * @param {object} purchaseOrder - The PO being received
 * @param {Function} onSubmit - Callback with receive data
 * @param {boolean} isSubmitting - Loading state
 * @param {Function} onCancel - Cancel callback
 */
const ReceiveGoodsForm = ({ 
    purchaseOrder, 
    onSubmit, 
    isSubmitting = false,
    onCancel 
}) => {
    const [receivedItems, setReceivedItems] = useState(() => {
        // Initialize with line items, setting received quantity to 0
        return (purchaseOrder?.lineItems || []).map(item => ({
            lineItemId: item.id,
            productName: item.productName,
            quantityOrdered: item.quantityOrdered,
            quantityAlreadyReceived: item.quantityReceived || 0,
            quantityReceiving: 0,
            batchNumber: '',
        }));
    });

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm({
        resolver: zodResolver(receiveGoodsSchema),
        defaultValues: {
            actualDeliveryDate: new Date().toISOString().split('T')[0],
            notes: '',
        }
    });

    const handleQuantityChange = (index, value) => {
        const newItems = [...receivedItems];
        newItems[index].quantityReceiving = parseInt(value) || 0;
        setReceivedItems(newItems);
    };

    const handleBatchChange = (index, value) => {
        const newItems = [...receivedItems];
        newItems[index].batchNumber = value;
        setReceivedItems(newItems);
    };

    // Generate suggested batch number
    const generateBatchNumber = () => {
        const poNumber = purchaseOrder?.poNumber || 'PO';
        const date = new Date().toISOString().split('T')[0].replace(/-/g, '');
        return `${poNumber}-${date}`;
    };

    const handleFormSubmit = (formData) => {
        // Filter items that are actually being received
        const itemsToReceive = receivedItems
            .filter(item => item.quantityReceiving > 0)
            .map(item => ({
                lineItemId: item.lineItemId,
                quantityReceived: item.quantityReceiving,
                batchNumber: item.batchNumber || generateBatchNumber(),
            }));

        if (itemsToReceive.length === 0) {
            alert('Please enter at least one quantity received');
            return;
        }

        const submitData = {
            receivedItems: itemsToReceive,
            actualDeliveryDate: formData.actualDeliveryDate,
            notes: formData.notes,
        };

        onSubmit(submitData);
    };

    const today = new Date().toISOString().split('T')[0];
    const totalReceiving = receivedItems.reduce((sum, item) => sum + item.quantityReceiving, 0);
    const totalOrdered = receivedItems.reduce((sum, item) => sum + item.quantityOrdered, 0);

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            {/* PO Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{purchaseOrder?.poNumber}</h4>
                    <span className="text-sm text-gray-500">{purchaseOrder?.supplierName}</span>
                </div>
                <div className="text-sm text-gray-600">
                    <span className="font-medium">{totalReceiving}</span> of{' '}
                    <span className="font-medium">{totalOrdered}</span> items being received
                </div>
            </div>

            {/* Line Items */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                    Items to Receive
                </label>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium text-gray-700">Product</th>
                                <th className="px-4 py-3 text-center font-medium text-gray-700 w-20">Ordered</th>
                                <th className="px-4 py-3 text-center font-medium text-gray-700 w-20">Already Rec'd</th>
                                <th className="px-4 py-3 text-center font-medium text-gray-700 w-24">Now Receiving</th>
                                <th className="px-4 py-3 text-left font-medium text-gray-700 w-40">Batch #</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {receivedItems.map((item, index) => (
                                <tr key={item.lineItemId} className="hover:bg-gray-50">
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-gray-900">{item.productName}</div>
                                    </td>
                                    <td className="px-4 py-3 text-center text-gray-700">
                                        {item.quantityOrdered}
                                    </td>
                                    <td className="px-4 py-3 text-center text-gray-700">
                                        {item.quantityAlreadyReceived}
                                    </td>
                                    <td className="px-4 py-3">
                                        <input
                                            type="number"
                                            min="0"
                                            max={item.quantityOrdered - item.quantityAlreadyReceived}
                                            value={item.quantityReceiving}
                                            onChange={(e) => handleQuantityChange(index, e.target.value)}
                                            className="w-full px-2 py-1 border border-gray-300 rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <input
                                            type="text"
                                            value={item.batchNumber}
                                            onChange={(e) => handleBatchChange(index, e.target.value)}
                                            placeholder={generateBatchNumber()}
                                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="mt-2 text-xs text-gray-500">
                    Leave "Now Receiving" blank or 0 for items not being received in this batch.
                    Batch number will auto-generate if left empty.
                </p>
            </div>

            {/* Delivery Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Actual Delivery Date <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="date"
                            {...register('actualDeliveryDate')}
                            max={today}
                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    {errors.actualDeliveryDate && (
                        <p className="mt-1 text-sm text-red-600">{errors.actualDeliveryDate.message}</p>
                    )}
                </div>
            </div>

            {/* Notes */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes / Discrepancies
                </label>
                <div className="relative">
                    <ClipboardList className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <textarea
                        {...register('notes')}
                        rows={3}
                        placeholder="Note any discrepancies, damages, or other issues..."
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    />
                </div>
            </div>

            {/* Summary */}
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                <div className="flex items-center gap-2 text-blue-900">
                    <Package className="w-5 h-5" />
                    <span className="font-medium">Receiving Summary</span>
                </div>
                <div className="mt-2 text-sm text-blue-800">
                    <p>Total items being received: <span className="font-bold">{totalReceiving}</span></p>
                    <p>This will update your inventory stock levels immediately.</p>
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                <Button 
                    type="button" 
                    variant="secondary" 
                    onClick={onCancel}
                    disabled={isSubmitting}
                >
                    Cancel
                </Button>
                <Button 
                    type="submit" 
                    variant="primary"
                    isLoading={isSubmitting}
                    disabled={totalReceiving === 0}
                >
                    Confirm Receipt
                </Button>
            </div>
        </form>
    );
};

export default ReceiveGoodsForm;
