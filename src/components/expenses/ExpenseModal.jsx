import React, { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus, Edit, ShieldAlert, Zap, X, ChevronDown } from 'lucide-react';
import { CircularProgress } from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { expenseService } from '../../api';
import { useCurrency } from '../../context/CurrencyContext';
import { useTheme } from '../../context/ThemeContext';
import { suggestExpenseCategory } from '../../utils/aiUtils';
import Input from '../ui/Input';

// Validation Schema
const expenseSchema = z.object({
    category: z.string().min(2, 'Category is required'),
    amount: z.preprocess((val) => Number(val), z.number().positive('Amount must be positive')),
    expenseDate: z.string().min(1, 'Date is required'),
    note: z.string().optional()
});

const ExpenseModal = ({ isOpen, onClose, sessionId = null, existingExpenses = [], isEditMode = false, expenseToEdit = null }) => {
    const { formatCurrency } = useCurrency();
    const { isDarkMode } = useTheme();
    const queryClient = useQueryClient();
    const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

    // Extract unique categories from existing expenses
    const existingCategories = useMemo(() => {
        if (!existingExpenses || existingExpenses.length === 0) return [];
        const categories = [...new Set(existingExpenses.map(e => e.category).filter(Boolean))];
        return categories.sort();
    }, [existingExpenses]);

    const {
        register,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors }
    } = useForm({
        resolver: zodResolver(expenseSchema),
        defaultValues: {
            category: '',
            amount: '',
            expenseDate: new Date().toISOString().slice(0, 16),
            note: ''
        }
    });

    const noteValue = watch('note');
    const categoryValue = watch('category');
    const [suggestedCategory, setSuggestedCategory] = useState(null);

    // AI category suggestion based on note
    useEffect(() => {
        if (!isEditMode && noteValue && noteValue.length > 3) {
            const suggestion = suggestExpenseCategory(noteValue);
            if (suggestion !== 'Other' && suggestion !== categoryValue) {
                setSuggestedCategory(suggestion);
            } else {
                setSuggestedCategory(null);
            }
        } else {
            setSuggestedCategory(null);
        }
    }, [noteValue, isEditMode, categoryValue]);

    // Reset form when opening/closing or switching edit mode
    useEffect(() => {
        if (isOpen) {
            if (isEditMode && expenseToEdit) {
                reset({
                    category: expenseToEdit.category,
                    amount: expenseToEdit.amount,
                    expenseDate: expenseToEdit.expenseDate ? new Date(expenseToEdit.expenseDate).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16),
                    note: expenseToEdit.note || ''
                });
            } else {
                reset({
                    category: '',
                    amount: '',
                    expenseDate: new Date().toISOString().slice(0, 16),
                    note: ''
                });
            }
        }
    }, [isOpen, isEditMode, expenseToEdit, reset]);

    const createMutation = useMutation({
        mutationFn: (data) => expenseService.createExpense(data, { skipToast: true }),
        onSuccess: (data) => {
            toast.success(`Expense of ${formatCurrency(data.amount)} added to ${data.category}`);
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
            onClose();
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || 'Failed to create expense');
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => expenseService.updateExpense(id, data, { skipToast: true }),
        onSuccess: (data) => {
            toast.success(`Expense record for ${data.category} updated`);
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
            onClose();
        },
        onError: (err) => {
            toast.error(err.response?.data?.message || 'Failed to update expense');
        }
    });

    const onSubmit = (data) => {
        const payload = sessionId ? { ...data, cashRegisterSessionId: parseInt(sessionId) } : data;
        
        if (isEditMode && expenseToEdit) {
            updateMutation.mutate({ id: expenseToEdit.id, data: payload });
        } else {
            createMutation.mutate(payload);
        }
    };

    const handleCategorySelect = (category) => {
        setValue('category', category);
        setShowCategoryDropdown(false);
    };

    if (!isOpen) return null;

    const cardClass = `rounded-[28px] border p-6 ${isDarkMode ? 'bg-[#15161c] border-white/20' : 'bg-white border-slate-300 shadow-sm'}`;
    const labelCls = `block text-[9px] font-black uppercase tracking-widest mb-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
                onClick={onClose}
            />
            
            {/* Modal */}
            <div className={`relative w-full max-w-lg max-h-[90vh] overflow-y-auto ${cardClass} animate-in fade-in zoom-in-95 duration-200`}>
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isDarkMode ? 'bg-rose-500/10' : 'bg-rose-50'}`}>
                            {isEditMode ? <Edit size={20} className="text-rose-500" /> : <Plus size={20} className="text-rose-500" />}
                        </div>
                        <div>
                            <h2 className={`text-xl font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                {isEditMode ? 'Edit Expense' : 'Add Expense'}
                            </h2>
                            <p className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                {sessionId ? 'Cash Register Session' : 'Business Expense'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${isDarkMode ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-100 text-slate-400'}`}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {/* Info Box */}
                    <div className={`border rounded-[24px] p-6 flex items-start gap-4 transition-colors ${isDarkMode ? 'bg-white/5 border-white/20' : 'bg-slate-50 border-slate-300'}`}>
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-rose-500/10 text-rose-500' : 'bg-rose-100 text-rose-600'}`}>
                            <ShieldAlert size={20} />
                        </div>
                        <p className={`text-[11px] font-bold leading-relaxed uppercase tracking-wide ${isDarkMode ? 'text-slate-500' : 'text-slate-600'}`}>
                            All expenses are <span className={isDarkMode ? 'text-white' : 'text-slate-900'}>logged securely</span>. Ensure accuracy for proper financial reporting.
                        </p>
                    </div>

                    {/* Category Field with Dropdown */}
                    <div className="relative">
                        <label className={labelCls}>Category</label>
                        <div className="relative">
                            <input
                                type="text"
                                {...register('category')}
                                placeholder="e.g. Rent, Salaries, Utilities"
                                className={`w-full px-4 py-3 rounded-xl text-sm font-medium outline-none transition-all border ${isDarkMode ? 'bg-white/5 border-white/20 text-white placeholder-slate-600 focus:border-indigo-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white'}`}
                                onFocus={() => existingCategories.length > 0 && setShowCategoryDropdown(true)}
                            />
                            {existingCategories.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                                    className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors ${isDarkMode ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    <ChevronDown size={18} className={`transition-transform ${showCategoryDropdown ? 'rotate-180' : ''}`} />
                                </button>
                            )}
                        </div>
                        {errors.category && (
                            <p className="text-rose-500 text-[10px] font-bold mt-1">{errors.category.message}</p>
                        )}
                        
                        {/* Category Dropdown */}
                        {showCategoryDropdown && existingCategories.length > 0 && (
                            <div 
                                className={`absolute z-50 left-0 right-0 top-full mt-2 border rounded-2xl max-h-48 overflow-y-auto shadow-2xl ${isDarkMode ? 'bg-[#1a1b24] border-white/20' : 'bg-white border-slate-300'}`}
                            >
                                <p className={`px-4 py-2 text-[9px] font-black uppercase tracking-[0.2em] border-b ${isDarkMode ? 'text-slate-600 border-white/5' : 'text-slate-400 border-slate-50'}`}>
                                    Previous Categories
                                </p>
                                {existingCategories.map((category) => (
                                    <button
                                        key={category}
                                        type="button"
                                        onClick={() => handleCategorySelect(category)}
                                        className={`w-full px-4 py-3 text-left text-sm font-bold transition-colors ${isDarkMode ? 'text-slate-300 hover:bg-white/5' : 'text-slate-700 hover:bg-slate-50'}`}
                                    >
                                        {category}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* AI Suggestion */}
                        {suggestedCategory && (
                            <button
                                type="button"
                                onClick={() => {
                                    setValue('category', suggestedCategory);
                                    setSuggestedCategory(null);
                                }}
                                className="absolute right-4 top-10 flex items-center gap-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-500 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border border-indigo-500/20 transition-all animate-in fade-in slide-in-from-right-4"
                            >
                                <Zap size={12} /> Suggest: {suggestedCategory}
                            </button>
                        )}
                    </div>

                    {/* Amount and Date */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input
                            dark={isDarkMode}
                            label="Amount"
                            type="number"
                            step="0.01"
                            {...register('amount')}
                            error={errors.amount?.message}
                            placeholder="0.00"
                        />
                        <Input
                            dark={isDarkMode}
                            label="Date & Time"
                            type="datetime-local"
                            {...register('expenseDate')}
                            error={errors.expenseDate?.message}
                        />
                    </div>

                    {/* Notes */}
                    <div className="space-y-3">
                        <label className={`text-[10px] font-black uppercase tracking-[0.2em] ml-2 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Notes (Optional)</label>
                        <textarea
                            className={`w-full border rounded-2xl p-6 text-sm font-bold transition-all outline-none min-h-[120px] ${isDarkMode ? 'bg-white/5 border-white/5 text-white placeholder:text-slate-700 focus:ring-1 focus:ring-indigo-500/50' : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-1 focus:ring-indigo-500/30 shadow-sm'}`}
                            placeholder="Enter any specific details about this expense..."
                            {...register('note')}
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className={`flex-1 h-12 rounded-2xl font-bold text-[10px] uppercase tracking-widest transition-colors border ${isDarkMode ? 'text-slate-400 border-white/10 hover:text-white hover:bg-white/5' : 'text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-50'}`}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={createMutation.isPending || updateMutation.isPending}
                            className={`flex-1 h-12 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-rose-600/20 disabled:opacity-60 flex items-center justify-center gap-2`}
                        >
                            {(createMutation.isPending || updateMutation.isPending) ? (
                                <><CircularProgress size={16} color="inherit" /> Saving...</>
                            ) : (
                                <>{isEditMode ? <Edit size={16} /> : <Plus size={16} />} {isEditMode ? 'Save Changes' : 'Add Expense'}</>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ExpenseModal;
