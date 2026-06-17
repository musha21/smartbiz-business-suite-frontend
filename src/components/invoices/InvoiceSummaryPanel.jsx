import React from 'react';
import { ShoppingCart, Calculator, ArrowRight, User } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useCurrency } from '../../context/CurrencyContext';
import { useQuery } from '@tanstack/react-query';
import { customerService } from '../../api';

const InvoiceSummaryPanel = ({ onSubmit, isPending }) => {
    const { items, customerId, setCustomerId, getCalculations } = useCartStore();
    const { subtotal, totalDiscount, grandTotal } = getCalculations();
    const { formatCurrency } = useCurrency();

    const { data: customers } = useQuery({
        queryKey: ['customers'],
        queryFn: () => customerService.getCustomers()
    });

    const selectedCustomer = customers?.find(c => c.id === customerId);

    return (
        <div className="flex flex-col h-full bg-white dark:bg-[#15161c] rounded-[40px] border border-slate-100 dark:border-white/5 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden">
            <div className="p-8 border-b border-slate-50 dark:border-white/5">
                <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 border border-indigo-500/10">
                        <ShoppingCart size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white leading-none">
                            Invoice Summary
                        </h2>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                            {items.length} Items in cart
                        </p>
                    </div>
                </div>

                {/* Customer Selection */}
                <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">
                        Select Customer
                    </label>
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                            <User size={18} />
                        </div>
                        <select
                            value={customerId || ''}
                            onChange={(e) => setCustomerId(Number(e.target.value))}
                            className="w-full h-14 pl-12 pr-6 bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-2xl text-sm font-bold text-slate-900 dark:text-white outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-indigo-500/20 transition-all"
                        >
                            <option value="">Guest Customer</option>
                            {customers?.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center opacity-30">
                        <ShoppingCart size={48} className="mb-4" />
                        <p className="text-sm font-bold uppercase tracking-widest">Your cart is empty</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {items.map(item => {
                            const lineSubtotal = item.unitPrice * item.quantity;
                            const savings = (lineSubtotal * (item.discountPercentage / 100)) + Number(item.discountAmount || 0);
                            return (
                                <div key={item.productId} className="flex justify-between items-start group">
                                    <div className="flex-1 min-w-0 mr-4">
                                        <span className="font-bold text-sm text-slate-900 dark:text-white block truncate group-hover:text-indigo-500 transition-colors">
                                            {item.name}
                                        </span>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                                            {item.quantity} x {formatCurrency(item.unitPrice)}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <span className="font-black text-sm text-slate-900 dark:text-white italic">
                                            {formatCurrency(lineSubtotal - savings)}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="p-8 bg-slate-50 dark:bg-white/[0.02] border-t border-slate-100 dark:border-white/5 space-y-6">
                <div className="space-y-3">
                    <div className="flex justify-between items-center text-sm">
                        <span className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">Subtotal</span>
                        <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(subtotal)}</span>
                    </div>
                    {totalDiscount > 0 && (
                        <div className="flex justify-between items-center text-sm animate-in fade-in slide-in-from-right-2">
                            <span className="font-bold text-emerald-500 uppercase tracking-widest text-[10px]">Total Savings</span>
                            <span className="font-bold text-emerald-500">- {formatCurrency(totalDiscount)}</span>
                        </div>
                    )}
                    <div className="h-px bg-slate-200 dark:bg-white/5 my-4" />
                    <div className="flex justify-between items-end">
                        <div>
                            <span className="font-black text-slate-400 uppercase tracking-[0.2em] text-[10px] block mb-1">Grand Total</span>
                            <span className="text-4xl font-black text-indigo-600 dark:text-indigo-400 italic tracking-tighter">
                                {formatCurrency(grandTotal)}
                            </span>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 flex items-center justify-center text-indigo-600">
                            <Calculator size={24} />
                        </div>
                    </div>
                </div>

                <button
                    onClick={onSubmit}
                    disabled={items.length === 0 || isPending}
                    className="w-full h-16 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 dark:disabled:bg-white/5 disabled:cursor-not-allowed text-white font-black uppercase tracking-[0.2em] text-xs rounded-2xl shadow-lg shadow-indigo-600/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                    {isPending ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        <>
                            <span>Complete Transaction</span>
                            <ArrowRight size={18} />
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default InvoiceSummaryPanel;
