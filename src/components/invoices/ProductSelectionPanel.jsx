import React, { useState } from 'react';
import { Search, Plus, Package } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { productService } from '../../api';
import { useCartStore } from '../../store/useCartStore';
import { useCurrency } from '../../context/CurrencyContext';

const ProductSelectionPanel = () => {
    const { formatCurrency } = useCurrency();
    const [search, setSearch] = useState('');
    const addItem = useCartStore((state) => state.addItem);

    const { data: products, isLoading } = useQuery({
        queryKey: ['products'],
        queryFn: () => productService.getProducts()
    });

    const filteredProducts = products?.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full space-y-6">
            <div className="relative group">
                <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                    <Search size={20} />
                </div>
                <input
                    type="text"
                    placeholder="Search products by name or SKU..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full h-16 pl-14 pr-6 bg-white dark:bg-[#15161c] border border-slate-100 dark:border-white/5 rounded-[24px] text-base font-medium shadow-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/30 transition-all dark:text-white"
                />
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="h-32 bg-slate-100 dark:bg-white/5 rounded-[24px] animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {filteredProducts?.map(product => (
                            <button
                                key={product.id}
                                onClick={() => addItem(product)}
                                className="group flex flex-col p-5 bg-white dark:bg-[#15161c] border border-slate-100 dark:border-white/5 rounded-[24px] text-left transition-all hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/5 active:scale-[0.98]"
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-indigo-500 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/10 transition-colors">
                                        <Package size={20} />
                                    </div>
                                    <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-white/5 flex items-center justify-center text-slate-300 group-hover:text-indigo-600 transition-colors">
                                        <Plus size={18} />
                                    </div>
                                </div>
                                <h4 className="font-bold text-slate-900 dark:text-white mb-1 truncate w-full group-hover:text-indigo-600 transition-colors">
                                    {product.name}
                                </h4>
                                <div className="flex justify-between items-end mt-auto">
                                    <span className="text-sm font-black text-indigo-500 italic">
                                        {formatCurrency(product.price)}
                                    </span>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                        {product.qtyAvailable || 0} In Stock
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                )}

                {!isLoading && filteredProducts?.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-20 h-20 bg-slate-50 dark:bg-white/5 rounded-full flex items-center justify-center text-slate-200 mb-4">
                            <Search size={40} />
                        </div>
                        <h3 className="font-bold text-slate-900 dark:text-white mb-1">No products found</h3>
                        <p className="text-sm text-slate-500">Try a different search term or add new products.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductSelectionPanel;
