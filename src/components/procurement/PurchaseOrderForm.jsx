import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, FileText, ChevronDown, Search, Truck, X, Loader2, Plus, UserPlus, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supplierService } from '../../api';
import { useTheme } from '../../context/ThemeContext';
import LineItemsTable from './LineItemsTable';
import Button from '../ui/Button';
import { toast } from 'react-toastify';

// Validation schema
const poFormSchema = z.object({
    supplierId: z.number().min(1, 'Supplier is required'),
    orderDate: z.string().min(1, 'Order date is required'),
    expectedDelivery: z.string().optional(),
    notes: z.string().optional(),
});

// Quick-add supplier validation
const quickSupplierSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    phone: z.string().min(9, 'Phone must be at least 9 characters'),
    email: z.string().email('Invalid email').or(z.string().length(0)).optional(),
    address: z.string().optional(),
});

/**
 * Purchase Order Form - For creating or editing purchase orders
 * @param {object} initialData - PO data for editing (optional)
 * @param {Function} onSubmit - Callback with form data
 * @param {boolean} isSubmitting - Loading state
 * @param {Function} onCancel - Cancel callback
 */
const PurchaseOrderForm = ({ 
    initialData = null, 
    onSubmit, 
    isSubmitting = false,
    onCancel 
}) => {
    const { isDarkMode } = useTheme();
    const queryClient = useQueryClient();
    const [lineItems, setLineItems] = useState([
        { id: Date.now(), productId: '', productName: '', quantity: 1, unitCost: 0 }
    ]);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [showSupplierDropdown, setShowSupplierDropdown] = useState(false);
    const [supplierSearch, setSupplierSearch] = useState('');

    // Quick-add supplier state
    const [showQuickAdd, setShowQuickAdd] = useState(false);
    const [quickForm, setQuickForm] = useState({ name: '', phone: '', email: '', address: '' });
    const [quickErrors, setQuickErrors] = useState({});

    // Fetch suppliers
    const { data: suppliersData } = useQuery({
        queryKey: ['suppliers'],
        queryFn: () => supplierService.getSuppliers(),
    });

    const suppliers = suppliersData?.content || suppliersData || [];

    // Quick-add mutation
    const quickAddMutation = useMutation({
        mutationFn: (data) => supplierService.createSupplier(data, { skipToast: true }),
        onSuccess: (newSupplier) => {
            queryClient.invalidateQueries({ queryKey: ['suppliers'] });
            // Auto-select the newly created supplier
            setValue('supplierId', newSupplier.id);
            setSelectedSupplier(newSupplier);
            setShowSupplierDropdown(false);
            setShowQuickAdd(false);
            setQuickForm({ name: '', phone: '', email: '', address: '' });
            setQuickErrors({});
            toast.success(`Supplier "${newSupplier.name}" added and selected`);
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || 'Failed to create supplier');
        },
    });

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors }
    } = useForm({
        resolver: zodResolver(poFormSchema),
        defaultValues: {
            supplierId: initialData?.supplierId || '',
            orderDate: initialData?.orderDate || new Date().toISOString().split('T')[0],
            expectedDelivery: initialData?.expectedDelivery || '',
            notes: initialData?.notes || '',
        }
    });

    // Watch supplier changes
    const supplierId = watch('supplierId');

    useEffect(() => {
        if (supplierId) {
            const supplier = suppliers.find(s => s.id === parseInt(supplierId));
            if (supplier) setSelectedSupplier(supplier);
        }
    }, [supplierId, suppliers]);

    // Pre-fill if editing
    useEffect(() => {
        if (initialData?.items) {
            setLineItems(initialData.items.map((item, idx) => ({
                id: item.id || Date.now() + idx,
                productId: item.productId,
                productName: item.productName,
                quantity: item.quantityOrdered || item.quantity,
                unitCost: item.unitCost,
            })));
        }
    }, [initialData]);

    const handleFormSubmit = (formData) => {
        // Validate line items
        const validItems = lineItems.filter(item => item.productId && item.quantity > 0);
        if (validItems.length === 0) {
            alert('Please add at least one line item with a product and quantity');
            return;
        }

        const submitData = {
            ...formData,
            supplierId: parseInt(formData.supplierId),
            orderDate: formData.orderDate,
            expectedDelivery: formData.expectedDelivery || null,
            items: validItems.map(item => ({
                productId: parseInt(item.productId),
                quantity: parseInt(item.quantity),
                unitCost: parseFloat(item.unitCost),
            }))
        };

        onSubmit(submitData);
    };

    const handleQuickAddSubmit = () => {
        const result = quickSupplierSchema.safeParse(quickForm);
        if (!result.success) {
            const errs = {};
            result.error.errors.forEach(e => { errs[e.path[0]] = e.message; });
            setQuickErrors(errs);
            return;
        }
        setQuickErrors({});
        const payload = { name: quickForm.name, phone: quickForm.phone };
        if (quickForm.email) payload.email = quickForm.email;
        if (quickForm.address) payload.address = quickForm.address;
        quickAddMutation.mutate(payload);
    };

    const openQuickAdd = () => {
        // Pre-fill name from current search term if any
        setQuickForm({ name: supplierSearch, phone: '', email: '', address: '' });
        setQuickErrors({});
        setShowQuickAdd(true);
    };

    const closeQuickAdd = () => {
        setShowQuickAdd(false);
        setQuickErrors({});
        setQuickForm({ name: '', phone: '', email: '', address: '' });
    };

    const today = new Date().toISOString().split('T')[0];
    const filteredSuppliers = suppliers.filter(s =>
        s.name?.toLowerCase().includes(supplierSearch.toLowerCase()) ||
        s.email?.toLowerCase().includes(supplierSearch.toLowerCase()) ||
        s.phone?.includes(supplierSearch)
    );

    const inputCls = `w-full px-4 py-3 rounded-xl text-sm font-medium outline-none transition-all border ${
        isDarkMode
            ? 'bg-white/5 border-white/10 text-white placeholder-slate-500 focus:bg-white/[0.08] focus:border-indigo-500/50'
            : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-300'
    }`;

    const labelCls = `block text-[9px] font-black uppercase tracking-widest mb-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`;

    const miniInputCls = `w-full px-3 py-2.5 rounded-xl text-xs font-medium outline-none transition-all border ${
        isDarkMode
            ? 'bg-white/5 border-white/10 text-white placeholder-slate-600 focus:border-indigo-500/50 focus:bg-white/[0.08]'
            : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-300 focus:bg-white'
    }`;

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            {/* Top Section: Supplier + Dates */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Supplier Selector */}
                <div className="md:col-span-2 relative">
                    <label className={labelCls}>Supplier <span className="text-rose-500">*</span></label>
                    <button
                        type="button"
                        onClick={() => {
                            if (!showSupplierDropdown) {
                                setShowSupplierDropdown(true);
                                setSupplierSearch('');
                                setShowQuickAdd(false);
                            } else {
                                setShowSupplierDropdown(false);
                                setShowQuickAdd(false);
                            }
                        }}
                        className={`w-full px-4 py-3 rounded-xl text-sm font-medium outline-none transition-all border text-left flex items-center justify-between ${
                            isDarkMode
                                ? 'bg-white/5 border-white/10 text-white focus:bg-white/[0.08]'
                                : 'bg-slate-50 border-slate-200 text-slate-900'
                        } ${errors.supplierId ? 'border-rose-500' : ''}`}
                    >
                        <div className="flex items-center gap-2">
                            <Truck size={15} className={selectedSupplier ? 'text-indigo-500' : (isDarkMode ? 'text-slate-600' : 'text-slate-400')} />
                            <span className={selectedSupplier ? (isDarkMode ? 'text-white' : 'text-slate-900') : (isDarkMode ? 'text-slate-500' : 'text-slate-400')}>
                                {selectedSupplier?.name || 'Select supplier...'}
                            </span>
                        </div>
                        <ChevronDown size={15} className={isDarkMode ? 'text-slate-500' : 'text-slate-400'} />
                    </button>

                    {showSupplierDropdown && (
                        <div className={`absolute z-50 top-full left-0 right-0 mt-2 rounded-2xl border shadow-2xl overflow-hidden ${
                            isDarkMode ? 'bg-[#0c0d10] border-white/10' : 'bg-white border-slate-200'
                        }`}>

                            {showQuickAdd ? (
                                /* ── Quick-Add Supplier Mini-Form ── */
                                <div className="p-4 space-y-3">
                                    {/* Mini-form header */}
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}>
                                                <UserPlus size={12} className="text-indigo-500" />
                                            </div>
                                            <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                New Supplier
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={closeQuickAdd}
                                            className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${isDarkMode ? 'text-slate-500 hover:text-white hover:bg-white/10' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
                                        >
                                            <ArrowLeft size={12} />
                                        </button>
                                    </div>

                                    {/* Name */}
                                    <div>
                                        <input
                                            type="text"
                                            placeholder="Company name *"
                                            value={quickForm.name}
                                            onChange={e => setQuickForm(f => ({ ...f, name: e.target.value }))}
                                            autoFocus
                                            className={`${miniInputCls} ${quickErrors.name ? 'border-rose-500' : ''}`}
                                        />
                                        {quickErrors.name && <p className="mt-1 text-[10px] text-rose-500 font-bold">{quickErrors.name}</p>}
                                    </div>

                                    {/* Phone */}
                                    <div>
                                        <input
                                            type="text"
                                            placeholder="Phone number *"
                                            value={quickForm.phone}
                                            onChange={e => setQuickForm(f => ({ ...f, phone: e.target.value }))}
                                            className={`${miniInputCls} ${quickErrors.phone ? 'border-rose-500' : ''}`}
                                        />
                                        {quickErrors.phone && <p className="mt-1 text-[10px] text-rose-500 font-bold">{quickErrors.phone}</p>}
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <input
                                            type="email"
                                            placeholder="Email (optional)"
                                            value={quickForm.email}
                                            onChange={e => setQuickForm(f => ({ ...f, email: e.target.value }))}
                                            className={`${miniInputCls} ${quickErrors.email ? 'border-rose-500' : ''}`}
                                        />
                                        {quickErrors.email && <p className="mt-1 text-[10px] text-rose-500 font-bold">{quickErrors.email}</p>}
                                    </div>

                                    {/* Address */}
                                    <div>
                                        <input
                                            type="text"
                                            placeholder="Address (optional)"
                                            value={quickForm.address}
                                            onChange={e => setQuickForm(f => ({ ...f, address: e.target.value }))}
                                            className={miniInputCls}
                                        />
                                    </div>

                                    {/* Save button */}
                                    <button
                                        type="button"
                                        onClick={handleQuickAddSubmit}
                                        disabled={quickAddMutation.isPending}
                                        className="w-full h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all disabled:opacity-60 shadow-lg shadow-indigo-600/20"
                                    >
                                        {quickAddMutation.isPending
                                            ? <><Loader2 size={13} className="animate-spin" /> Creating...</>
                                            : <><CheckCircle2 size={13} /> Save &amp; Select</>
                                        }
                                    </button>
                                </div>
                            ) : (
                                /* ── Search + List ── */
                                <>
                                    {/* Search */}
                                    <div className={`p-3 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                                        <div className="relative">
                                            <Search size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
                                            <input
                                                type="text"
                                                placeholder="Search suppliers..."
                                                value={supplierSearch}
                                                onChange={(e) => setSupplierSearch(e.target.value)}
                                                onClick={(e) => e.stopPropagation()}
                                                autoFocus
                                                className={`w-full pl-8 pr-3 py-2 rounded-lg text-xs outline-none border ${
                                                    isDarkMode ? 'bg-white/5 border-white/10 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
                                                }`}
                                            />
                                        </div>
                                    </div>

                                    {/* List */}
                                    <div className="max-h-48 overflow-y-auto">
                                        {filteredSuppliers.length === 0 ? (
                                            <div className={`px-4 py-5 text-center`}>
                                                <p className={`text-xs font-bold mb-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                                    {supplierSearch ? `No results for "${supplierSearch}"` : 'No suppliers yet'}
                                                </p>
                                                <p className={`text-[10px] ${isDarkMode ? 'text-slate-600' : 'text-slate-300'}`}>
                                                    Add one below
                                                </p>
                                            </div>
                                        ) : (
                                            filteredSuppliers.map((supplier) => (
                                                <button
                                                    key={supplier.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setValue('supplierId', supplier.id);
                                                        setSelectedSupplier(supplier);
                                                        setShowSupplierDropdown(false);
                                                        setSupplierSearch('');
                                                    }}
                                                    className={`w-full px-4 py-3 text-left transition-colors flex items-center gap-3 border-b last:border-0 ${
                                                        isDarkMode ? 'border-white/5 hover:bg-white/5' : 'border-slate-50 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}>
                                                        <Truck size={13} className="text-indigo-500" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className={`text-sm font-bold truncate ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{supplier.name}</p>
                                                        <p className={`text-xs truncate ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>{supplier.email || supplier.phone}</p>
                                                    </div>
                                                </button>
                                            ))
                                        )}
                                    </div>

                                    {/* Quick-Add trigger */}
                                    <div className={`border-t ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                                        <button
                                            type="button"
                                            onClick={openQuickAdd}
                                            className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors ${
                                                isDarkMode
                                                    ? 'hover:bg-indigo-500/10 text-indigo-400'
                                                    : 'hover:bg-indigo-50 text-indigo-600'
                                            }`}
                                        >
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border border-dashed ${isDarkMode ? 'border-indigo-500/30 bg-indigo-500/5' : 'border-indigo-200 bg-indigo-50'}`}>
                                                <Plus size={14} className="text-indigo-500" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black uppercase tracking-widest">Add New Supplier</p>
                                                <p className={`text-[10px] ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Create and auto-select</p>
                                            </div>
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                    {errors.supplierId && (
                        <p className="mt-1.5 text-xs text-rose-500 font-medium">{errors.supplierId.message}</p>
                    )}
                </div>

                {/* Order Date */}
                <div>
                    <label className={labelCls}>Order Date <span className="text-rose-500">*</span></label>
                    <div className="relative">
                        <Calendar size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
                        <input
                            type="date"
                            {...register('orderDate')}
                            max={today}
                            className={`${inputCls} pl-9`}
                        />
                    </div>
                    {errors.orderDate && (
                        <p className="mt-1.5 text-xs text-rose-500 font-medium">{errors.orderDate.message}</p>
                    )}
                </div>
            </div>

            {/* Expected Delivery + Supplier Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label className={labelCls}>Expected Delivery</label>
                    <div className="relative">
                        <Calendar size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
                        <input
                            type="date"
                            {...register('expectedDelivery')}
                            min={watch('orderDate') || today}
                            className={`${inputCls} pl-9`}
                        />
                    </div>
                </div>

                {/* Supplier Info Card */}
                {selectedSupplier && (
                    <div className={`md:col-span-2 rounded-xl border p-4 ${isDarkMode ? 'bg-indigo-500/5 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'}`}>
                        <p className={`text-[9px] font-black uppercase tracking-widest mb-3 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>Supplier Details</p>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                            <div>
                                <p className={`font-black uppercase tracking-widest text-[8px] mb-0.5 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Email</p>
                                <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{selectedSupplier.email || '—'}</p>
                            </div>
                            <div>
                                <p className={`font-black uppercase tracking-widest text-[8px] mb-0.5 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Phone</p>
                                <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{selectedSupplier.phone || '—'}</p>
                            </div>
                            {selectedSupplier.leadTimeDays && (
                                <div>
                                    <p className={`font-black uppercase tracking-widest text-[8px] mb-0.5 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Lead Time</p>
                                    <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{selectedSupplier.leadTimeDays} days</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Line Items */}
            <div>
                <label className={labelCls}>Line Items <span className="text-rose-500">*</span></label>
                <LineItemsTable 
                    items={lineItems} 
                    onChange={setLineItems}
                    isDarkMode={isDarkMode}
                />
            </div>

            {/* Notes */}
            <div>
                <label className={labelCls}>Notes</label>
                <div className="relative">
                    <FileText size={14} className={`absolute left-3 top-3.5 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
                    <textarea
                        {...register('notes')}
                        rows={3}
                        placeholder="Additional notes for this purchase order..."
                        className={`${inputCls} pl-9 resize-none`}
                    />
                </div>
            </div>

            {/* Actions */}
            <div className={`flex items-center justify-end gap-3 pt-4 border-t ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                        isDarkMode ? 'bg-white/5 hover:bg-white/10 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2 disabled:opacity-60"
                >
                    {isSubmitting && <Loader2 size={14} className="animate-spin" />}
                    {initialData ? 'Update Purchase Order' : 'Create Purchase Order'}
                </button>
            </div>
        </form>
    );
};

export default PurchaseOrderForm;
