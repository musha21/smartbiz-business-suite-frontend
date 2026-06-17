import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOpenRegister, useCurrentSession } from '../../hooks/useCashRegister';
import { useExpenses } from '../../hooks/useExpenses';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useCurrency } from '../../context/CurrencyContext';
import { getToken } from '../../api/tokenProvider';
import { Store, DollarSign, User, Clock, Unlock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { CircularProgress } from '@mui/material';
import ExpenseModal from '../../components/expenses/ExpenseModal';

function parseJwt(token) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return {};
  }
}

export function OpenRegister() {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const { formatCurrency } = useCurrency();
  const { user, profile } = useAuth();
  const [openingBalance, setOpeningBalance] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  const jwtPayload = parseJwt(getToken() || '');
  const cashierId = user?.id ?? jwtPayload?.userId ?? jwtPayload?.sub;
  const businessId = profile?.id || user?.businessId || jwtPayload?.businessId;

  const { data: currentSessionData, isLoading: sessionLoading } = useCurrentSession(businessId);
  const { data: expensesData } = useExpenses();
  const openRegisterMutation = useOpenRegister();

  const currentSession = currentSessionData?.data;

  const handleOpenRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!openingBalance || parseFloat(openingBalance) < 0) {
      setError('Please enter a valid opening balance');
      return;
    }

    try {
      await openRegisterMutation.mutateAsync({
        businessId,
        cashierId,
        openingBalance: parseFloat(openingBalance),
        notes,
      });
      navigate('/pos/close');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to open register');
    }
  };

  const card = `rounded-[28px] border p-6 ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200 shadow-sm'}`;
  const labelCls = `block text-[9px] font-black uppercase tracking-widest mb-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`;
  const inputCls = `w-full px-4 py-3 rounded-xl text-sm font-medium outline-none transition-all border ${isDarkMode ? 'bg-white/5 border-white/10 text-white placeholder-slate-600 focus:border-indigo-500/50' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-300 focus:bg-white'}`;

  if (sessionLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <CircularProgress sx={{ color: '#6366f1' }} />
        <p className={`text-[10px] font-black uppercase tracking-[0.2em] animate-pulse ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
          Checking register status...
        </p>
      </div>
    );
  }

  // Already open session
  if (currentSession) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-50'}`}>
            <CheckCircle2 size={20} className="text-emerald-500" />
          </div>
          <div>
            <h1 className={`text-2xl font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              Register Already Open
            </h1>
            <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              An active session is running
            </p>
          </div>
        </div>

        <div className={card}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Opened At', value: new Date(currentSession.openTime).toLocaleString() },
              { label: 'Opening Balance', value: formatCurrency(currentSession.openingBalance) },
              { label: 'Expected Cash', value: formatCurrency(currentSession.expectedCash) },
            ].map(({ label, value }) => (
              <div key={label} className={`rounded-2xl p-4 border ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                <p className={labelCls}>{label}</p>
                <p className={`text-sm font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{value}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => navigate('/pos/close')}
              className="flex-1 h-11 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20"
            >
              Go to Close Register
            </button>
            <button
              onClick={() => setIsExpenseModalOpen(true)}
              className={`flex-1 h-11 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${isDarkMode ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'}`}
            >
              Add Expenses
            </button>

            <ExpenseModal
              isOpen={isExpenseModalOpen}
              onClose={() => setIsExpenseModalOpen(false)}
              sessionId={currentSession?.id}
              existingExpenses={expensesData || []}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}>
          <Unlock size={20} className="text-indigo-500" />
        </div>
        <div>
          <h1 className={`text-2xl font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            Open Register
          </h1>
          <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            Enter the starting cash balance to begin your shift
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className={`lg:col-span-2 ${card}`}>
          {error && (
            <div className={`flex items-center gap-3 p-4 rounded-2xl border mb-6 ${isDarkMode ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
              <AlertCircle size={16} />
              <p className="text-xs font-bold">{error}</p>
            </div>
          )}

          <form onSubmit={handleOpenRegister} className="space-y-5">
            <div>
              <label className={labelCls}>Opening Balance <span className="text-rose-500">*</span></label>
              <div className="relative">
                <DollarSign size={15} className={`absolute left-4 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(e.target.value)}
                  className={`${inputCls} pl-10`}
                  required
                />
              </div>
              <p className={`text-[10px] font-bold uppercase tracking-widest mt-1.5 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                Enter the amount of cash currently in the drawer
              </p>
            </div>

            <div>
              <label className={labelCls}>Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any notes about the opening balance..."
                rows={3}
                className={`${inputCls} resize-none`}
              />
            </div>

            <button
              type="submit"
              disabled={openRegisterMutation.isPending}
              className="w-full h-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-60"
            >
              {openRegisterMutation.isPending
                ? <><CircularProgress size={14} sx={{ color: 'white' }} /> Opening...</>
                : <><Unlock size={14} /> Open Register</>
              }
            </button>
          </form>
        </div>

        {/* Session Info Card */}
        <div className="space-y-4">
          <div className={card}>
            <p className={labelCls}>Cashier</p>
            <div className="flex items-center gap-3 mt-2">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black text-sm">
                {(user?.username || user?.name || 'U')[0].toUpperCase()}
              </div>
              <div>
                <p className={`text-sm font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {user?.username || user?.name || 'Unknown'}
                </p>
                <p className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                  {user?.role || 'Staff'}
                </p>
              </div>
            </div>
          </div>

          <div className={card}>
            <p className={labelCls}>Open Time</p>
            <div className="flex items-center gap-2 mt-2">
              <Clock size={14} className="text-indigo-500" />
              <p className={`text-sm font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {new Date().toLocaleTimeString()}
              </p>
            </div>
            <p className={`text-[10px] font-bold mt-1 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
              {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
