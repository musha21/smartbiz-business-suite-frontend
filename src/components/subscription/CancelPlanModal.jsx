import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
    AlertTriangle,
    X,
    Shield,
    Zap,
    Calendar,
    Users,
    Package,
    RotateCcw,
    CheckCircle2,
    Loader2,
    Clock
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import Modal from '../ui/Modal';
import { subscriptionService } from '../../api';
import { toast } from 'react-toastify';
import { formatSubscriptionDate } from '../../utils/date';

const CancelPlanModal = ({ isOpen, onClose, plan }) => {
    const { isDarkMode } = useTheme();
    const queryClient = useQueryClient();
    const [cancelResult, setCancelResult] = useState(null);

    const cancelMutation = useMutation({
        mutationFn: () => subscriptionService.cancelSubscription(),
        onSuccess: (data) => {
            setCancelResult(data);
            queryClient.invalidateQueries({ queryKey: ['owner-my-plan'] });
            toast.success('Subscription cancellation scheduled.');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || err?.message || 'Failed to cancel subscription');
        }
    });

    const handleClose = () => {
        setCancelResult(null);
        onClose();
    };

    const losses = [
        { icon: Zap, label: 'AI Intelligence', desc: 'Lose access to AI-driven insights and forecasting' },
        { icon: Users, label: 'Customer Limits', desc: 'Restricted to free-tier customer capacity' },
        { icon: Package, label: 'Product Limits', desc: 'Inventory tracking may be capped or paused' },
        { icon: Calendar, label: 'Invoice Limits', desc: 'Monthly invoice generation restricted' },
    ];

    if (cancelResult) {
        return (
            <Modal
                isOpen={isOpen}
                onClose={handleClose}
                title="Cancellation Scheduled"
                dark={isDarkMode}
                maxWidth="max-w-[520px]"
                footer={
                    <button
                        onClick={handleClose}
                        className="w-full py-5 bg-indigo-600 text-white rounded-[24px] font-black text-xs uppercase tracking-widest hover:bg-indigo-500 active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                        <CheckCircle2 size={18} /> Done
                    </button>
                }
            >
                <div className="space-y-6">
                    <div className={`p-6 rounded-3xl border flex items-start gap-4 ${isDarkMode ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-emerald-50 border-emerald-100'}`}>
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-100 text-emerald-600'}`}>
                            <CheckCircle2 size={24} />
                        </div>
                        <div className="space-y-1">
                            <p className={`text-sm font-black uppercase italic tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Cancellation Confirmed</p>
                            <p className={`text-[11px] font-bold uppercase tracking-wider leading-relaxed ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                                {cancelResult.message || 'Your subscription will end at the close of your billing period.'}
                            </p>
                        </div>
                    </div>
                    {cancelResult.accessUntil && (
                        <div className={`flex items-center gap-4 p-5 rounded-2xl border ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                            <Clock size={16} className={isDarkMode ? 'text-amber-400' : 'text-amber-500'} />
                            <div>
                                <p className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Full access until</p>
                                <p className={`text-sm font-black italic tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{formatSubscriptionDate(cancelResult.accessUntil)}</p>
                            </div>
                        </div>
                    )}
                </div>
            </Modal>
        );
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title="Cancel Subscription"
            dark={isDarkMode}
            maxWidth="max-w-[520px]"
            footer={
                <div className="flex flex-col gap-3">
                    <button
                        onClick={() => cancelMutation.mutate()}
                        disabled={cancelMutation.isPending}
                        className="w-full py-5 bg-rose-600 text-white rounded-[24px] font-black text-xs uppercase tracking-widest hover:bg-rose-500 shadow-xl shadow-rose-600/20 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                    >
                        {cancelMutation.isPending ? (
                            <><Loader2 size={18} className="animate-spin" /> Processing...</>
                        ) : (
                            <><X size={18} /> Confirm Cancellation</>
                        )}
                    </button>
                    <button
                        onClick={handleClose}
                        disabled={cancelMutation.isPending}
                        className={`w-full py-4 rounded-[20px] font-black text-[10px] uppercase tracking-widest border transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white' : 'bg-white border-slate-200 text-slate-500 hover:text-indigo-600'}`}
                    >
                        <RotateCcw size={16} className="inline mr-2" /> Keep My Plan
                    </button>
                </div>
            }
        >
            <div className="space-y-8">
                {/* Warning Header */}
                <div className={`p-6 rounded-3xl border flex items-start gap-4 ${isDarkMode ? 'bg-rose-500/5 border-rose-500/10' : 'bg-rose-50 border-rose-100'}`}>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-rose-500/10 text-rose-400' : 'bg-rose-100 text-rose-600'}`}>
                        <AlertTriangle size={24} />
                    </div>
                    <div className="space-y-1">
                        <p className={`text-sm font-black uppercase italic tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>You are about to cancel</p>
                        <p className={`text-[11px] font-bold uppercase tracking-wider leading-relaxed ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                            Your <span className="text-rose-500">{plan?.planName || 'current'}</span> plan will remain active until the end of your billing period. After that, your account will revert to free-tier limits.
                        </p>
                    </div>
                </div>

                {/* What You'll Lose */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <Shield size={14} className={isDarkMode ? 'text-slate-600' : 'text-slate-400'} />
                        <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>What You Will Lose</span>
                    </div>
                    <div className="space-y-3">
                        {losses.map(({ icon: Icon, label, desc }) => (
                            <div key={label} className={`flex items-start gap-4 p-4 rounded-2xl border ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-rose-500/10 text-rose-400' : 'bg-rose-50 text-rose-500'}`}>
                                    <Icon size={18} />
                                </div>
                                <div className="space-y-0.5">
                                    <p className={`text-xs font-black uppercase tracking-wider ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{label}</p>
                                    <p className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Retention Offer */}
                <div className={`p-6 rounded-3xl border flex items-center gap-5 ${isDarkMode ? 'bg-indigo-500/5 border-indigo-500/10' : 'bg-indigo-50 border-indigo-100'}`}>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                        <Zap size={24} />
                    </div>
                    <div className="flex-1 space-y-1">
                        <p className={`text-xs font-black uppercase tracking-wider ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>Wait — Get 20% Off Your Next Cycle</p>
                        <p className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                            Stay subscribed and we'll apply a loyalty discount automatically. No code needed.
                        </p>
                    </div>
                    <button
                        onClick={handleClose}
                        className={`shrink-0 px-5 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${isDarkMode ? 'bg-indigo-600 text-white hover:bg-indigo-500' : 'bg-indigo-600 text-white hover:bg-indigo-500'}`}
                    >
                        Claim Offer
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default CancelPlanModal;
