import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import {
    Plus,
    ArrowLeft,
    Zap,
    UserPlus,
    LayoutGrid,
    List,
    Sparkles
} from 'lucide-react';

import { invoiceService } from '../../api';
import { useCartStore } from '../../store/useCartStore';
import { useTheme } from '../../context/ThemeContext';
import { useCurrentSession } from '../../hooks/useCashRegister';
import { useAuth } from '../../context/AuthContext';
import { getToken } from '../../api/tokenProvider';

function parseJwt(token) {
  try { return JSON.parse(atob(token.split('.')[1])); } catch { return {}; }
}

// Components
import ProductSelectionPanel from '../../components/invoices/ProductSelectionPanel';
import InvoiceSummaryPanel from '../../components/invoices/InvoiceSummaryPanel';
import CartItemCard from '../../components/invoices/CartItemCard';

const InvoiceCreatePage = () => {
    const navigate = useNavigate();
    const { isDarkMode } = useTheme();
    const { profile, user } = useAuth();
    const queryClient = useQueryClient();

    const jwtPayload = parseJwt(getToken() || '');
    const businessId = profile?.id || user?.businessId || jwtPayload?.businessId;
    const { data: currentSessionData } = useCurrentSession(businessId);
    const currentSession = currentSessionData?.data;

    // Store state
    const { items, customerId, clearCart, getCalculations } = useCartStore();
    const { grandTotal } = getCalculations();

    const createMutation = useMutation({
        mutationFn: (data) => invoiceService.createInvoice(data),
        onSuccess: (data) => {
            toast.success(`Invoice #${data.invoiceNumber || data.id} created successfully`);
            clearCart();
            navigate(`/invoices/${data.id}`);
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || 'Failed to create invoice');
        }
    });

    const handleCheckout = () => {
        if (items.length === 0) {
            toast.warning('Please add at least one item to the invoice');
            return;
        }

        if (!currentSession) {
            toast.error("No active register session. Please open a register first.");
            return;
        }

        const payload = {
            customerId: customerId,
            cashRegisterSessionId: currentSession?.id,
            items: items.map(item => ({
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                discountPercentage: item.discountPercentage || 0,
                discountAmount: item.discountAmount || 0
            })),
            totalAmount: grandTotal
        };

        createMutation.mutate(payload);
    };

    return (
        <div className="min-h-screen pb-20 animate-in fade-in duration-700">
            {/* Top Navigation Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div className="space-y-1">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                            <Sparkles size={16} />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 dark:text-indigo-400">SmartBiz POS v2</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-slate-900 dark:text-white italic uppercase">
                        Create Invoice
                    </h1>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/invoices')}
                        className="flex items-center gap-2 px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-white dark:bg-white/5 border border-slate-100 dark:border-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/10 transition-all active:scale-95"
                    >
                        <ArrowLeft size={16} />
                        <span>Back to List</span>
                    </button>
                    <button
                        onClick={() => navigate('/pos')}
                        className="flex items-center gap-2 px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-indigo-600 text-white shadow-xl shadow-indigo-600/20 hover:bg-indigo-500 transition-all active:scale-95 group"
                    >
                        <Zap size={16} className="group-hover:animate-pulse" />
                        <span>Switch to Terminal</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Side: Product Selection & Cart Items */}
                <div className="lg:col-span-8 space-y-8">
                    {/* Step 1: Product Selection */}
                    <div className="bg-slate-50/50 dark:bg-white/[0.02] rounded-[40px] p-8 border border-slate-100 dark:border-white/5">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 border border-indigo-500/10">
                                    <LayoutGrid size={20} />
                                </div>
                                <h2 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white">
                                    1. Select Products
                                </h2>
                            </div>
                        </div>
                        <ProductSelectionPanel />
                    </div>

                    {/* Step 2: Cart Items with Discounts */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between px-4">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/10">
                                    <List size={20} />
                                </div>
                                <h2 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white">
                                    2. Review & Discount
                                </h2>
                            </div>
                            {items.length > 0 && (
                                <button
                                    onClick={clearCart}
                                    className="text-[10px] font-black uppercase tracking-widest text-rose-500 hover:text-rose-600 transition-colors"
                                >
                                    Clear All Items
                                </button>
                            )}
                        </div>

                        {items.length === 0 ? (
                            <div className="bg-white dark:bg-[#15161c] rounded-[40px] border-2 border-dashed border-slate-100 dark:border-white/5 p-20 flex flex-col items-center justify-center text-center">
                                <div className="w-20 h-20 bg-slate-50 dark:bg-white/5 rounded-full flex items-center justify-center text-slate-200 mb-6">
                                    <Plus size={40} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No items added yet</h3>
                                <p className="text-slate-500 max-w-xs mx-auto">
                                    Select products from the panel above to start building your invoice.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {items.map(item => (
                                    <CartItemCard key={item.productId} item={item} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Side: Summary Panel */}
                <div className="lg:col-span-4 sticky top-8">
                    <InvoiceSummaryPanel
                        onSubmit={handleCheckout}
                        isPending={createMutation.isPending}
                    />

                    {/* Quick Tips / Help */}
                    <div className="mt-8 p-6 bg-amber-50 dark:bg-amber-500/5 rounded-3xl border border-amber-100 dark:border-amber-500/10">
                        <div className="flex items-start gap-4">
                            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600 shrink-0">
                                <Sparkles size={16} />
                            </div>
                            <div>
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-500 mb-1">Smart Tip</h4>
                                <p className="text-xs text-amber-800/70 dark:text-amber-500/60 font-medium leading-relaxed">
                                    You can apply both percentage and flat discounts. The system will auto-calculate the best price for your customer.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InvoiceCreatePage;
