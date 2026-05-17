import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Bell,
    Package,
    ShoppingCart,
    X,
    RefreshCw,
    TrendingDown,
    User,
    ArrowRight,
    AlertCircle,
    Loader2
} from 'lucide-react';
import { useReorderAlerts, useCreatePOFromAlert, useDismissAlert } from '../../hooks';
import { procurementService } from '../../api';
import AlertSeverityBadge from '../../components/ui/AlertSeverityBadge';
import Button from '../../components/ui/Button';

const ReorderAlerts = () => {
    const navigate = useNavigate();
    const [selectedSupplier, setSelectedSupplier] = useState({});
    const [isChecking, setIsChecking] = useState(false);

    // Queries
    const { data: alerts, isLoading, refetch } = useReorderAlerts();
    const createPO = useCreatePOFromAlert();
    const dismissAlert = useDismissAlert();

    const activeAlerts = alerts || [];

    const handleCheckAlerts = async () => {
        setIsChecking(true);
        try {
            await procurementService.checkAlerts();
            refetch();
        } finally {
            setIsChecking(false);
        }
    };

    const handleCreatePO = (alert) => {
        const supplierId = selectedSupplier[alert.id] || alert.suggestedSupplierId;
        createPO.mutate({ alertId: alert.id, supplierId });
    };

    const handleDismiss = (alertId) => {
        if (confirm('Dismiss this alert?')) {
            dismissAlert.mutate(alertId);
        }
    };

    const handleSupplierChange = (alertId, supplierId) => {
        setSelectedSupplier(prev => ({
            ...prev,
            [alertId]: supplierId
        }));
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Bell className="w-6 h-6 text-amber-500" />
                        Reorder Alerts
                        {activeAlerts.length > 0 && (
                            <span className="ml-2 px-2.5 py-0.5 bg-amber-100 text-amber-700 text-sm font-medium rounded-full">
                                {activeAlerts.length} active
                            </span>
                        )}
                    </h1>
                    <p className="text-gray-500">
                        Products that have reached their reorder point based on current stock levels
                    </p>
                </div>
                <Button
                    variant="secondary"
                    onClick={handleCheckAlerts}
                    isLoading={isChecking}
                    className="flex items-center gap-2"
                >
                    <RefreshCw className="w-4 h-4" />
                    Check for Alerts
                </Button>
            </div>

            {/* Alerts Grid */}
            {activeAlerts.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Package className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        All Stock Levels Healthy
                    </h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                        No products have reached their reorder point. Your inventory is well-stocked.
                    </p>
                    <Button
                        variant="secondary"
                        onClick={handleCheckAlerts}
                        className="mt-6"
                    >
                        Run Manual Check
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {activeAlerts.map((alert) => (
                        <div
                            key={alert.id}
                            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                        >
                            {/* Card Header */}
                            <div className="p-4 border-b border-gray-100 bg-gray-50">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        {alert.productImage ? (
                                            <img
                                                src={alert.productImage}
                                                alt={alert.productName}
                                                className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                                            />
                                        ) : (
                                            <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center border border-gray-200">
                                                <Package className="w-6 h-6 text-gray-400" />
                                            </div>
                                        )}
                                        <div>
                                            <h3 className="font-semibold text-gray-900 line-clamp-1">
                                                {alert.productName}
                                            </h3>
                                            <p className="text-sm text-gray-500">{alert.productSku}</p>
                                        </div>
                                    </div>
                                    <AlertSeverityBadge
                                        currentStock={alert.currentStock}
                                        reorderPoint={alert.reorderPoint}
                                        size="sm"
                                    />
                                </div>
                            </div>

                            {/* Stock Info */}
                            <div className="p-4">
                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div className="bg-red-50 rounded-lg p-3">
                                        <p className="text-xs text-red-600 uppercase font-medium">Current Stock</p>
                                        <p className="text-2xl font-bold text-red-700">{alert.currentStock}</p>
                                    </div>
                                    <div className="bg-amber-50 rounded-lg p-3">
                                        <p className="text-xs text-amber-600 uppercase font-medium">Reorder Point</p>
                                        <p className="text-2xl font-bold text-amber-700">{alert.reorderPoint}</p>
                                    </div>
                                </div>

                                <div className="space-y-2 text-sm mb-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-500 flex items-center gap-1">
                                            <TrendingDown className="w-4 h-4" />
                                            Daily Usage
                                        </span>
                                        <span className="font-medium text-gray-900">
                                            {alert.dailyUsageRate?.toFixed(1) || '0.0'} units/day
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-500 flex items-center gap-1">
                                            <ShoppingCart className="w-4 h-4" />
                                            Suggested Qty
                                        </span>
                                        <span className="font-medium text-blue-600">
                                            {alert.suggestedQuantity} units
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-500 flex items-center gap-1">
                                            <User className="w-4 h-4" />
                                            Supplier
                                        </span>
                                        <span className="font-medium text-gray-900">
                                            {alert.suggestedSupplierName}
                                        </span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="space-y-3">
                                    {/* Supplier Selector */}
                                    {alert.alternativeSuppliers?.length > 0 && (
                                        <select
                                            value={selectedSupplier[alert.id] || alert.suggestedSupplierId}
                                            onChange={(e) => handleSupplierChange(alert.id, e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            {alert.alternativeSuppliers.map(supplier => (
                                                <option key={supplier.id} value={supplier.id}>
                                                    {supplier.name} {supplier.isPrimary ? '(Primary)' : ''} - ${supplier.unitCost}/unit
                                                </option>
                                            ))}
                                        </select>
                                    )}

                                    <div className="flex gap-2">
                                        <Button
                                            variant="primary"
                                            className="flex-1 flex items-center justify-center gap-2"
                                            onClick={() => handleCreatePO(alert)}
                                            isLoading={createPO.isPending}
                                        >
                                            <ShoppingCart className="w-4 h-4" />
                                            Create PO
                                        </Button>
                                        <Button
                                            variant="secondary"
                                            onClick={() => handleDismiss(alert.id)}
                                            className="px-3"
                                        >
                                            <X className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ReorderAlerts;
