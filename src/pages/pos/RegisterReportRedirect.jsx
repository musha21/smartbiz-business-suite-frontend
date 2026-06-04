import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSessionHistory, useCurrentSession } from '../../hooks/useCashRegister';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getToken } from '../../api/tokenProvider';
import { CircularProgress } from '@mui/material';
import { Receipt, Unlock } from 'lucide-react';

function parseJwt(token) {
  try { return JSON.parse(atob(token.split('.')[1])); } catch { return {}; }
}

export function RegisterReportRedirect() {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const { user, profile } = useAuth();

  const jwtPayload = parseJwt(getToken() || '');
  const businessId = profile?.id || user?.businessId || jwtPayload?.businessId;

  const { data: currentSessionData, isLoading: sessionLoading } = useCurrentSession(businessId);
  const { data: historyData, isLoading: historyLoading } = useSessionHistory(businessId, 0, 1);

  const currentSession = currentSessionData?.data;
  const sessions = historyData?.data?.content || historyData?.data || [];
  const latestClosed = Array.isArray(sessions) ? sessions[0] : null;

  useEffect(() => {
    if (sessionLoading || historyLoading) return;

    if (latestClosed?.id) {
      navigate(`/pos/report/${latestClosed.id}`, { replace: true });
    }
  }, [sessionLoading, historyLoading, latestClosed, navigate]);

  const isLoading = sessionLoading || historyLoading || latestClosed?.id;

  const card = `rounded-[28px] border p-8 ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200 shadow-sm'}`;
  const labelCls = `text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <CircularProgress sx={{ color: '#6366f1' }} />
        <p className={`text-[10px] font-black uppercase tracking-[0.2em] animate-pulse ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
          Loading latest report...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}>
          <Receipt size={20} className="text-indigo-500" />
        </div>
        <div>
          <h1 className={`text-2xl font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Register Report</h1>
          <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>No closed sessions found</p>
        </div>
      </div>

      <div className={card}>
        <div className="text-center py-6">
          <Receipt size={40} className={`mx-auto mb-4 ${isDarkMode ? 'text-slate-700' : 'text-slate-300'}`} />
          <p className={`text-sm font-black mb-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>No Reports Yet</p>
          <p className={`text-xs font-bold mb-6 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            Open and close a register session to generate a report.
          </p>
          <div className="flex justify-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className={`h-11 px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${isDarkMode ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'}`}
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate('/pos/open')}
              className="h-11 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/20"
            >
              <Unlock size={14} /> Open Register
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
