import React from 'react';
import { Trash2 } from 'lucide-react';
import { CircularProgress } from '@mui/material';
import Modal from './Modal';

/**
 * Reusable confirmation dialog for soft-delete operations.
 *
 * Props:
 *  - isOpen        {boolean}   Whether the dialog is visible
 *  - onClose       {function}  Called when the user presses Cancel / closes the dialog
 *  - onConfirm     {function}  Called when the user presses the destructive Confirm button
 *  - isPending     {boolean}   Shows a spinner on the confirm button while the request is in flight
 *  - entityName    {string}    Entity type label, e.g. "Customer", "Invoice", "Supplier"
 *  - entityLabel   {string}    The specific record identifier, e.g. "Acme Corp" or "#INV-0042"
 *  - dark          {boolean}   Dark-mode flag forwarded from ThemeContext
 */
const ConfirmDeleteDialog = ({
    isOpen,
    onClose,
    onConfirm,
    isPending = false,
    entityName = 'Item',
    entityLabel = '',
    dark = false,
}) => {
    const handleSubmit = (e) => {
        e?.preventDefault?.();
        onConfirm();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Delete ${entityName}${entityLabel ? `: ${entityLabel}` : ''}`}
            dark={dark}
            onSubmit={handleSubmit}
            footer={
                <div className="flex flex-col gap-3 w-full">
                    <button
                        type="submit"
                        disabled={isPending}
                        className="bg-rose-600 text-white py-5 rounded-[24px] font-black text-xs uppercase tracking-widest hover:bg-rose-500 transition-all shadow-xl shadow-rose-600/20 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                    >
                        {isPending
                            ? <CircularProgress size={16} color="inherit" />
                            : <Trash2 size={16} />
                        }
                        {isPending ? 'Deleting...' : `Delete ${entityName}`}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isPending}
                        className={`font-black text-[10px] uppercase tracking-widest py-3 transition-colors ${dark ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        Cancel
                    </button>
                </div>
            }
        >
            {/* Icon */}
            <div className="text-center py-6 space-y-6">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto border-2 relative ${dark ? 'bg-rose-500/10 border-rose-500/20' : 'bg-rose-50 border-rose-100'}`}>
                    <Trash2 size={40} className="text-rose-500" />
                    <div className={`absolute inset-0 blur-2xl opacity-10 ${dark ? 'bg-rose-500' : 'bg-rose-200'} rounded-full`} />
                </div>

                {/* Copy */}
                <div className="space-y-3">
                    <p className={`font-black uppercase italic text-xl tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
                        Are you sure?
                    </p>
                    {entityLabel && (
                        <p className={`text-[11px] font-black uppercase tracking-widest ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                            {entityName}: <span className="text-rose-400">{entityLabel}</span>
                        </p>
                    )}
                    <p className={`text-xs font-bold uppercase tracking-widest leading-relaxed max-w-xs mx-auto ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                        This action cannot be undone. The record will be permanently removed from your account.
                    </p>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmDeleteDialog;
