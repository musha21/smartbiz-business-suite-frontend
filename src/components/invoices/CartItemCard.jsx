import React from 'react';
import { Minus, Plus, Trash2, Info } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useCurrency } from '../../context/CurrencyContext';

const CartItemCard = ({ item }) => {
    const { formatCurrency, currencySymbol } = useCurrency();
    const { updateQuantity, removeItem, updateDiscount } = useCartStore();

    const lineSubtotal = item.unitPrice * item.quantity;
    const percentageSavings = (lineSubtotal * (item.discountPercentage / 100));
    const flatSavings = Number(item.discountAmount) || 0;
    const totalSavings = percentageSavings + flatSavings;
    const finalPrice = Math.max(0, lineSubtotal - totalSavings);

    const hasDiscount = totalSavings > 0;

    return (
        <div className="bg-white dark:bg-[#15161c] rounded-[24px] p-5 shadow-sm border border-slate-100 dark:border-white/5 transition-all hover:shadow-md group">
            <div className="flex justify-between items-start mb-4">
                <div className="space-y-1">
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">
                        {item.name}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium">
                        Unit Price: {formatCurrency(item.unitPrice)}
                    </p>
                </div>
                <button
                    onClick={() => removeItem(item.productId)}
                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-full transition-colors"
                >
                    <Trash2 size={18} />
                </button>
            </div>

            <div className="flex items-center justify-between gap-4 mb-6">
                <div className="flex items-center bg-slate-50 dark:bg-white/5 rounded-2xl p-1 border border-slate-100 dark:border-white/5">
                    <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="w-10 h-10 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                        <Minus size={16} />
                    </button>
                    <span className="w-10 text-center font-bold text-slate-900 dark:text-white">
                        {item.quantity}
                    </span>
                    <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="w-10 h-10 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                        <Plus size={16} />
                    </button>
                </div>

                <div className="text-right">
                    {hasDiscount && (
                        <p className="text-sm text-slate-400 line-through decoration-slate-300 dark:decoration-slate-700">
                            {formatCurrency(lineSubtotal)}
                        </p>
                    )}
                    <p className={`text-xl font-black italic tracking-tight ${hasDiscount ? 'text-emerald-500' : 'text-indigo-600 dark:text-indigo-400'}`}>
                        {formatCurrency(finalPrice)}
                    </p>
                </div>
            </div>

            {/* Discount Section */}
            <div className="pt-4 border-t border-slate-50 dark:border-white/5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">
                            Discount (%)
                        </label>
                        <input
                            type="number"
                            placeholder="e.g. 10%"
                            value={item.discountPercentage || ''}
                            onChange={(e) => updateDiscount(item.productId, { percentage: Number(e.target.value) })}
                            className="w-full bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                        />
                        <span className="text-[9px] text-slate-400 font-medium ml-1">Percentage discount</span>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">
                            Discount ({currencySymbol})
                        </label>
                        <input
                            type="number"
                            placeholder="e.g. 50"
                            value={item.discountAmount || ''}
                            onChange={(e) => updateDiscount(item.productId, { amount: Number(e.target.value) })}
                            className="w-full bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                        />
                        <span className="text-[9px] text-slate-400 font-medium ml-1">Flat discount</span>
                    </div>
                </div>

                {hasDiscount && (
                    <div className="bg-emerald-50 dark:bg-emerald-500/5 rounded-xl p-3 flex items-center justify-between border border-emerald-100 dark:border-emerald-500/10 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                                <Info size={12} />
                            </div>
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                You saved: {formatCurrency(totalSavings)}
                            </span>
                        </div>
                        {item.discountPercentage > 0 && item.discountAmount > 0 && (
                            <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500/60">
                                Both discounts applied
                            </span>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CartItemCard;
