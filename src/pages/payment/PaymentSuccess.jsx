import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
    CheckCircle2,
    Clock,
    ArrowRight,
    AlertCircle,
    Loader2,
    RefreshCw,
    ShieldCheck,
    Mail
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { paymentService } from '../../api/payment.service';

const SUCCESS_STATUSES = ['COMPLETED', 'PAID', 'SUCCESS', 'AUTHORIZED', 'CAPTURED'];
const FAILED_STATUSES  = ['FAILED', 'CANCELED', 'CANCELLED', 'HASH_FAILED', 'DECLINED', 'CHARGEBACK'];

const PaymentSuccess = () => {
    const { isDarkMode } = useTheme();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const orderId = searchParams.get('order_id');
    // PayHere appends status_code to return URL: 2=success, 0=pending, -1=canceled, -2=failed
    const payhereStatusCode = Number(searchParams.get('status_code') ?? '0');
    const payhereConfirmed = payhereStatusCode === 2;
    const payhereCanceled  = payhereStatusCode === -1;
    const payhereFailed    = payhereStatusCode === -2;
    const [countdown, setCountdown] = useState(5);
    const [pendingSeconds, setPendingSeconds] = useState(0);

    // Immediate redirect when PayHere signals a terminal status via status_code in the return URL
    useEffect(() => {
        if (!orderId) return;
        if (payhereConfirmed) {
            navigate(`/subscription?activated=1&order_id=${orderId}`, { replace: true });
        } else if (payhereCanceled) {
            navigate('/subscription?payment=cancelled', { replace: true });
        } else if (payhereFailed) {
            navigate('/subscription?payment=failed', { replace: true });
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const { data: statusData, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ['payment-status', orderId],
        queryFn: () => paymentService.getPaymentStatus(orderId),
        // Don't poll if we already have a terminal status_code — we're redirecting away
        enabled: !!orderId && !payhereConfirmed && !payhereCanceled && !payhereFailed,
        refetchInterval: (query) => {
            const d = query.state.data;
            const s = (d?.data?.status || d?.status || '').toUpperCase();
            // Keep polling while pending, unknown, or in error state
            if (SUCCESS_STATUSES.includes(s) || FAILED_STATUSES.includes(s)) return false;
            return 3000;
        },
        retry: 2,
        retryDelay: 3000,
    });

    // Normalise status — handle both wrapped ({ data: { status } }) and direct ({ status })
    const rawStatus = (statusData?.data?.status || statusData?.status || '').toUpperCase();
    const status = rawStatus || 'PENDING';
    const isSuccess = SUCCESS_STATUSES.includes(status);
    // Treat PayHere canceled/failed URL params as failed immediately even before a backend poll arrives
    const isFailed  = FAILED_STATUSES.includes(status) || payhereCanceled || payhereFailed;
    const isPending = !isSuccess && !isFailed;

    // Auto-redirect after success
    useEffect(() => {
        if (isSuccess && countdown > 0) {
            const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
            return () => clearInterval(timer);
        }
        if (isSuccess && countdown === 0) {
            navigate('/subscription');
        }
    }, [isSuccess, countdown, navigate]);

    // Count seconds spent in pending state (used for stuck-timer warning)
    useEffect(() => {
        if (isPending && orderId) {
            const timer = setInterval(() => setPendingSeconds((s) => s + 1), 1000);
            return () => clearInterval(timer);
        }
    }, [isPending, orderId]);

    const isStuck = pendingSeconds >= 120;

    return (
        <div className={`min-h-screen flex items-center justify-center p-6 ${isDarkMode ? 'bg-[#0c0d10]' : 'bg-slate-50'}`}>
            <div className={`w-full max-w-lg rounded-[40px] border p-10 md:p-14 text-center space-y-8 ${
                isDarkMode
                    ? 'bg-[#15161c] border-white/5'
                    : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'
            }`}>

                {/* ── No order ID ────────────────────────────────────── */}
                {!orderId ? (
                    <div className="space-y-4">
                        <AlertCircle size={56} className="mx-auto text-rose-500" />
                        <h1 className={`text-2xl font-black italic uppercase tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                            Missing Order ID
                        </h1>
                        <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                            No payment reference found. Please check your subscription page.
                        </p>
                        <button
                            onClick={() => navigate('/subscription')}
                            className="mt-6 px-8 py-4 bg-indigo-600 text-white rounded-[20px] font-black text-xs uppercase tracking-widest hover:bg-indigo-500 active:scale-95 transition-all flex items-center justify-center gap-3 mx-auto"
                        >
                            <ArrowRight size={16} /> Go to Subscription
                        </button>
                    </div>

                /* ── API error ──────────────────────────────────────── */
                ) : isError && !statusData ? (
                    <div className="space-y-6">
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${isDarkMode ? 'bg-rose-500/10' : 'bg-rose-50'}`}>
                            <AlertCircle size={40} className="text-rose-500" />
                        </div>
                        <div className="space-y-2">
                            <h1 className={`text-2xl font-black italic uppercase tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                Could Not Reach Server
                            </h1>
                            <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                {error?.response?.data?.message || 'Unable to verify payment status. Please refresh or check your subscription.'}
                            </p>
                        </div>
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={() => refetch()}
                                disabled={isFetching}
                                className="w-full py-4 bg-indigo-600 text-white rounded-[20px] font-black text-xs uppercase tracking-widest hover:bg-indigo-500 active:scale-95 transition-all flex items-center justify-center gap-2"
                            >
                                <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} /> Retry
                            </button>
                            <button
                                onClick={() => navigate('/subscription')}
                                className={`w-full py-4 rounded-[20px] font-black text-[10px] uppercase tracking-widest border transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white' : 'bg-white border-slate-200 text-slate-500 hover:text-indigo-600'}`}
                            >
                                Check Subscription Page
                            </button>
                        </div>
                    </div>

                /* ── Pending / Loading — UNIFIED view ───────────────── */
                ) : isPending ? (
                    <div className="space-y-8">
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}>
                            <Loader2 size={32} className="text-indigo-500 animate-spin" />
                        </div>
                        <div className="space-y-2">
                            <h1 className={`text-2xl font-black italic uppercase tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                {payhereConfirmed ? 'Payment Confirmed' : 'Processing Payment'}
                            </h1>
                            <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                {payhereConfirmed
                                    ? 'PayHere accepted your payment — activating your subscription...'
                                    : 'Verifying your transaction with PayHere...'}
                            </p>
                        </div>

                        {/* Order ID */}
                        <div className={`flex items-center justify-between px-5 py-3 rounded-2xl border ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Order ID</span>
                            <span className={`text-xs font-black font-mono ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{orderId}</span>
                        </div>

                        {/* Step indicators */}
                        <div className="space-y-3 text-left">
                            {[
                                { label: 'Payment Submitted to PayHere', done: true },
                                {
                                    label: payhereConfirmed
                                        ? 'PayHere Confirmed — Waiting for Server'
                                        : 'Waiting for PayHere Confirmation',
                                    done: false,
                                    active: true
                                },
                                { label: 'Activating Your Subscription', done: false },
                            ].map(({ label, done, active }) => (
                                <div key={label} className="flex items-center gap-3">
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                                        done   ? (isDarkMode ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600')
                                        : active ? (isDarkMode ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600')
                                        : (isDarkMode ? 'bg-white/5 text-slate-600' : 'bg-slate-100 text-slate-400')
                                    }`}>
                                        {done ? <CheckCircle2 size={14} /> : active ? <Loader2 size={12} className="animate-spin" /> : <div className="w-1.5 h-1.5 rounded-full bg-current" />}
                                    </div>
                                    <span className={`text-[10px] font-black uppercase tracking-wider ${
                                        done   ? (isDarkMode ? 'text-emerald-400' : 'text-emerald-600')
                                        : active ? (isDarkMode ? 'text-indigo-400' : 'text-indigo-600')
                                        : (isDarkMode ? 'text-slate-600' : 'text-slate-400')
                                    }`}>{label}</span>
                                </div>
                            ))}
                        </div>

                        <p className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                            This may take up to 2 minutes. Do not close this page.
                        </p>

                        {/* Manual refresh */}
                        <button
                            onClick={() => refetch()}
                            disabled={isFetching}
                            className={`w-full py-4 rounded-[20px] font-black text-[10px] uppercase tracking-widest border transition-all flex items-center justify-center gap-2 ${
                                isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white' : 'bg-white border-slate-200 text-slate-500 hover:text-indigo-600'
                            }`}
                        >
                            <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} /> Refresh Status
                        </button>

                        {/* Stuck — show after 2 minutes */}
                        {isStuck && (
                            <div className={`p-5 rounded-2xl border text-left space-y-2 ${isDarkMode ? 'bg-amber-500/5 border-amber-500/10' : 'bg-amber-50 border-amber-100'}`}>
                                <div className="flex items-center gap-2">
                                    <AlertCircle size={14} className="text-amber-500" />
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-amber-400' : 'text-amber-600'}`}>Taking longer than expected</span>
                                </div>
                                <p className={`text-[10px] font-bold uppercase tracking-wider leading-relaxed ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                    If you completed the payment, your subscription will activate within a few minutes. You can safely check your subscription page now.
                                </p>
                                <div className="flex gap-3 pt-1">
                                    <button onClick={() => navigate('/subscription')} className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-indigo-500 hover:text-indigo-400">
                                        <ShieldCheck size={12} /> Check Subscription
                                    </button>
                                    <button onClick={() => window.open('mailto:support@smartbiz.io')} className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}>
                                        <Mail size={12} /> Contact Support
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                /* ── Success ─────────────────────────────────────────── */
                ) : isSuccess ? (
                    <div className="space-y-6">
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-50'}`}>
                            <CheckCircle2 size={40} className="text-emerald-500" />
                        </div>
                        <div className="space-y-2">
                            <h1 className={`text-2xl font-black italic uppercase tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                Payment Successful
                            </h1>
                            <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                Your subscription has been activated.
                            </p>
                        </div>

                        {(statusData?.planName || statusData?.data?.planName) && (
                            <div className={`p-6 rounded-3xl border text-left space-y-3 ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                                <div className="flex items-center justify-between">
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Plan</span>
                                    <span className={`text-xs font-black uppercase tracking-wider italic ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{statusData?.planName || statusData?.data?.planName}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Amount</span>
                                    <span className={`text-xs font-black uppercase tracking-wider italic ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                        LKR {((statusData?.amount || statusData?.data?.amount) || 0).toLocaleString()}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Order ID</span>
                                    <span className={`text-xs font-black font-mono ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>{orderId}</span>
                                </div>
                            </div>
                        )}

                        <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                            <Clock size={14} />
                            <span>Redirecting in {countdown}s</span>
                        </div>
                        <button
                            onClick={() => navigate('/subscription')}
                            className="w-full py-4 bg-indigo-600 text-white rounded-[20px] font-black text-xs uppercase tracking-widest hover:bg-indigo-500 active:scale-95 transition-all flex items-center justify-center gap-3"
                        >
                            <ArrowRight size={16} /> Go to Subscription Now
                        </button>
                    </div>

                /* ── Failed ──────────────────────────────────────────── */
                ) : isFailed ? (
                    <div className="space-y-6">
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${isDarkMode ? 'bg-rose-500/10' : 'bg-rose-50'}`}>
                            <AlertCircle size={40} className="text-rose-500" />
                        </div>
                        <div className="space-y-2">
                            <h1 className={`text-2xl font-black italic uppercase tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                Payment Failed
                            </h1>
                            <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                {status === 'HASH_FAILED'
                                    ? 'Payment verification failed. Please contact support.'
                                    : (status === 'CANCELED' || status === 'CANCELLED' || payhereCanceled)
                                        ? 'You cancelled the payment. No charge was made.'
                                        : payhereFailed
                                            ? 'PayHere declined the payment. Please try again with a different card.'
                                            : 'Something went wrong with your payment. Please try again.'}
                            </p>
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={() => navigate('/subscription')}
                                className="flex-1 py-4 bg-indigo-600 text-white rounded-[20px] font-black text-xs uppercase tracking-widest hover:bg-indigo-500 active:scale-95 transition-all flex items-center justify-center gap-2"
                            >
                                <ArrowRight size={16} /> Back to Plans
                            </button>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default PaymentSuccess;
