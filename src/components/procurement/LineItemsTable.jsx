import React, { useState } from 'react';
import { useCurrency } from '../../context/CurrencyContext';
import { Plus, Trash2, Search, ChevronDown, Package, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '../../api';
import { toast } from 'react-toastify';
import { z } from 'zod';

/**
 * Line Items Table - Editable table for purchase order line items
 * @param {Array} items - Current line items
 * @param {Function} onChange - Callback when items change
 * @param {boolean} readOnly - If true, disables editing
 * @param {boolean} isDarkMode - Theme flag
 */
const LineItemsTable = ({ items = [], onChange, readOnly = false, isDarkMode = false }) => {
    const { currencySymbol } = useCurrency();
    const queryClient = useQueryClient();
    const [searchTerms, setSearchTerms] = useState({});
    const [activeRowIndex, setActiveRowIndex] = useState(null);

    // Quick-add product state
    const [showQuickAddProduct, setShowQuickAddProduct] = useState(false);
    const [quickProductRowIndex, setQuickProductRowIndex] = useState(null);
    const [quickProductForm, setQuickProductForm] = useState({ name: '', sku: '', price: '', unitCost: '' });
    const [quickProductErrors, setQuickProductErrors] = useState({});

    // Validation schema for quick-add product
    const quickProductSchema = z.object({
        name: z.string().min(2, 'Product name must be at least 2 characters'),
        sku: z.string().optional(),
        price: z.preprocess((val) => Number(val), z.number().positive('Selling price must be positive')),
        unitCost: z.preprocess((val) => val ? Number(val) : undefined, z.number().optional()),
    });

    // Fetch products for dropdown
    const { data: productsData } = useQuery({
        queryKey: ['products', { page: 0, size: 100 }],
        queryFn: () => productService.getProducts({ page: 0, size: 100 }),
        enabled: !readOnly,
    });

    const products = productsData?.content || productsData || [];

    // Quick-add product mutation
    const quickAddProductMutation = useMutation({
        mutationFn: (data) => productService.createProduct(data, { skipToast: true }),
        onSuccess: (newProduct) => {
            toast.success(`Product "${newProduct.name}" created successfully`);
            queryClient.invalidateQueries({ queryKey: ['products'] });
            // Auto-select the newly created product in the line item
            if (quickProductRowIndex !== null) {
                updateItem(quickProductRowIndex, 'productId', newProduct.id);
            }
            closeQuickAddProduct();
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || 'Failed to create product');
        },
    });

    const openQuickAddProduct = (rowIndex) => {
        setQuickProductRowIndex(rowIndex);
        // Pre-fill name from current search term
        const searchTerm = searchTerms[rowIndex] || '';
        setQuickProductForm({ name: searchTerm, sku: '', price: '', unitCost: '' });
        setQuickProductErrors({});
        setShowQuickAddProduct(true);
    };

    const closeQuickAddProduct = () => {
        setShowQuickAddProduct(false);
        setQuickProductRowIndex(null);
        setQuickProductForm({ name: '', sku: '', price: '', unitCost: '' });
        setQuickProductErrors({});
    };

    const handleQuickAddProductSubmit = () => {
        const result = quickProductSchema.safeParse(quickProductForm);
        if (!result.success) {
            const errs = {};
            result.error.errors.forEach(e => { errs[e.path[0]] = e.message; });
            setQuickProductErrors(errs);
            return;
        }
        setQuickProductErrors({});
        const payload = {
            name: quickProductForm.name,
            price: parseFloat(quickProductForm.price),
        };
        if (quickProductForm.sku) payload.sku = quickProductForm.sku;
        if (quickProductForm.unitCost) payload.unitCost = parseFloat(quickProductForm.unitCost);
        quickAddProductMutation.mutate(payload);
    };

    // Calculate totals
    const total = items.reduce((sum, item) => {
        const quantity = parseInt(item.quantity) || 0;
        const unitCost = parseFloat(item.unitCost) || 0;
        return sum + (quantity * unitCost);
    }, 0);

    const addItem = () => {
        onChange([...items, {
            id: Date.now(),
            productId: '',
            productName: '',
            quantity: 1,
            unitCost: 0,
        }]);
    };

    const removeItem = (index) => {
        onChange(items.filter((_, i) => i !== index));
    };

    const updateItem = (index, field, value) => {
        const newItems = [...items];
        newItems[index] = { ...newItems[index], [field]: value };
        if (field === 'productId') {
            const product = products.find(p => p.id === parseInt(value));
            if (product) {
                newItems[index].productName = product.name;
                newItems[index].unitCost = product.unitCost || product.cost || 0;
            }
        }
        onChange(newItems);
    };

    const getFilteredProducts = (index) => {
        const term = (searchTerms[index] || '').toLowerCase();
        if (!term) return products;
        return products.filter(p =>
            p.name?.toLowerCase().includes(term) ||
            p.sku?.toLowerCase().includes(term)
        );
    };

    const inputCls = `w-full px-3 py-2 rounded-lg text-sm outline-none transition-all border ${
        isDarkMode
            ? 'bg-white/5 border-white/10 text-white placeholder-slate-500 focus:bg-white/[0.08] focus:border-indigo-500/50'
            : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-300'
    }`;

    const thCls = `px-4 py-3 text-[9px] font-black uppercase tracking-widest text-left ${
        isDarkMode ? 'text-slate-500' : 'text-slate-400'
    }`;

    return (
        <div className="space-y-3">
            {/* Table */}
            <div className={`rounded-2xl border overflow-visible ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}>
                <table className="w-full text-sm">
                    <thead className={`rounded-t-2xl ${isDarkMode ? 'bg-white/[0.03]' : 'bg-slate-50'}`}>
                        <tr>
                            <th className={`${thCls} w-1/2`}>Product</th>
                            <th className={`${thCls} text-center w-24`}>Qty</th>
                            <th className={`${thCls} text-right w-32`}>Unit Cost</th>
                            <th className={`${thCls} text-right w-32`}>Line Total</th>
                            {!readOnly && <th className="w-12"></th>}
                        </tr>
                    </thead>
                    <tbody className={`divide-y overflow-visible ${isDarkMode ? 'divide-white/5' : 'divide-slate-100'}`}>
                        {items.map((item, index) => {
                            const filteredProducts = getFilteredProducts(index);
                            return (
                                <tr key={item.id || index} className={`transition-colors ${isDarkMode ? 'hover:bg-white/[0.02]' : 'hover:bg-slate-50/50'}`}>
                                    {/* Product */}
                                    <td className="px-4 py-3">
                                        {readOnly ? (
                                            <div className="flex items-center gap-2">
                                                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}>
                                                    <Package size={12} className="text-indigo-500" />
                                                </div>
                                                <span className={`font-semibold text-sm ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                    {item.productName || 'Unknown Product'}
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="relative">
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveRowIndex(activeRowIndex === index ? null : index)}
                                                    className={`w-full text-left px-3 py-2 rounded-lg border flex items-center justify-between transition-all ${
                                                        isDarkMode
                                                            ? 'bg-white/5 border-white/10 text-white hover:bg-white/[0.08]'
                                                            : 'bg-slate-50 border-slate-200 text-slate-900 hover:bg-white'
                                                    } ${item.productName ? '' : (isDarkMode ? 'text-slate-500' : 'text-slate-400')}`}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        {item.productName && (
                                                            <div className={`w-6 h-6 rounded-md flex items-center justify-center ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}>
                                                                <Package size={11} className="text-indigo-500" />
                                                            </div>
                                                        )}
                                                        <span className="text-sm font-medium">{item.productName || 'Select product...'}</span>
                                                    </div>
                                                    <ChevronDown size={14} className={isDarkMode ? 'text-slate-500' : 'text-slate-400'} />
                                                </button>

                                                {activeRowIndex === index && (
                                                    <div className={`absolute z-[60] top-full left-0 right-0 mt-1 rounded-2xl border shadow-2xl overflow-hidden ${
                                                        isDarkMode ? 'bg-[#0c0d10] border-white/10' : 'bg-white border-slate-200'
                                                    }`} style={{ minWidth: '280px' }}>
                                                        {/* Search */}
                                                        <div className={`p-2.5 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                                                            <div className="relative">
                                                                <Search size={13} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
                                                                <input
                                                                    type="text"
                                                                    placeholder="Search products..."
                                                                    value={searchTerms[index] || ''}
                                                                    onChange={(e) => setSearchTerms(prev => ({ ...prev, [index]: e.target.value }))}
                                                                    onClick={(e) => e.stopPropagation()}
                                                                    autoFocus
                                                                    className={`w-full pl-8 pr-3 py-2 rounded-lg text-xs outline-none border ${
                                                                        isDarkMode ? 'bg-white/5 border-white/10 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                                                                    }`}
                                                                />
                                                            </div>
                                                        </div>
                                                        {/* List */}
                                                        <div className="max-h-52 overflow-y-auto">
                                                            {showQuickAddProduct && quickProductRowIndex === index ? (
                                                                /* ── Quick-Add Product Mini-Form ── */
                                                                <div className="p-4 space-y-3">
                                                                    {/* Mini-form header */}
                                                                    <div className="flex items-center justify-between mb-1">
                                                                        <div className="flex items-center gap-2">
                                                                            <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}>
                                                                                <Plus size={12} className="text-indigo-500" />
                                                                            </div>
                                                                            <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                                                New Product
                                                                            </span>
                                                                        </div>
                                                                        <button
                                                                            type="button"
                                                                            onClick={closeQuickAddProduct}
                                                                            className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${isDarkMode ? 'text-slate-500 hover:text-white hover:bg-white/10' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
                                                                        >
                                                                            <ArrowLeft size={12} />
                                                                        </button>
                                                                    </div>

                                                                    {/* Product Name */}
                                                                    <div>
                                                                        <input
                                                                            type="text"
                                                                            placeholder="Product name *"
                                                                            value={quickProductForm.name}
                                                                            onChange={e => setQuickProductForm(f => ({ ...f, name: e.target.value }))}
                                                                            autoFocus
                                                                            className={`w-full px-3 py-2 rounded-lg text-xs outline-none border ${isDarkMode ? 'bg-white/5 border-white/10 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'} ${quickProductErrors.name ? 'border-rose-500' : ''}`}
                                                                        />
                                                                        {quickProductErrors.name && <p className="mt-1 text-[10px] text-rose-500 font-bold">{quickProductErrors.name}</p>}
                                                                    </div>

                                                                    {/* SKU */}
                                                                    <div>
                                                                        <input
                                                                            type="text"
                                                                            placeholder="SKU (optional)"
                                                                            value={quickProductForm.sku}
                                                                            onChange={e => setQuickProductForm(f => ({ ...f, sku: e.target.value }))}
                                                                            className={`w-full px-3 py-2 rounded-lg text-xs outline-none border ${isDarkMode ? 'bg-white/5 border-white/10 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                                                                        />
                                                                    </div>

                                                                    {/* Selling Price */}
                                                                    <div>
                                                                        <input
                                                                            type="number"
                                                                            step="0.01"
                                                                            placeholder="Selling price *"
                                                                            value={quickProductForm.price}
                                                                            onChange={e => setQuickProductForm(f => ({ ...f, price: e.target.value }))}
                                                                            className={`w-full px-3 py-2 rounded-lg text-xs outline-none border ${isDarkMode ? 'bg-white/5 border-white/10 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'} ${quickProductErrors.price ? 'border-rose-500' : ''}`}
                                                                        />
                                                                        {quickProductErrors.price && <p className="mt-1 text-[10px] text-rose-500 font-bold">{quickProductErrors.price}</p>}
                                                                    </div>

                                                                    {/* Unit Cost (optional) */}
                                                                    <div>
                                                                        <input
                                                                            type="number"
                                                                            step="0.01"
                                                                            placeholder="Unit cost (optional)"
                                                                            value={quickProductForm.unitCost}
                                                                            onChange={e => setQuickProductForm(f => ({ ...f, unitCost: e.target.value }))}
                                                                            className={`w-full px-3 py-2 rounded-lg text-xs outline-none border ${isDarkMode ? 'bg-white/5 border-white/10 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                                                                        />
                                                                    </div>

                                                                    {/* Save button */}
                                                                    <button
                                                                        type="button"
                                                                        onClick={handleQuickAddProductSubmit}
                                                                        disabled={quickAddProductMutation.isPending}
                                                                        className="w-full h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all disabled:opacity-60 shadow-lg shadow-indigo-600/20"
                                                                    >
                                                                        {quickAddProductMutation.isPending
                                                                            ? <><Loader2 size={13} className="animate-spin" /> Creating...</>
                                                                            : <><CheckCircle2 size={13} /> Save & Select</>
                                                                        }
                                                                    </button>
                                                                </div>
                                                            ) : filteredProducts.length === 0 ? (
                                                                <div className={`px-4 py-5 text-center`}>
                                                                    <p className={`text-xs font-bold mb-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                                                        No products found for "{searchTerms[index]}"
                                                                    </p>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openQuickAddProduct(index)}
                                                                        className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}
                                                                    >
                                                                        <Plus size={12} className="inline mr-1" /> Create New Product
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                filteredProducts.map((product) => (
                                                                    <button
                                                                        key={product.id}
                                                                        type="button"
                                                                        onClick={() => {
                                                                            updateItem(index, 'productId', product.id);
                                                                            setActiveRowIndex(null);
                                                                            setSearchTerms(prev => ({ ...prev, [index]: '' }));
                                                                        }}
                                                                        className={`w-full px-4 py-2.5 text-left transition-colors flex items-center justify-between gap-3 border-b last:border-0 ${
                                                                            isDarkMode ? 'border-white/5 hover:bg-white/5' : 'border-slate-50 hover:bg-slate-50'
                                                                        }`}
                                                                    >
                                                                        <div className="flex items-center gap-2 min-w-0">
                                                                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}>
                                                                                <Package size={12} className="text-indigo-500" />
                                                                            </div>
                                                                            <div className="min-w-0">
                                                                                <p className={`text-xs font-bold truncate ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{product.name}</p>
                                                                                <p className={`text-[10px] ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>SKU: {product.sku}</p>
                                                                            </div>
                                                                        </div>
                                                                        <span className={`text-xs font-bold flex-shrink-0 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                                                                            {currencySymbol} {product.unitCost || product.cost || 0}
                                                                        </span>
                                                                    </button>
                                                                ))
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </td>

                                    {/* Qty */}
                                    <td className="px-4 py-3">
                                        {readOnly ? (
                                            <span className={`text-center block font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{item.quantity}</span>
                                        ) : (
                                            <input
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 0)}
                                                className={`${inputCls} text-center`}
                                            />
                                        )}
                                    </td>

                                    {/* Unit Cost */}
                                    <td className="px-4 py-3">
                                        {readOnly ? (
                                            <span className={`text-right block font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                {currencySymbol} {parseFloat(item.unitCost).toFixed(2)}
                                            </span>
                                        ) : (
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={item.unitCost}
                                                onChange={(e) => updateItem(index, 'unitCost', parseFloat(e.target.value) || 0)}
                                                className={`${inputCls} text-right`}
                                            />
                                        )}
                                    </td>

                                    {/* Line Total */}
                                    <td className="px-4 py-3 text-right">
                                        <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                            {currencySymbol} {((item.quantity || 0) * (item.unitCost || 0)).toFixed(2)}
                                        </span>
                                    </td>

                                    {/* Remove */}
                                    {!readOnly && (
                                        <td className="px-3 py-3">
                                            <button
                                                type="button"
                                                onClick={() => removeItem(index)}
                                                disabled={items.length === 1}
                                                className={`p-1.5 rounded-lg transition-colors disabled:opacity-30 ${
                                                    isDarkMode ? 'text-rose-400 hover:bg-rose-500/10' : 'text-rose-500 hover:bg-rose-50'
                                                }`}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            );
                        })}
                    </tbody>
                    {/* Footer Total */}
                    <tfoot className={`border-t ${isDarkMode ? 'border-white/10 bg-white/[0.02]' : 'border-slate-200 bg-slate-50'}`}>
                        <tr>
                            <td colSpan={readOnly ? 3 : 3} className={`px-4 py-3 text-right text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                Grand Total
                            </td>
                            <td className={`px-4 py-3 text-right font-black text-base ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                {currencySymbol} {total.toFixed(2)}
                            </td>
                            {!readOnly && <td></td>}
                        </tr>
                    </tfoot>
                </table>
            </div>

            {/* Add Item Button */}
            {!readOnly && (
                <button
                    type="button"
                    onClick={addItem}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed text-xs font-black uppercase tracking-widest transition-all ${
                        isDarkMode
                            ? 'border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/10 hover:border-indigo-500/40'
                            : 'border-indigo-200 text-indigo-500 hover:bg-indigo-50 hover:border-indigo-300'
                    }`}
                >
                    <Plus size={15} />
                    Add Line Item
                </button>
            )}
        </div>
    );
};

export default LineItemsTable;
