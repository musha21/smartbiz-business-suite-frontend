import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Package, ArrowRight, ShoppingCart } from 'lucide-react';
import { useReorderAlerts, useCreatePOFromAlert, useDismissAlert } from '../../hooks';
import AlertSeverityBadge from '../ui/AlertSeverityBadge';
import Button from '../ui/Button';

/**
 * Reorder Alert Widget - Dashboard component showing critical stock alerts
 */
const ReorderAlertWidget = () => {
    const navigate = useNavigate();
    const { data: alerts, isLoading } = useReorderAlerts();
    const createPO = useCreatePOFromAlert();
    const dismissAlert = useDismissAlert();

    const activeAlerts = alerts || [];
    const topAlerts = activeAlerts.slice(0, 3);

    const handleCreatePO = (alert) => {
        createPO.mutate({ 
            alertId: alert.id, 
            supplierId: alert.suggestedSupplierId 
        });
    };

    if (isLoading) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
                <div className="space-y-3">
                    <div className="h-16 bg-gray-100 rounded"></div>
                    <div className="h-16 bg-gray-100 rounded"></div>
                </div>
            </div>
        );
    }

    if (activeAlerts.length === 0) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <Bell className="w-5 h-5 text-green-500" />
                        Reorder Alerts
                    </h3>
                </div>
                <div className="text-center py-8">
                    <Package className="w-12 h-12 text-green-200 mx-auto mb-3" />
                    <p className="text-gray-500">All stock levels are healthy</p>
                    <p className="text-sm text-gray-400 mt-1">No reorder alerts at this time</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Bell className="w-5 h-5 text-amber-500" />
                    Reorder Alerts
                    <span className="ml-2 px-2 py-0.5 bg-amber-100 text-amber-700 text-sm font-medium rounded-full">
                        {activeAlerts.length}
                    </span>
                </h3>
                <button 
                    onClick={() => navigate('/reorder-alerts')}
                    className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                    View All <ArrowRight className="w-4 h-4" />
                </button>
            </div>

            <div className="space-y-3">
                {topAlerts.map((alert) => (
                    <div 
                        key={alert.id} 
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className="flex-shrink-0">
                                {alert.productImage ? (
                                    <img 
                                        src={alert.productImage} 
                                        alt={alert.productName}
                                        className="w-12 h-12 rounded-lg object-cover"
                                    />
                                ) : (
                                    <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center">
                                        <Package className="w-6 h-6 text-gray-400" />
                                    </div>
                                )}
                            </div>
                            
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-medium text-gray-900 truncate">
                                        {alert.productName}
                                    </h4>
                                    <AlertSeverityBadge 
                                        currentStock={alert.currentStock} 
                                        reorderPoint={alert.reorderPoint}
                                        size="sm"
                                    />
                                </div>
                                <p className="text-sm text-gray-500">
                                    Stock: <span className="font-medium text-gray-700">{alert.currentStock}</span>
                                    {' / '}
                                    Reorder Point: <span className="font-medium text-gray-700">{alert.reorderPoint}</span>
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                            <Button
                                variant="primary"
                                size="sm"
                                onClick={() => handleCreatePO(alert)}
                                disabled={createPO.isPending}
                                className="flex items-center gap-1"
                            >
                                <ShoppingCart className="w-4 h-4" />
                                Order
                            </Button>
                        </div>
                    </div>
                ))}
            </div>

            {activeAlerts.length > 3 && (
                <div className="mt-4 text-center">
                    <button 
                        onClick={() => navigate('/reorder-alerts')}
                        className="text-sm text-gray-500 hover:text-gray-700"
                    >
                        + {activeAlerts.length - 3} more alerts
                    </button>
                </div>
            )}
        </div>
    );
};

export default ReorderAlertWidget;
