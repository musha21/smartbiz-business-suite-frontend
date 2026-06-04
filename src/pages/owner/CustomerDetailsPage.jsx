import React, { useState } from 'react';
import { toast } from 'react-toastify';
import {
    ArrowLeft,
    User,
    Mail,
    Phone,
    MapPin,
    Shield,
    Archive,
    RefreshCw
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
    CircularProgress,
    Avatar
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customerService } from '../../api';
import ArchivedBadge from '../../components/ui/ArchivedBadge';
import { useCurrency } from '../../context/CurrencyContext';

const CustomerDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { isDarkMode } = useTheme();
    const { user } = useAuth();
    const { formatCurrency } = useCurrency();
    const isAdminOrOwner = user?.role === 'ADMIN' || user?.role === 'OWNER';

    const { data: customer, isLoading, error } = useQuery({
        queryKey: ['customer', id],
        queryFn: () => customerService.getCustomers().then(list => list.find(c => String(c.id) === id) || customerService.getArchivedCustomers().then(archived => archived.find(c => String(c.id) === id))),
        // Note: Ideally backend has GET /customer/{id} but if not, we fetch lists.
    });

    const restoreMutation = useMutation({
        mutationFn: () => customerService.restoreCustomer(id, { skipToast: true }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['customers'] });
            queryClient.invalidateQueries({ queryKey: ['customer', id] });
            toast.success(`${customer?.name || 'Customer'} has been restored and is now active`);
        },
        onError: () => {
            toast.error('Failed to restore customer');
        }
    });

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] gap-6">
                <CircularProgress sx={{ color: '#6366f1' }} />
                <p className={`text-[10px] font-black uppercase tracking-[0.2em] animate-pulse ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Loading customer details...</p>
            </div>
        );
    }

    if (error || !customer) {
        return (
            <div className="p-8">
                <div className={`border rounded-[2rem] px-8 py-6 font-black uppercase tracking-widest text-xs text-center shadow-2xl ${isDarkMode ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-rose-50 border-rose-200 text-rose-600'}`}>
                    Error: Customer not found or failed to load.
                </div>
            </div>
        );
    }

    const isArchived = customer.archived;

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-24">
            {/* Archive Banner */}
            {isArchived && (
                <div className={`p-6 rounded-[24px] border flex flex-col md:flex-row items-center justify-between gap-6 ${isDarkMode ? 'bg-amber-500/10 border-amber-500/20' : 'bg-amber-50 border-amber-100'}`}>
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                            <Archive size={24} />
                        </div>
                        <div>
                            <p className={`text-sm font-black uppercase italic tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>This customer is currently archived</p>
                            <p className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Restore them to make changes to their profile.</p>
                        </div>
                    </div>
                    {isAdminOrOwner && (
                        <button
                            onClick={() => restoreMutation.mutate()}
                            className="bg-emerald-600 text-white px-8 py-3.5 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-emerald-500 shadow-lg shadow-emerald-600/20 flex items-center gap-2"
                        >
                            {restoreMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <RefreshCw size={16} />}
                            <span>Restore Customer</span>
                        </button>
                    )}
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/5 relative">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => navigate('/customers')}
                        className={`w-14 h-14 border rounded-2xl flex items-center justify-center transition-all active:scale-95 ${isDarkMode ? 'bg-white/5 border-white/5 text-slate-500 hover:text-white hover:bg-white/10' : 'bg-white border-slate-200 text-slate-400 hover:text-indigo-600 hover:bg-slate-50'}`}
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <div className="space-y-2">
                        <div className="flex items-center gap-4">
                            <h1 className={`text-5xl font-black tracking-tighter italic uppercase leading-none ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                {customer.name}
                            </h1>
                            {isArchived && <ArchivedBadge date={customer.archivedAt} dark={isDarkMode} />}
                        </div>
                        <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Customer Details Registry</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 space-y-10">
                    <div className={`p-10 rounded-[40px] border relative overflow-hidden transition-all duration-300 ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
                        <div className="flex items-center gap-4 mb-10 relative z-10">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/10">
                                <User size={20} />
                            </div>
                            <h2 className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Profile Information</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
                            <div className="space-y-2">
                                <span className={`text-[8px] font-black uppercase tracking-widest block ${isDarkMode ? 'text-slate-700' : 'text-slate-400'}`}>Email Address</span>
                                <div className={`flex items-center gap-3 font-black text-xs uppercase italic ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                    <Mail size={14} className="text-indigo-500/50" />
                                    {customer.email || 'N/A'}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <span className={`text-[8px] font-black uppercase tracking-widest block ${isDarkMode ? 'text-slate-700' : 'text-slate-400'}`}>Phone Number</span>
                                <div className={`flex items-center gap-3 font-black text-xs uppercase italic ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                    <Phone size={14} className="text-indigo-500/50" />
                                    {customer.phone || 'N/A'}
                                </div>
                            </div>
                            <div className="md:col-span-2 space-y-2">
                                <span className={`text-[8px] font-black uppercase tracking-widest block ${isDarkMode ? 'text-slate-700' : 'text-slate-400'}`}>Physical Address</span>
                                <div className={`flex items-start gap-3 font-black text-xs uppercase italic ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                    <MapPin size={14} className="text-indigo-500/50 mt-0.5" />
                                    {customer.address || 'No address provided'}
                                </div>
                            </div>
                        </div>

                        <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-indigo-500/5 rounded-full blur-[100px]" />
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-10">
                    <div className={`p-10 rounded-[40px] border relative overflow-hidden h-fit transition-all duration-300 ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
                        <div className="space-y-6 relative z-10">
                            <div className={`p-6 bg-amber-500/5 rounded-[24px] border border-amber-500/10 space-y-2`}>
                                <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest block">Available Store Credit</span>
                                <h3 className="text-3xl font-black italic tracking-tighter text-amber-500">
                                    {formatCurrency(customer.creditBalance || 0)}
                                </h3>
                                <p className={`text-[9px] font-bold leading-relaxed uppercase tracking-wide ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                                    This credit balance is automatically updated when a payment exceeds the invoice total and can be used on POS checkouts.
                                </p>
                            </div>

                            <div className={`p-6 bg-indigo-500/5 rounded-[24px] border border-indigo-500/10 space-y-3`}>
                                <div className="flex items-center gap-3">
                                    <Shield size={16} className="text-indigo-500" />
                                    <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Status Intelligence</span>
                                </div>
                                <p className={`text-[10px] font-bold leading-relaxed uppercase tracking-wide ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                                    This customer record is {isArchived ? 'Archived' : 'Active'}. {isArchived ? 'Restoration is required for any modifications.' : 'You can modify this record from the main registry.'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerDetailsPage;
