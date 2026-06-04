import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useCloseRegister, useCurrentSession, useDailyReport } from '../../hooks/useCashRegister';
import { expenseService } from '../../api/expense.service';
import { invoiceService } from '../../api/invoice.service';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useCurrency } from '../../context/CurrencyContext';
import { getToken } from '../../api/tokenProvider';
import { Calculator, DollarSign, Lock, XCircle, AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { CircularProgress } from '@mui/material';
import { toast } from 'react-toastify';

function parseJwt(token) {
  try { return JSON.parse(atob(token.split('.')[1])); } catch { return {}; }
}

export function CloseRegister() {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const { formatCurrency } = useCurrency();
  const { user, profile } = useAuth();
  const [actualCash, setActualCash] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  const jwtPayload = parseJwt(getToken() || '');
  const businessId = profile?.id || user?.businessId || jwtPayload?.businessId;

  const { data: currentSessionData, isLoading: sessionLoading } = useCurrentSession(businessId);
  const currentSession = currentSessionData?.data;

  const { data: reportData } = useDailyReport(currentSession?.id);

  // Fetch expenses linked to this session
  const { data: sessionExpenses = [] } = useQuery({
    queryKey: ['sessionExpenses', currentSession?.id],
    queryFn: () => expenseService.getExpensesBySessionId(currentSession?.id),
    enabled: !!currentSession?.id,
  });

  // Fetch invoices linked to this session
  const { data: sessionInvoices = [] } = useQuery({
    queryKey: ['sessionInvoices', currentSession?.id],
    queryFn: () => invoiceService.getInvoicesBySessionId(currentSession?.id),
    enabled: !!currentSession?.id,
  });

  // Calculate actual expenses total from linked expenses
  const expensesTotal = sessionExpenses?.reduce((sum, exp) => sum + (exp.amount || 0), 0) || 0;

  const closeRegisterMutation = useCloseRegister();

  const openingBalance = currentSession?.openingBalance || 0;
  
  // Calculate sales total from linked invoices, fallback to current session's cashSales if invoices list empty
  const salesTotal = sessionInvoices.length > 0
    ? sessionInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0)
    : (currentSession?.cashSales || 0);

  const expectedCash = openingBalance + salesTotal - expensesTotal;
  const actualCashValue = parseFloat(actualCash) || 0;
  const variance = actualCashValue - expectedCash;

  const handleCloseRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!actualCash || actualCashValue < 0) {
      setError('Please enter a valid actual cash amount');
      return;
    }

    if (variance !== 0 && !showConfirmation) {
      setShowConfirmation(true);
      return;
    }

    try {
      await closeRegisterMutation.mutateAsync({
        sessionId: currentSession.id,
        data: { actualCash: actualCashValue, notes },
      });
      toast.success('Register closed successfully! Viewing session report...');
      navigate('/pos/report/' + currentSession.id);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to close register');
      toast.error(err.response?.data?.message || 'Failed to close register');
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
          Loading session...
        </p>
      </div>
    );
  }

  if (!currentSession) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isDarkMode ? 'bg-rose-500/10' : 'bg-rose-50'}`}>
            <XCircle size={20} className="text-rose-500" />
          </div>
          <div>
            <h1 className={`text-2xl font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>No Open Register</h1>
            <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>There is no active session to close</p>
          </div>
        </div>
        <div className={card}>
          <p className={`text-sm mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            You need to open a register session before you can close it.
          </p>
          <button
            onClick={() => navigate('/pos/open')}
            className="h-11 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20"
          >
            Open Register
          </button>
        </div>
      </div>
    );
  }

  const summaryRows = [
    { label: 'Opening Balance', value: formatCurrency(currentSession.openingBalance), color: '' },
    { label: 'Cash Sales', value: `+ ${formatCurrency(salesTotal)}`, color: 'text-emerald-500' },
    { label: 'Card Sales', value: formatCurrency(currentSession.cardSales || 0), color: '' },
    { label: 'Total Expenses', value: formatCurrency(expensesTotal), color: 'text-rose-500' },
  ];

  const varianceColor = variance === 0 ? 'text-emerald-500' : variance > 0 ? 'text-amber-500' : 'text-rose-500';
  const varianceBg = variance === 0
    ? (isDarkMode ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200')
    : variance > 0
      ? (isDarkMode ? 'bg-amber-500/10 border-amber-500/20' : 'bg-amber-50 border-amber-200')
      : (isDarkMode ? 'bg-rose-500/10 border-rose-500/20' : 'bg-rose-50 border-rose-200');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isDarkMode ? 'bg-rose-500/10' : 'bg-rose-50'}`}>
          <Lock size={20} className="text-rose-500" />
        </div>
        <div>
          <h1 className={`text-2xl font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Close Register</h1>
          <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Count your drawer and submit the closing balance</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Session Summary */}
        <div className={card}>
          <p className={`${labelCls} mb-4`}>Session Summary</p>
          <div className="space-y-2">
            {summaryRows.map(({ label, value, color }) => (
              <div key={label} className={`flex justify-between items-center py-2.5 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                <span className={`text-xs font-bold uppercase tracking-wide ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>{label}</span>
                <span className={`text-sm font-black ${color || (isDarkMode ? 'text-white' : 'text-slate-900')}`}>{value}</span>
              </div>
            ))}
            <div className={`flex justify-between items-center py-3 px-4 rounded-2xl mt-2 ${isDarkMode ? 'bg-indigo-500/10 border border-indigo-500/20' : 'bg-indigo-50 border border-indigo-200'}`}>
              <span className="text-xs font-black uppercase tracking-wide text-indigo-500">Expected Cash</span>
              <span className="text-base font-black text-indigo-500">{formatCurrency(expectedCash)}</span>
            </div>
          </div>
        </div>

        {/* Close Form */}
        <div className={card}>
          <p className={`${labelCls} mb-4 flex items-center gap-2`}><Calculator size={12} /> Count Cash</p>

          {error && (
            <div className={`flex items-center gap-3 p-4 rounded-2xl border mb-4 ${isDarkMode ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
              <AlertCircle size={14} />
              <p className="text-xs font-bold">{error}</p>
            </div>
          )}

          <form onSubmit={handleCloseRegister} className="space-y-4">
            <div>
              <label className={labelCls}>Actual Cash in Drawer <span className="text-rose-500">*</span></label>
              <div className="relative">
                <DollarSign size={15} className={`absolute left-4 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={actualCash}
                  onChange={(e) => { setActualCash(e.target.value); setShowConfirmation(false); }}
                  className={`${inputCls} pl-10`}
                  required
                />
              </div>
              <p className={`text-[10px] font-bold uppercase tracking-widest mt-1.5 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                Count all cash in the drawer and enter the total
              </p>
            </div>

            {/* Variance */}
            {actualCash && (
              <div className={`p-4 rounded-2xl border ${varianceBg}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-black uppercase tracking-widest ${varianceColor}`}>
                    {variance === 0 ? 'Balanced ✓' : variance > 0 ? 'Overage' : 'Shortage'}
                  </span>
                  <span className={`text-base font-black ${varianceColor}`}>
                    {variance >= 0 ? '+' : ''}{formatCurrency(variance)}
                  </span>
                </div>
                {variance !== 0 && (
                  <p className={`text-[10px] font-bold mt-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                    {variance > 0 ? 'More cash than expected — double-check your count.' : 'Less cash than expected — check for missing transactions.'}
                  </p>
                )}
              </div>
            )}

            {/* Session Expenses */}
            {sessionExpenses.length > 0 && (
              <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                    Session Expenses ({sessionExpenses.length})
                  </span>
                  <span className={`text-sm font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {formatCurrency(expensesTotal)}
                  </span>
                </div>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {sessionExpenses.map((expense) => (
                    <div key={expense.id} className={`flex items-center justify-between p-2 rounded-lg ${isDarkMode ? 'bg-white/5' : 'bg-white'}`}>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {expense.category}
                        </span>
                        {expense.note && (
                          <span className={`text-[10px] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                            - {expense.note}
                          </span>
                        )}
                      </div>
                      <span className={`text-xs font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        {formatCurrency(expense.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Session Invoices */}
            {sessionInvoices.length > 0 && (
              <div className={`p-4 rounded-2xl border mt-4 ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                    Session Sales ({sessionInvoices.length})
                  </span>
                  <span className={`text-sm font-black text-emerald-500`}>
                    {formatCurrency(salesTotal)}
                  </span>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {sessionInvoices.map((inv) => (
                    <div key={inv.id} className={`flex items-center justify-between p-2 rounded-lg ${isDarkMode ? 'bg-white/5' : 'bg-white'}`}>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {inv.invoiceNumber}
                        </span>
                        <span className={`text-[10px] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                          - {inv.customerName || 'Walk-in'}
                        </span>
                      </div>
                      <span className={`text-xs font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        {formatCurrency(inv.totalAmount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className={labelCls}>Closing Notes (Optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any notes about the closing..."
                rows={3}
                className={`${inputCls} resize-none`}
              />
            </div>

            {showConfirmation && variance !== 0 && (
              <div className={`flex items-start gap-3 p-4 rounded-2xl border ${isDarkMode ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>
                <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
                <p className="text-xs font-bold">
                  Variance of {formatCurrency(Math.abs(variance))} detected. Click "Confirm Close" to proceed anyway.
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className={`flex-1 h-11 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${isDarkMode ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={closeRegisterMutation.isPending}
                className="flex-1 h-11 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-lg shadow-rose-600/20 disabled:opacity-60"
              >
                {closeRegisterMutation.isPending
                  ? <><CircularProgress size={13} sx={{ color: 'white' }} /> Closing...</>
                  : <><Lock size={13} /> {showConfirmation && variance !== 0 ? 'Confirm Close' : 'Close Register'}</>
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
