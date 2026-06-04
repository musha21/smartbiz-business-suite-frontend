import React, { useState } from 'react';
import { useOpenRegister } from '../../hooks/useCashRegister';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getToken } from '../../api/tokenProvider';
import { DollarSign, Unlock, AlertCircle } from 'lucide-react';
import { CircularProgress } from '@mui/material';
import Modal from '../ui/Modal';
import { toast } from 'react-toastify';

function parseJwt(token) {
  try { return JSON.parse(atob(token.split('.')[1])); } catch { return {}; }
}

export default function OpenRegisterModal({ isOpen, onClose }) {
  const { isDarkMode } = useTheme();
  const { user, profile } = useAuth();
  const [openingBalance, setOpeningBalance] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const jwtPayload = parseJwt(getToken() || '');
  const cashierId = user?.id ?? jwtPayload?.userId ?? jwtPayload?.sub;
  const businessId = profile?.id || user?.businessId || jwtPayload?.businessId;

  const openRegisterMutation = useOpenRegister();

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
      toast.success("Register opened successfully!");
      onClose(); // Close the modal on success
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to open register');
    }
  };

  const labelCls = `block text-[9px] font-black uppercase tracking-widest mb-2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`;
  const inputCls = `w-full px-4 py-3 rounded-xl text-sm font-medium outline-none transition-all border ${isDarkMode ? 'bg-white/5 border-white/10 text-white placeholder-slate-600 focus:border-indigo-500/50' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-300 focus:bg-white'}`;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Open Register" maxWidth="max-w-md" dark={isDarkMode}>
      <div className="p-2">
        <p className={`text-xs font-bold uppercase tracking-widest mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          Enter the starting cash balance to begin your shift
        </p>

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

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${isDarkMode ? 'border-white/10 hover:bg-white/5 text-slate-300' : 'border-slate-200 hover:bg-slate-50 text-slate-600'}`}
            >
              Not Now
            </button>
            <button
              type="submit"
              disabled={openRegisterMutation.isPending}
              className="flex-1 h-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-60"
            >
              {openRegisterMutation.isPending
                ? <><CircularProgress size={14} sx={{ color: 'white' }} /> Opening...</>
                : <><Unlock size={14} /> Open Register</>
              }
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
