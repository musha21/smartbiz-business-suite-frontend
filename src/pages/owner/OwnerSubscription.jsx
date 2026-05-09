import React, { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Info,
    Server,
    CreditCard,
    BarChart3,
    ChevronDown,
    ChevronUp,
    CheckCircle2,
    Zap,
    Clock,
    ArrowRight,
    Loader2
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { CircularProgress, Alert } from '@mui/material';
import { subscriptionService } from '../../api';
import { formatSubscriptionDate } from '../../utils/date';
import PricingCard from '../../components/subscription/PricingCard';
import CheckoutModal from '../../components/subscription/CheckoutModal';
import { toast } from 'react-toastify';

const OwnerSubscription = () => {
    const { isDarkMode } = useTheme();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const activatedParam = searchParams.get('activated');
    const paymentParam   = searchParams.get('payment');
    const [activationBanner, setActivationBanner] = useState(
        activatedParam === '1' ? 'activating' : paymentParam === 'cancelled' ? 'cancelled' : paymentParam === 'failed' ? 'failed' : null
    );
    const prevStatusRef = useRef(null);

    // 1. Fetch Available Plans
    const {
        data: plans,
        isLoading: isPlansLoading,
        error: plansError
    } = useQuery({
        queryKey: ['active-plans'],
        queryFn: subscriptionService.fetchActivePlans,
    });

    // 2. Fetch My Current Plan (Owner specific)
    const {
        data: myPlanData,
        isLoading: isMyPlanLoading,
        error: myPlanError
    } = useQuery({
        queryKey: ['owner-my-plan'],
        queryFn: subscriptionService.fetchMyPlan,
        // Auto-poll every 5s while PENDING_PAYMENT so the banner updates when IPN fires
        refetchInterval: (query) => {
            const raw = query.state.data;
            const s = (raw?.data?.status || raw?.status || '').toUpperCase();
            return s === 'PENDING_PAYMENT' ? 5000 : false;
        },
    });
    // Defensive unwrap — service may return { data: {...} } or the plan directly
    const myPlan = myPlanData?.data || myPlanData || null;

    const isLoading = isPlansLoading || isMyPlanLoading;
    const error = plansError || myPlanError;

    // Detect PENDING_PAYMENT → ACTIVE transition to flip banner to 'activated'
    useEffect(() => {
        const currentStatus = myPlan?.status?.toUpperCase();
        if (
            activationBanner === 'activating' &&
            prevStatusRef.current === 'PENDING_PAYMENT' &&
            currentStatus === 'ACTIVE'
        ) {
            setActivationBanner('activated');
            toast.success('Subscription activated! You now have full access.');
            // Clean up URL params
            setSearchParams({}, { replace: true });
        }
        if (currentStatus) prevStatusRef.current = currentStatus;
    }, [myPlan?.status]);

    // Auto-dismiss cancelled/failed banners after 8 s
    useEffect(() => {
        if (activationBanner === 'cancelled' || activationBanner === 'failed') {
            const t = setTimeout(() => {
                setActivationBanner(null);
                setSearchParams({}, { replace: true });
            }, 8000);
            return () => clearTimeout(t);
        }
    }, [activationBanner]);

    // Show expiry notification toast
    useEffect(() => {
        if (!isLoading && myPlan?.isTrial) {
            const trialEndsAt = myPlan?.expiresAt;
            const daysLeft = trialEndsAt
                ? Math.max(0, Math.ceil((new Date(trialEndsAt) - new Date()) / (1000 * 60 * 60 * 24)))
                : 0;
            
            if (daysLeft === 0) {
                toast.error('Your free trial has expired. Please upgrade to a paid plan to continue.', {
                    toastId: 'trial-expired-toast',
                    autoClose: false,
                    position: 'top-right'
                });
            } else if (daysLeft <= 3) {
                toast.warning(`Your free trial expires in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}. Upgrade soon!`, {
                    toastId: 'trial-warning-toast',
                    position: 'top-right'
                });
            }
        }
    }, [isLoading, myPlan?.isTrial, myPlan?.expiresAt]);

    const [checkoutPlan, setCheckoutPlan] = useState(null);
    const [checkoutCycle, setCheckoutCycle] = useState('MONTHLY');
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [showComparison, setShowComparison] = useState(false);

    const openCheckout = (plan, cycle) => {
        setCheckoutPlan(plan);
        setCheckoutCycle(cycle);
        setIsCheckoutOpen(true);
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] gap-6">
                <CircularProgress sx={{ color: '#6366f1' }} />
                <p className={`text-[10px] font-black uppercase tracking-[0.2em] animate-pulse ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Synchronizing subscription data...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-2xl mx-auto py-20">
                <Alert severity="error" variant="filled" className="rounded-2xl font-bold uppercase tracking-wider text-xs">
                    Failed to load subscription data. Please try again later.
                </Alert>
            </div>
        );
    }

    const availablePlans = Array.isArray(plans) ? plans : (plans?.plans || plans?.data || []);
    const hasActiveSubscription = ['ACTIVE', 'EXPIRED', 'PENDING_PAYMENT', 'CANCELING'].includes(myPlan?.status);

    const isTrial = myPlan?.isTrial;
    const trialEndsAt = myPlan?.expiresAt;
    const trialDaysLeft = trialEndsAt
        ? Math.max(0, Math.ceil((new Date(trialEndsAt) - new Date()) / (1000 * 60 * 60 * 24)))
        : 0;

    const groupedPlans = availablePlans.reduce((acc, plan) => {
        if (!acc[plan.id]) acc[plan.id] = { ...plan, variants: [] };
        acc[plan.id].variants.push(plan);
        return acc;
    }, {});

    return (
        <div className="space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-24">
            {/* Payment Activation Banner */}
            {activationBanner === 'activating' && (
                <div className={`p-6 rounded-[32px] border flex items-center gap-5 ${isDarkMode ? 'bg-indigo-500/5 border-indigo-500/20' : 'bg-indigo-50 border-indigo-200'}`}>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                        <Loader2 size={22} className="animate-spin" />
                    </div>
                    <div className="flex-1">
                        <p className={`text-sm font-black uppercase italic tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Payment Received</p>
                        <p className={`text-[11px] font-bold uppercase tracking-wider mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                            PayHere confirmed your payment — activating your subscription. This usually takes under a minute.
                        </p>
                    </div>
                </div>
            )}
            {activationBanner === 'activated' && (
                <div className={`p-6 rounded-[32px] border flex items-center gap-5 ${isDarkMode ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200'}`}>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-100 text-emerald-600'}`}>
                        <CheckCircle2 size={22} />
                    </div>
                    <div className="flex-1">
                        <p className={`text-sm font-black uppercase italic tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Subscription Activated</p>
                        <p className={`text-[11px] font-bold uppercase tracking-wider mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                            Your plan is now active. You have full access to all features.
                        </p>
                    </div>
                    <button onClick={() => setActivationBanner(null)} className={`shrink-0 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-600 hover:text-slate-400' : 'text-slate-400 hover:text-slate-600'}`}>Dismiss</button>
                </div>
            )}
            {activationBanner === 'cancelled' && (
                <div className={`p-6 rounded-[32px] border flex items-center gap-5 ${isDarkMode ? 'bg-amber-500/5 border-amber-500/20' : 'bg-amber-50 border-amber-200'}`}>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-100 text-amber-600'}`}>
                        <Clock size={22} />
                    </div>
                    <div className="flex-1">
                        <p className={`text-sm font-black uppercase italic tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Payment Cancelled</p>
                        <p className={`text-[11px] font-bold uppercase tracking-wider mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                            You cancelled the payment. No charge was made. You can try again below.
                        </p>
                    </div>
                    <button onClick={() => setActivationBanner(null)} className={`shrink-0 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-600 hover:text-slate-400' : 'text-slate-400 hover:text-slate-600'}`}>Dismiss</button>
                </div>
            )}
            {activationBanner === 'failed' && (
                <div className={`p-6 rounded-[32px] border flex items-center gap-5 ${isDarkMode ? 'bg-rose-500/5 border-rose-500/20' : 'bg-rose-50 border-rose-200'}`}>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-rose-500/10 text-rose-400' : 'bg-rose-100 text-rose-600'}`}>
                        <Info size={22} />
                    </div>
                    <div className="flex-1">
                        <p className={`text-sm font-black uppercase italic tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Payment Failed</p>
                        <p className={`text-[11px] font-bold uppercase tracking-wider mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                            PayHere declined the payment. Please try again with a different card.
                        </p>
                    </div>
                    <button onClick={() => setActivationBanner(null)} className={`shrink-0 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-600 hover:text-slate-400' : 'text-slate-400 hover:text-slate-600'}`}>Dismiss</button>
                </div>
            )}

            {/* Free Trial Active Banner */}
            {isTrial && trialDaysLeft > 0 && (
                <div className={`p-8 rounded-[40px] border relative overflow-hidden ${
                    isDarkMode ? 'bg-amber-500/5 border-amber-500/20' : 'bg-amber-50 border-amber-200'
                }`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                        <div className="flex items-center gap-5">
                            <div className={`w-16 h-16 rounded-3xl flex items-center justify-center ${
                                isDarkMode ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-amber-100 text-amber-600'
                            }`}>
                                <Zap size={28} />
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-center gap-3">
                                    <h3 className={`text-xl font-black italic uppercase tracking-tight ${
                                        isDarkMode ? 'text-white' : 'text-slate-900'
                                    }`}>Free Trial Active</h3>
                                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                                        isDarkMode ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-amber-100 border-amber-200 text-amber-700'
                                    }`}>
                                        {trialDaysLeft} {trialDaysLeft === 1 ? 'Day' : 'Days'} Left
                                    </span>
                                </div>
                                <p className={`text-xs font-bold ${
                                    isDarkMode ? 'text-slate-400' : 'text-slate-500'
                                }`}>
                                    You have <span className={isDarkMode ? 'text-amber-400' : 'text-amber-600'}>unlimited access</span> to all features until {formatSubscriptionDate(trialEndsAt)}. Upgrade to keep your plan after the trial.
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => document.getElementById('plans-grid')?.scrollIntoView({ behavior: 'smooth' })}
                            className={`shrink-0 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95 ${
                                isDarkMode ? 'bg-amber-500 text-white hover:bg-amber-400 shadow-amber-500/20' : 'bg-amber-500 text-white hover:bg-amber-600 shadow-amber-500/20'
                            }`}
                        >
                            View Plans
                        </button>
                    </div>
                    <div className={`absolute -right-20 -bottom-20 w-64 h-64 rounded-full blur-3xl ${
                        isDarkMode ? 'bg-amber-500/5' : 'bg-amber-200/30'
                    }`} />
                </div>
            )}

            {/* Trial Expired Banner */}
            {isTrial && trialDaysLeft === 0 && myPlan?.status === 'EXPIRED' && (
                <div className={`p-8 rounded-[40px] border ${
                    isDarkMode ? 'bg-rose-500/5 border-rose-500/20' : 'bg-rose-50 border-rose-200'
                }`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-5">
                            <div className={`w-16 h-16 rounded-3xl flex items-center justify-center ${
                                isDarkMode ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-rose-100 text-rose-600'
                            }`}>
                                <Clock size={28} />
                            </div>
                            <div className="space-y-1">
                                <h3 className={`text-xl font-black italic uppercase tracking-tight ${
                                    isDarkMode ? 'text-white' : 'text-slate-900'
                                }`}>Free Trial Expired</h3>
                                <p className={`text-xs font-bold ${
                                    isDarkMode ? 'text-slate-400' : 'text-slate-500'
                                }`}>
                                    Your 7-day trial has ended. Choose a plan below to continue using SmartBiz.
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => document.getElementById('plans-grid')?.scrollIntoView({ behavior: 'smooth' })}
                            className="shrink-0 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-3"
                        >
                            <ArrowRight size={16} /> Choose a Plan
                        </button>
                    </div>
                </div>
            )}

            {/* Header Section */}
            <div className={`flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-200'}`}>
                <div className="space-y-2">
                    <h1 className={`text-5xl font-black tracking-tighter italic uppercase leading-none ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        Subscription
                    </h1>
                    <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Deployment Tiers & Infrastructure Management</p>
                </div>

                {hasActiveSubscription && (
                    <div className="flex flex-wrap items-center gap-4">
                        <div className={`flex items-center gap-4 px-6 py-3 rounded-2xl border transition-all ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                            <div className={`w-2.5 h-2.5 rounded-full ${
                                myPlan.status === 'ACTIVE' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                                : myPlan.status === 'PENDING_PAYMENT' ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]'
                                : 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]'
                            }`} />
                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDarkMode ? 'text-white' : 'text-slate-700'}`}>
                                {myPlan.planName} Tier
                                {myPlan.canceling
                                    ? ' • Canceling'
                                    : myPlan.status === 'PENDING_PAYMENT'
                                        ? ' • Pending Payment'
                                        : ` • ${myPlan.status}`}
                                {myPlan.expiresAt && ` • ${myPlan.status === 'EXPIRED' ? 'Expired' : myPlan.canceling ? 'Access until' : 'Renews'} ${formatSubscriptionDate(myPlan.expiresAt)}`}{!myPlan.expiresAt && myPlan.canceling ? ' • End of billing period' : ''}
                            </span>
                        </div>
                        {myPlan.canceling && (
                            <span className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                                isDarkMode ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-600'
                            }`}>
                                {myPlan.expiresAt
                                    ? `Canceling — Access Until ${formatSubscriptionDate(myPlan.expiresAt)}`
                                    : 'Canceling — Until End of Billing Period'}
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Expiry Warning — shown only when ≤ 7 days remaining or already expired */}
            {(() => {
                if (!myPlan?.expiresAt || myPlan?.isTrial) return null;
                const daysLeft = Math.ceil((new Date(myPlan.expiresAt) - new Date()) / 86400000);
                if (daysLeft > 7) return null;
                const expired = daysLeft <= 0;
                const label = expired ? 'Subscription Expired'
                    : daysLeft === 1 ? 'Expires Tomorrow'
                    : `${daysLeft} Days Remaining`;
                const sub = expired
                    ? 'Your plan has expired. Renew to restore access.'
                    : `Your plan expires on ${formatSubscriptionDate(myPlan.expiresAt)}.`;
                const bg   = expired ? (isDarkMode ? 'bg-rose-500/5 border-rose-500/20'   : 'bg-rose-50 border-rose-200')   : (isDarkMode ? 'bg-amber-500/5 border-amber-500/20'   : 'bg-amber-50 border-amber-200');
                const icon = expired ? (isDarkMode ? 'bg-rose-500/10 text-rose-400'        : 'bg-rose-100 text-rose-600')        : (isDarkMode ? 'bg-amber-500/10 text-amber-400'        : 'bg-amber-100 text-amber-600');
                const text = expired ? (isDarkMode ? 'text-rose-400'                       : 'text-rose-600')                       : (isDarkMode ? 'text-amber-400'                       : 'text-amber-600');
                const btn  = expired ? 'bg-rose-600 text-white hover:bg-rose-500 shadow-rose-600/20'   : 'bg-amber-500 text-white hover:bg-amber-600 shadow-amber-500/20';
                return (
                    <div className={`p-6 rounded-[32px] border flex items-center gap-5 ${bg}`}>
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${icon}`}>
                            <Clock size={22} />
                        </div>
                        <div className="flex-1">
                            <p className={`text-[10px] font-black uppercase tracking-widest ${text}`}>{label}</p>
                            <p className={`text-[11px] font-bold uppercase tracking-wider mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{sub}</p>
                        </div>
                        <button
                            onClick={() => document.getElementById('plans-grid')?.scrollIntoView({ behavior: 'smooth' })}
                            className={`shrink-0 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 flex items-center gap-2 shadow-lg ${btn}`}
                        >
                            <ArrowRight size={14} /> Renew Plan
                        </button>
                    </div>
                );
            })()}

            {/* Plans Grid */}
            <div id="plans-grid" className="space-y-10">
                <div className="flex items-center gap-4 px-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    <h2 className={`text-[10px] font-black uppercase tracking-[0.3em] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Available Deployment Plans</h2>
                    <div className={`h-px flex-1 ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`} />
                </div>

                {availablePlans.length === 0 ? (
                    <div className={`col-span-full py-32 text-center border-2 border-dashed rounded-[40px] space-y-6 ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                        <div className={`w-20 h-20 rounded-[30px] flex items-center justify-center mx-auto ${isDarkMode ? 'bg-white/5 text-slate-800' : 'bg-white text-slate-200 shadow-sm'}`}>
                            <Server size={40} />
                        </div>
                        <div className="space-y-1">
                            <h4 className={`text-xl font-black uppercase italic tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>No Plans Found</h4>
                            <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>The infrastructure registry is currently empty.</p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {Object.values(groupedPlans).map((planGroup, idx, arr) => {
                            const isMyPlan = planGroup.id == myPlan?.planId;
                            const isFreePlan = (planGroup.code || planGroup.planCode || '').toUpperCase() === 'FREE' || 
                                             (planGroup.variants && (planGroup.variants[0]?.price === 0 || planGroup.variants[0]?.monthlyPrice === 0));
                            const trialExpired = isTrial && trialDaysLeft === 0;

                            // Mark middle plan as most popular if no explicit flag
                            const isPopular = planGroup.isPopular || (arr.length >= 3 && idx === 1);
                            
                            // 1. Determine Button Text & Action
                            let cardActionText = 'Upgrade';
                            let cardDisabled = false;
                            
                            if (isMyPlan) {
                                if (isTrial) {
                                    cardActionText = trialExpired ? 'Trial Ended' : 'Upgrade Now';
                                    // If trial is over, they can't "select" it again if it's the free plan
                                    if (isFreePlan && trialExpired) cardDisabled = true;
                                } else {
                                    cardActionText = 'Active Plan';
                                }
                            } else {
                                // If this is the free plan but user already had/has a trial or paid plan, it's inactive
                                if (isFreePlan && (isTrial || myPlan)) {
                                    cardActionText = 'Inactive';
                                    cardDisabled = true;
                                }
                            }

                            // 2. Define action handler
                            // Allow checkout if it's not the active paid plan AND not a disabled free plan
                            const onAction = (!cardDisabled && (!isMyPlan || isTrial))
                                ? (variant) => openCheckout(planGroup, variant?.durationType || 'MONTHLY')
                                : null;

                            return (
                                <PricingCard
                                    key={planGroup.id}
                                    dark={isDarkMode}
                                    plan={planGroup}
                                    variants={planGroup.variants}
                                    isActive={isMyPlan}
                                    isPopular={isPopular}
                                    activeCycle={isMyPlan ? myPlan.billingCycle : 'MONTHLY'}
                                    status={isMyPlan ? myPlan.status : 'ACTIVE'}
                                    expiresAt={isMyPlan ? myPlan.expiresAt : null}
                                    isOwnerView={true}
                                    actionText={cardActionText}
                                    onAction={onAction}
                                    disabled={cardDisabled}
                                />
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Plan Comparison Table */}
            {availablePlans.length > 0 && (
                <div className="space-y-6">
                    <button
                        onClick={() => setShowComparison(!showComparison)}
                        className={`w-full flex items-center justify-between p-6 rounded-[24px] border transition-all ${isDarkMode ? 'bg-white/[0.02] border-white/5 hover:border-indigo-500/30' : 'bg-white border-slate-100 hover:border-slate-200 shadow-sm'}`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                                <BarChart3 size={18} />
                            </div>
                            <div className="text-left">
                                <p className={`text-sm font-black uppercase tracking-wider ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Plan Comparison</p>
                                <p className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Side-by-side feature & limit breakdown</p>
                            </div>
                        </div>
                        {showComparison ? <ChevronUp size={20} className={isDarkMode ? 'text-slate-500' : 'text-slate-400'} /> : <ChevronDown size={20} className={isDarkMode ? 'text-slate-500' : 'text-slate-400'} />}
                    </button>

                    {showComparison && (
                        <div className={`rounded-[24px] border overflow-hidden ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className={`border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                                            <th className={`text-left p-5 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Feature / Limit</th>
                                            {Object.values(groupedPlans).map(pg => (
                                                <th key={pg.id} className={`text-center p-5 text-xs font-black uppercase tracking-wider italic ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                    {pg.name}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {/* Price Row */}
                                        <tr className={`border-b ${isDarkMode ? 'border-white/5' : 'border-slate-50'}`}>
                                            <td className={`p-5 text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Monthly Price</td>
                                            {Object.values(groupedPlans).map(pg => {
                                                const monthly = pg.variants?.find(v => v.durationType === 'MONTHLY')?.monthlyPrice ?? pg.monthlyPrice ?? pg.price ?? 0;
                                                return (
                                                    <td key={pg.id} className="p-5 text-center">
                                                        <span className={`text-sm font-black italic tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>LKR {monthly.toLocaleString()}</span>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                        {/* Limits Rows */}
                                        {(() => {
                                            const allLimitKeys = new Set();
                                            Object.values(groupedPlans).forEach(pg => {
                                                const limits = pg.limits || pg.variants?.[0]?.limits || [];
                                                (Array.isArray(limits) ? limits : Object.entries(limits).map(([k,v]) => ({ limitKey: k, limitValue: v }))).forEach(l => {
                                                    allLimitKeys.add((l.limitKey || l.key || l.name || '').replace(/_/g, ' '));
                                                });
                                            });
                                            return Array.from(allLimitKeys).filter(Boolean).map((key, idx) => (
                                                <tr key={key} className={`${isDarkMode ? 'border-white/5' : 'border-slate-50'} ${idx % 2 === 0 ? (isDarkMode ? 'bg-white/[0.01]' : 'bg-slate-50/50') : ''}`}>
                                                    <td className={`p-5 text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{key}</td>
                                                    {Object.values(groupedPlans).map(pg => {
                                                        const limits = pg.limits || pg.variants?.[0]?.limits || [];
                                                        const limitArr = Array.isArray(limits) ? limits : Object.entries(limits).map(([k,v]) => ({ limitKey: k, limitValue: v }));
                                                        const match = limitArr.find(l => (l.limitKey || l.key || l.name || '').replace(/_/g, ' ') === key);
                                                        const val = match?.limitValue ?? match?.value;
                                                        const isUnlimited = val === -1;
                                                        return (
                                                            <td key={pg.id} className="p-5 text-center">
                                                                {isUnlimited ? (
                                                                    <CheckCircle2 size={16} className="mx-auto text-emerald-500" />
                                                                ) : (
                                                                    <span className={`text-xs font-black italic ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{val?.toLocaleString() ?? '—'}</span>
                                                                )}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            ));
                                        })()}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Support Section */}
            <div className={`pt-20 border-t flex flex-col md:flex-row items-center justify-between gap-10 ${isDarkMode ? 'border-white/5' : 'border-slate-200'}`}>
                <div className="flex items-center gap-5">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${isDarkMode ? 'bg-white/5 border-white/5 text-slate-600' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                        <Info size={24} />
                    </div>
                    <div>
                        <p className={`text-[10px] font-black uppercase tracking-widest mb-1 leading-none ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Infrastructure Support</p>
                        <p className={`text-xs font-bold max-w-sm uppercase leading-relaxed tracking-wide ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                            Plan migrations and scale adjustments are managed by the administration team to ensure system stability.
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => window.open('mailto:support@smartbiz.io')}
                    className={`flex items-center gap-3 px-8 py-4 border rounded-2xl transition-all font-black uppercase tracking-[0.2em] text-[10px] active:scale-95 ${isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white hover:border-indigo-500/50' : 'bg-white border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-500/30 shadow-sm'}`}
                >
                    <CreditCard size={18} />
                    <span>Contact Authority</span>
                </button>
            </div>

            <CheckoutModal
                isOpen={isCheckoutOpen}
                onClose={() => setIsCheckoutOpen(false)}
                plan={checkoutPlan}
                selectedCycle={checkoutCycle}
            />

        </div>
    );
};

export default OwnerSubscription;
