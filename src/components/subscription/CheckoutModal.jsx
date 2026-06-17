import React, { useState, useRef, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
    CreditCard,
    Calendar,
    ArrowRight,
    Loader2,
    AlertCircle,
    ShieldCheck
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { paymentService } from '../../api/payment.service';
import Modal from '../ui/Modal';
import { toast } from 'react-toastify';

const PAYHERE_CHECKOUT_URL = import.meta.env.VITE_PAYHERE_CHECKOUT_URL || 'https://sandbox.payhere.lk/pay/checkout';

const CheckoutModal = ({ isOpen, onClose, plan, selectedCycle: initialCycle = 'MONTHLY' }) => {
    const { isDarkMode } = useTheme();
    const [selectedCycle, setSelectedCycle] = useState(initialCycle);
    const formRef = useRef(null);

    const currentVariant = plan?.variants?.find(v => v.durationType === selectedCycle) || plan;
    const amount = currentVariant?.monthlyPrice ?? currentVariant?.price ?? 0;
    const hasMonthly = plan?.variants?.some(v => v.durationType === 'MONTHLY');
    const hasYearly = plan?.variants?.some(v => v.durationType === 'YEARLY');
    const yearlyVariant = plan?.variants?.find(v => v.durationType === 'YEARLY');
    const monthlyPrice = plan?.variants?.find(v => v.durationType === 'MONTHLY')?.monthlyPrice ?? plan?.monthlyPrice ?? amount;
    const yearlyPrice = yearlyVariant?.monthlyPrice ?? yearlyVariant?.price;
    const savings = (yearlyPrice && monthlyPrice) ? Math.round(((monthlyPrice * 12) - yearlyPrice) / (monthlyPrice * 12) * 100) : 0;

    const [checkoutData, setCheckoutData] = useState(null);

    const checkoutMutation = useMutation({
        mutationFn: ({ planId, billingCycle }) => paymentService.initiateCheckout(planId, billingCycle),
        onSuccess: (data) => {
            console.log('[PayHere] Checkout response:', data);
            // Handle both wrapped ({success, data}) and direct response formats
            const checkoutPayload = data?.data || (data?.merchantId ? data : null);
            if (checkoutPayload) {
                setCheckoutData(checkoutPayload);
            } else {
                toast.error(data?.message || 'Failed to initiate checkout');
            }
        },
        onError: (err) => {
            console.error('[PayHere] Checkout error:', err);
            toast.error(err?.response?.data?.message || err?.message || 'Failed to initiate checkout');
        }
    });

    useEffect(() => {
        if (checkoutData && formRef.current) {
            // Small delay ensures form is fully in the DOM before submission
            const timer = setTimeout(() => {
                console.log('[PayHere] Auto-submitting form to:', PAYHERE_CHECKOUT_URL);
                console.log('[PayHere] Form fields:', {
                    merchant_id: checkoutData.merchantId,
                    order_id: checkoutData.orderId,
                    amount: checkoutData.amountFormatted ?? checkoutData.amount,
                    hash: checkoutData.hash ? 'present' : 'MISSING',
                });
                formRef.current.submit();
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [checkoutData]);

    useEffect(() => {
        if (isOpen) {
            setSelectedCycle(initialCycle);
            setCheckoutData(null);
        }
    }, [isOpen, initialCycle]);

    const handleConfirm = () => {
        if (!plan?.id) return;
        checkoutMutation.mutate({
            planId: plan.id,
            billingCycle: selectedCycle
        });
    };

    return (
        <>
            <Modal
                isOpen={isOpen && !checkoutData}
                onClose={onClose}
                title="Confirm Upgrade"
                dark={isDarkMode}
                maxWidth="max-w-[520px]"
                footer={
                    <div className="flex flex-col gap-3">
                        <button
                            onClick={handleConfirm}
                            disabled={checkoutMutation.isPending}
                            className="w-full py-5 bg-indigo-600 text-white rounded-[24px] font-black text-xs uppercase tracking-widest hover:bg-indigo-500 shadow-xl shadow-indigo-600/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                        >
                            {checkoutMutation.isPending ? (
                                <Loader2 size={18} className="animate-spin" />
                            ) : (
                                <><CreditCard size={18} /> Proceed to PayHere</>
                            )}
                        </button>
                        <button
                            onClick={onClose}
                            className={`w-full py-4 rounded-[20px] font-black text-[10px] uppercase tracking-widest border transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white' : 'bg-white border-slate-200 text-slate-500 hover:text-indigo-600'}`}
                        >
                            Cancel
                        </button>
                    </div>
                }
            >
                <div className="space-y-8">
                    {/* Plan Summary */}
                    <div className={`p-6 rounded-3xl border space-y-4 ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                                    <ShieldCheck size={20} />
                                </div>
                                <div>
                                    <p className={`text-sm font-black uppercase italic tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{plan?.name}</p>
                                    <p className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{currentVariant?.code || plan?.code}</p>
                                </div>
                            </div>
                            <span className={`text-2xl font-black italic tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                LKR {amount.toLocaleString()}
                            </span>
                        </div>

                        {(hasMonthly && hasYearly) && (
                            <div className={`flex p-1 rounded-2xl ${isDarkMode ? 'bg-white/5 border border-white/5' : 'bg-white border border-slate-100'}`}>
                                <button
                                    onClick={() => setSelectedCycle('MONTHLY')}
                                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                        selectedCycle === 'MONTHLY'
                                            ? isDarkMode
                                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                                : 'bg-indigo-600 text-white shadow-md'
                                            : isDarkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
                                    }`}
                                >
                                    Monthly
                                </button>
                                <button
                                    onClick={() => setSelectedCycle('YEARLY')}
                                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                        selectedCycle === 'YEARLY'
                                            ? isDarkMode
                                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                                : 'bg-indigo-600 text-white shadow-md'
                                            : isDarkMode ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
                                    }`}
                                >
                                    Yearly {savings > 0 && <span className="ml-1 text-emerald-400">(Save {savings}%)</span>}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Billing Summary */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <Calendar size={14} className={isDarkMode ? 'text-slate-600' : 'text-slate-400'} />
                            <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Billing Summary</span>
                        </div>
                        <div className={`space-y-3 p-5 rounded-2xl border ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                            <div className="flex items-center justify-between">
                                <span className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{plan?.name} — {selectedCycle}</span>
                                <span className={`text-sm font-black italic ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>LKR {amount.toLocaleString()}</span>
                            </div>
                            <div className={`h-px ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`} />
                            <div className="flex items-center justify-between">
                                <span className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Total</span>
                                <span className={`text-xl font-black italic tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>LKR {amount.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Info Notice */}
                    <div className={`flex items-start gap-3 p-4 rounded-2xl ${isDarkMode ? 'bg-amber-500/5 border border-amber-500/10' : 'bg-amber-50 border border-amber-100'}`}>
                        <AlertCircle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                        <p className={`text-[10px] font-bold uppercase tracking-wider leading-relaxed ${isDarkMode ? 'text-amber-400/80' : 'text-amber-600/80'}`}>
                            You will be redirected to PayHere to complete the payment. After payment, you will return to SmartBiz automatically.
                        </p>
                    </div>
                </div>
            </Modal>

            {/* Hidden PayHere Form — auto-submitted when checkoutData is ready.
                CRITICAL: Must NOT use display:none (browsers block submission).
                Use off-screen positioning instead. */}
            <form
                ref={formRef}
                method="post"
                action={PAYHERE_CHECKOUT_URL}
                target="_self"
                style={{
                    position: 'absolute',
                    left: '-9999px',
                    top: 0,
                    opacity: 0,
                    pointerEvents: 'none',
                    visibility: checkoutData ? 'visible' : 'hidden'
                }}
            >
                {checkoutData && (
                    <>
                        <input type="hidden" name="merchant_id" value={checkoutData.merchantId} />
                        <input type="hidden" name="return_url" value={checkoutData.returnUrl} />
                        <input type="hidden" name="cancel_url" value={checkoutData.cancelUrl} />
                        <input type="hidden" name="notify_url" value={checkoutData.notifyUrl} />
                        <input type="hidden" name="order_id" value={checkoutData.orderId} />
                        <input type="hidden" name="items" value={checkoutData.itemsDescription} />
                        <input type="hidden" name="currency" value={checkoutData.currency} />
                        <input type="hidden" name="amount" value={checkoutData.amountFormatted ?? checkoutData.amount} />
                        <input type="hidden" name="first_name" value={checkoutData.firstName} />
                        <input type="hidden" name="last_name" value={checkoutData.lastName} />
                        <input type="hidden" name="email" value={checkoutData.email} />
                        <input type="hidden" name="phone" value={checkoutData.phone} />
                        <input type="hidden" name="address" value={checkoutData.address} />
                        <input type="hidden" name="city" value={checkoutData.city} />
                        <input type="hidden" name="country" value={checkoutData.country} />
                        <input type="hidden" name="hash" value={checkoutData.hash} />
                        {checkoutData.customParams && Object.entries(checkoutData.customParams).map(([k, v]) => (
                            <input key={k} type="hidden" name={k} value={v} />
                        ))}
                    </>
                )}
            </form>
        </>
    );
};

export default CheckoutModal;
