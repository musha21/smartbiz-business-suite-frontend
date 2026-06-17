import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDailyReport, useSessionTransactions } from '../../hooks/useCashRegister';
import { useTheme } from '../../context/ThemeContext';
import { useCurrency } from '../../context/CurrencyContext';
import { ArrowLeft, Printer, Download, XCircle, DollarSign, Receipt, FileText, AlertCircle } from 'lucide-react';
import { CircularProgress } from '@mui/material';

export function RegisterReport() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const { formatCurrency } = useCurrency();

  const { data: reportData, isLoading: reportLoading, isFetching: reportFetching } = useDailyReport(sessionId);
  const { data: transactionsData } = useSessionTransactions(sessionId);

  // Handle ApiResponse<DailyReportResponse> structure: reportData?.data?.data
  // Also handle case where reportData is the report directly
  const report = reportData?.data?.data || reportData?.data || reportData;
  const transactions = transactionsData?.data?.data || transactionsData?.data || transactionsData || [];
  const expenses = transactions.filter(t => t.type === 'EXPENSE');

  // Debug logging
  useEffect(() => {
    console.log('[POS RegisterReport] reportData:', reportData);
    console.log('[POS RegisterReport] Parsed report:', report);
    console.log('[POS RegisterReport] transactionsData:', transactionsData);
    console.log('[POS RegisterReport] Parsed transactions:', transactions);
  }, [reportData, report, transactionsData, transactions]);

  const handlePrint = () => window.print();

  const handleExport = () => {
    if (!report) return;
    const csvContent = [
      ['Daily Register Report'],
      ['Session ID', report.sessionId],
      ['Cashier ID', report.cashierId],
      ['Open Time', new Date(report.openTime).toLocaleString()],
      ['Close Time', report.closeTime ? new Date(report.closeTime).toLocaleString() : 'N/A'],
      '',
      'Cash Flow Summary',
      ['Opening Balance', report.openingBalance?.toFixed(2)],
      ['Cash Sales', report.cashSales?.toFixed(2)],
      ['Card Sales', report.cardSales?.toFixed(2)],
      ['Total Sales', report.totalSales?.toFixed(2)],
      ['Total Expenses', report.totalExpenses?.toFixed(2)],
      ['Expected Cash', report.expectedCash?.toFixed(2)],
      ['Actual Cash', report.actualCash?.toFixed(2)],
      ['Variance', report.variance?.toFixed(2)],
      '',
      'Expenses Detail',
      ['Description', 'Category', 'Amount'],
      ...expenses.map(e => [e.description, e.category, e.amount?.toFixed(2)]),
    ].map(row => Array.isArray(row) ? row.join(',') : row).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `register-report-${sessionId}-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const card = `rounded-[28px] border p-6 ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200 shadow-sm'}`;
  const labelCls = `text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`;

  if (reportLoading || (!report && reportFetching)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <CircularProgress sx={{ color: '#6366f1' }} />
        <p className={`text-[10px] font-black uppercase tracking-[0.2em] animate-pulse ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
          Loading report...
        </p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isDarkMode ? 'bg-rose-500/10' : 'bg-rose-50'}`}>
            <XCircle size={20} className="text-rose-500" />
          </div>
          <div>
            <h1 className={`text-2xl font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Report Not Found</h1>
            <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Could not load the register report</p>
          </div>
        </div>
        <div className={card}>
          <div className={`flex items-start gap-3 p-4 rounded-2xl border mb-4 ${isDarkMode ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-bold mb-1">Debug Info</p>
              <p className="text-[10px] opacity-80">reportData: {JSON.stringify(reportData)}</p>
              <p className="text-[10px] opacity-80">sessionId: {sessionId}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className={`h-11 px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${isDarkMode ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'}`}
            >
              Dashboard
            </button>
            <button
              onClick={() => window.location.reload()}
              className="h-11 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isBalanced = report.variance === 0 || Math.abs(report.variance) < 0.01;
  const varianceColor = isBalanced ? 'text-emerald-500' : report.variance > 0 ? 'text-amber-500' : 'text-rose-500';
  const varianceBg = isBalanced
    ? (isDarkMode ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200')
    : report.variance > 0
      ? (isDarkMode ? 'bg-amber-500/10 border-amber-500/20' : 'bg-amber-50 border-amber-200')
      : (isDarkMode ? 'bg-rose-500/10 border-rose-500/20' : 'bg-rose-50 border-rose-200');

  const cashFlowRows = [
    { label: 'Opening Balance', value: formatCurrency(report.openingBalance), color: '' },
    { label: 'Cash Sales', value: `+ ${formatCurrency(report.cashSales || 0)}`, color: 'text-emerald-500' },
    { label: 'Card Sales', value: formatCurrency(report.cardSales || 0), color: '' },
    { label: 'Other Sales', value: formatCurrency(report.otherSales || 0), color: '' },
    { label: 'Total Sales', value: formatCurrency(report.totalSales || 0), color: 'text-emerald-500' },
    { label: 'Total Expenses', value: `− ${formatCurrency(report.totalExpenses || 0)}`, color: 'text-rose-500' },
    { label: 'Actual Cash', value: formatCurrency(report.actualCash || 0), color: '' },
  ];

  return (
    <div className="space-y-6 print:space-y-4">
      {/* Header Actions */}
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}>
            <FileText size={20} className="text-indigo-500" />
          </div>
          <div>
            <h1 className={`text-2xl font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Register Report</h1>
            <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              Session #{report.sessionId} · {new Date(report.openTime).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/dashboard')}
            className={`h-10 px-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 transition-all ${isDarkMode ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'}`}
          >
            <ArrowLeft size={13} /> Dashboard
          </button>
          <button
            onClick={handleExport}
            className={`h-10 px-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 transition-all ${isDarkMode ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'}`}
          >
            <Download size={13} /> CSV
          </button>
          <button
            onClick={handlePrint}
            className="h-10 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/20"
          >
            <Printer size={13} /> Print
          </button>
          <button
            onClick={() => navigate('/pos/open')}
            className={`h-10 px-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 transition-all ${isDarkMode ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20' : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'}`}
          >
            Open New Session
          </button>
          <button
            onClick={() => navigate('/reports/register')}
            className={`h-10 px-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 transition-all ${isDarkMode ? 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20' : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'}`}
          >
            View All Reports
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Session Info */}
        <div className={card}>
          <p className={`${labelCls} block mb-4`}>Session Info</p>
          <div className="space-y-3">
            {[
              { label: 'Cashier ID', value: report.cashierId },
              { label: 'Status', value: report.status },
              { label: 'Open Time', value: new Date(report.openTime).toLocaleString() },
              { label: 'Close Time', value: report.closeTime ? new Date(report.closeTime).toLocaleString() : 'Still Open' },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className={labelCls}>{label}</p>
                <p className={`text-xs font-black mt-0.5 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{value}</p>
              </div>
            ))}
          </div>

          {/* Summary Stats */}
          <div className={`mt-6 pt-4 border-t ${isDarkMode ? 'border-white/5' : 'border-slate-100'} grid grid-cols-2 gap-3`}>
            {[
              { label: 'Cash Txns', value: report.cashTransactionCount ?? '—', color: 'text-indigo-500' },
              { label: 'Expenses', value: report.expenseCount ?? expenses.length, color: 'text-rose-500' },
            ].map(({ label, value, color }) => (
              <div key={label} className={`rounded-2xl p-3 border text-center ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                <p className={`text-lg font-black ${color}`}>{value}</p>
                <p className={labelCls}>{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Cash Flow */}
        <div className={`lg:col-span-2 ${card}`}>
          <div className={`${labelCls} block mb-4 flex items-center gap-2`}><DollarSign size={11} /> Cash Flow Summary</div>
          <div className="space-y-1">
            {cashFlowRows.map(({ label, value, color }) => (
              <div key={label} className={`flex justify-between items-center py-2.5 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                <span className={labelCls}>{label}</span>
                <span className={`text-xs font-black ${color || (isDarkMode ? 'text-white' : 'text-slate-900')}`}>{value}</span>
              </div>
            ))}

            {/* Expected + Variance */}
            <div className={`flex justify-between items-center py-3 px-4 rounded-2xl mt-3 border ${isDarkMode ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-indigo-50 border-indigo-200'}`}>
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">Expected Cash</span>
              <span className="text-sm font-black text-indigo-500">{formatCurrency(report.expectedCash)}</span>
            </div>
            <div className={`flex justify-between items-center py-3 px-4 rounded-2xl border ${varianceBg}`}>
              <span className={`text-[10px] font-black uppercase tracking-widest ${varianceColor}`}>
                {isBalanced ? 'Balanced ✓' : report.variance > 0 ? 'Overage' : 'Shortage'}
              </span>
              <span className={`text-sm font-black ${varianceColor}`}>
                {report.variance >= 0 ? '+' : ''}{formatCurrency(report.variance || 0)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Expenses Table */}
      {expenses.length > 0 && (
        <div className={card}>
          <div className={`${labelCls} block mb-4 flex items-center gap-2`}><Receipt size={11} /> Expenses Detail</div>
          <div className={`rounded-2xl overflow-hidden border ${isDarkMode ? 'border-white/5' : 'border-slate-200'}`}>
            <table className="w-full">
              <thead>
                <tr className={`${isDarkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                  <th className={`px-4 py-3 text-left ${labelCls}`}>Description</th>
                  <th className={`px-4 py-3 text-left ${labelCls}`}>Category</th>
                  <th className={`px-4 py-3 text-right ${labelCls}`}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.id} className={`border-t ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                    <td className={`px-4 py-3 text-xs font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                      {expense.description}
                      {expense.referenceNumber && (
                        <span className={`block text-[10px] font-bold ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                          #{expense.referenceNumber}
                        </span>
                      )}
                    </td>
                    <td className={`px-4 py-3 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                      {expense.category}
                    </td>
                    <td className="px-4 py-3 text-xs font-black text-rose-500 text-right">
                      − {formatCurrency(expense.amount)}
                    </td>
                  </tr>
                ))}
                <tr className={`border-t-2 ${isDarkMode ? 'border-white/10 bg-white/[0.02]' : 'border-slate-200 bg-slate-50'}`}>
                  <td className={`px-4 py-3 text-xs font-black uppercase tracking-wide ${isDarkMode ? 'text-white' : 'text-slate-900'}`} colSpan={2}>
                    Total Expenses
                  </td>
                  <td className="px-4 py-3 text-sm font-black text-rose-500 text-right">
                    − {formatCurrency(report.totalExpenses)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
