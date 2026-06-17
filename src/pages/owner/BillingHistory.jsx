import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
    Receipt,
    Download,
    Clock,
    CheckCircle2,
    XCircle,
    AlertCircle,
    ArrowRight,
    CreditCard
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { CircularProgress, Alert } from '@mui/material';
import { paymentService } from '../../api/payment.service';
import { formatSubscriptionDate } from '../../utils/date';

const BillingHistory = () => {
    const { isDarkMode } = useTheme();
    const navigate = useNavigate();

    const { data: payments, isLoading, error } = useQuery({
        queryKey: ['billing-history'],
        queryFn: paymentService.getPaymentHistory,
    });

    const paymentList = Array.isArray(payments) ? payments : (payments?.data || payments?.payments || []);

    const getStatusIcon = (status) => {
        switch (status) {
            case 'COMPLETED': return <CheckCircle2 size={16} className="text-emerald-500" />;
            case 'PENDING': return <Clock size={16} className="text-amber-500" />;
            case 'FAILED': return <XCircle size={16} className="text-rose-500" />;
            case 'CANCELED': return <XCircle size={16} className="text-slate-400" />;
            default: return <AlertCircle size={16} className="text-slate-400" />;
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'COMPLETED': return isDarkMode ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 border-emerald-100';
            case 'PENDING': return isDarkMode ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-amber-50 text-amber-600 border-amber-100';
            case 'FAILED': return isDarkMode ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-rose-50 text-rose-600 border-rose-100';
            case 'CANCELED': return isDarkMode ? 'bg-slate-500/10 text-slate-400 border-slate-500/20' : 'bg-slate-50 text-slate-500 border-slate-100';
            default: return isDarkMode ? 'bg-slate-500/10 text-slate-400 border-slate-500/20' : 'bg-slate-50 text-slate-500 border-slate-100';
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] gap-6">
                <CircularProgress sx={{ color: '#6366f1' }} />
                <p className={`text-[10px] font-black uppercase tracking-[0.2em] animate-pulse ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Loading billing history...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-2xl mx-auto py-20">
                <Alert severity="error" variant="filled" className="rounded-2xl font-bold uppercase tracking-wider text-xs">
                    Failed to load billing history. Please try again later.
                </Alert>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-24">
            {/* Header */}
            <div className={`flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-200'}`}>
                <div className="space-y-2">
                    <h1 className={`text-5xl font-black tracking-tighter italic uppercase leading-none ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        Billing History
                    </h1>
                    <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Payments, Invoices & Receipts</p>
                </div>
                <button
                    onClick={() => navigate('/subscription')}
                    className={`flex items-center gap-3 px-8 py-4 border rounded-2xl transition-all font-black uppercase tracking-[0.2em] text-[10px] active:scale-95 ${isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white hover:border-indigo-500/50' : 'bg-white border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-500/30 shadow-sm'}`}
                >
                    <ArrowRight size={16} />
                    <span>Back to Subscription</span>
                </button>
            </div>

            {paymentList.length === 0 ? (
                <div className={`py-32 text-center border-2 border-dashed rounded-[40px] space-y-6 ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                    <div className={`w-20 h-20 rounded-[30px] flex items-center justify-center mx-auto ${isDarkMode ? 'bg-white/5 text-slate-700' : 'bg-white text-slate-200 shadow-sm'}`}>
                        <Receipt size={40} />
                    </div>
                    <div className="space-y-1">
                        <h4 className={`text-xl font-black uppercase italic tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>No Payments Yet</h4>
                        <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Your payment history will appear here after your first subscription purchase.</p>
                    </div>
                    <button
                        onClick={() => navigate('/subscription')}
                        className="mt-4 px-8 py-4 bg-indigo-600 text-white rounded-[20px] font-black text-xs uppercase tracking-widest hover:bg-indigo-500 active:scale-95 transition-all flex items-center gap-3 mx-auto"
                    >
                        <CreditCard size={16} /> View Plans
                    </button>
                </div>
            ) : (
                <div className={`rounded-[24px] border overflow-hidden ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className={`border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                                    <th className={`text-left p-5 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Order ID</th>
                                    <th className={`text-left p-5 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Plan</th>
                                    <th className={`text-left p-5 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Cycle</th>
                                    <th className={`text-right p-5 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Amount</th>
                                    <th className={`text-center p-5 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Status</th>
                                    <th className={`text-left p-5 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Date</th>
                                    <th className={`text-center p-5 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Receipt</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paymentList.map((payment, idx) => (
                                    <tr key={payment.orderId || idx} className={`${isDarkMode ? 'border-white/5' : 'border-slate-50'} ${idx % 2 === 0 ? (isDarkMode ? 'bg-white/[0.01]' : 'bg-slate-50/30') : ''} border-b last:border-b-0`}>
                                        <td className="p-5">
                                            <span className={`text-xs font-black font-mono ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>{payment.orderId}</span>
                                        </td>
                                        <td className="p-5">
                                            <span className={`text-sm font-black uppercase italic tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{payment.planName || payment.plan?.name || '—'}</span>
                                        </td>
                                        <td className="p-5">
                                            <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md border ${isDarkMode ? 'bg-white/5 border-white/5 text-slate-400' : 'bg-slate-50 border-slate-100 text-slate-500'}`}>
                                                {payment.billingCycle || '—'}
                                            </span>
                                        </td>
                                        <td className="p-5 text-right">
                                            <span className={`text-sm font-black italic ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                LKR {(payment.amount || 0).toLocaleString()}
                                            </span>
                                        </td>
                                        <td className="p-5 text-center">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border ${getStatusClass(payment.status)}`}>
                                                {getStatusIcon(payment.status)}
                                                {payment.status}
                                            </span>
                                        </td>
                                        <td className="p-5">
                                            <span className={`text-[11px] font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                                {payment.paidAt ? formatSubscriptionDate(payment.paidAt) : payment.createdAt ? formatSubscriptionDate(payment.createdAt) : '—'}
                                            </span>
                                        </td>
                                        <td className="p-5 text-center">
                                            {payment.status === 'COMPLETED' ? (
                                                <button
                                                    onClick={() => paymentService.downloadReceipt?.(payment.orderId)}
                                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20' : 'bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-100'}`}
                                                >
                                                    <Download size={14} /> PDF
                                                </button>
                                            ) : (
                                                <span className="text-slate-600 text-[10px] font-black uppercase tracking-widest">—</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BillingHistory;
