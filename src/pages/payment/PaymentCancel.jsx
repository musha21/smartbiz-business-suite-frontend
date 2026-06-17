import React from 'react';
import { useNavigate } from 'react-router-dom';
import { XCircle, ArrowRight, RotateCcw } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const PaymentCancel = () => {
    const { isDarkMode } = useTheme();
    const navigate = useNavigate();

    return (
        <div className={`min-h-screen flex items-center justify-center p-6 ${isDarkMode ? 'bg-[#0c0d10]' : 'bg-slate-50'}`}>
            <div className={`w-full max-w-lg rounded-[40px] border p-10 md:p-14 text-center space-y-8 ${
                isDarkMode
                    ? 'bg-[#15161c] border-white/5'
                    : 'bg-white border-slate-200 shadow-xl shadow-slate-200/50'
            }`}>
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${isDarkMode ? 'bg-rose-500/10' : 'bg-rose-50'}`}>
                    <XCircle size={40} className="text-rose-500" />
                </div>

                <div className="space-y-2">
                    <h1 className={`text-2xl font-black italic uppercase tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        Payment Cancelled
                    </h1>
                    <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        You cancelled or abandoned the payment. No charge was made to your account.
                    </p>
                </div>

                <div className={`p-6 rounded-3xl border text-left ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                    <p className={`text-xs font-bold uppercase tracking-wider leading-relaxed ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        Your current subscription remains unchanged. You can retry the upgrade at any time from the subscription page.
                    </p>
                </div>

                <div className="flex flex-col gap-3">
                    <button
                        onClick={() => navigate('/subscription')}
                        className="w-full py-4 bg-indigo-600 text-white rounded-[20px] font-black text-xs uppercase tracking-widest hover:bg-indigo-500 active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                        <RotateCcw size={16} /> Try Again
                    </button>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className={`w-full py-4 rounded-[20px] font-black text-xs uppercase tracking-widest border transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white' : 'bg-white border-slate-200 text-slate-500 hover:text-indigo-600'}`}
                    >
                        <ArrowRight size={16} className="inline mr-2" /> Back to Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PaymentCancel;
