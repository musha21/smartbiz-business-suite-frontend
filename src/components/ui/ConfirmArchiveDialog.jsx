import React from 'react';
import { Archive } from 'lucide-react';
import { CircularProgress } from '@mui/material';
import Modal from './Modal';

/**
 * Reusable confirmation dialog for Archive operations.
 *
 * Props:
 *  - isOpen        {boolean}   Whether the dialog is visible
 *  - onClose       {function}  Called when the user presses Cancel / closes the dialog
 *  - onConfirm     {function}  Called when the user presses the Confirm Archive button
 *  - isPending     {boolean}   Shows a spinner on the confirm button while the request is in flight
 *  - entityName    {string}    Entity type label, e.g. "Customer", "Supplier"
 *  - entityLabel   {string}    The specific record identifier, e.g. "John Doe"
 *  - dark          {boolean}   Dark-mode flag
 */
const ConfirmArchiveDialog = ({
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
            title={`Archive ${entityName}${entityLabel ? `: ${entityLabel}` : ''}`}
            dark={dark}
            onSubmit={handleSubmit}
            footer={
                <div className="flex flex-col gap-3 w-full">
                    <button
                        type="submit"
                        disabled={isPending}
                        className="bg-amber-500 text-white py-5 rounded-[24px] font-black text-xs uppercase tracking-widest hover:bg-amber-400 transition-all shadow-xl shadow-amber-500/20 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                    >
                        {isPending
                            ? <CircularProgress size={16} color="inherit" />
                            : <Archive size={16} />
                        }
                        {isPending ? 'Archiving...' : `Archive ${entityName}`}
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
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto border-2 relative ${dark ? 'bg-amber-500/10 border-amber-500/20' : 'bg-amber-50 border-amber-100'}`}>
                    <Archive size={40} className="text-amber-500" />
                    <div className={`absolute inset-0 blur-2xl opacity-10 ${dark ? 'bg-amber-500' : 'bg-amber-200'} rounded-full`} />
                </div>

                {/* Copy */}
                <div className="space-y-3">
                    <p className={`font-black uppercase italic text-xl tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
                        Move to Archive?
                    </p>
                    {entityLabel && (
                        <p className={`text-[11px] font-black uppercase tracking-widest ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                            {entityName}: <span className="text-amber-400">{entityLabel}</span>
                        </p>
                    )}
                    <p className={`text-xs font-bold uppercase tracking-widest leading-relaxed max-w-xs mx-auto ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                        Are you sure you want to archive {entityLabel}? They can be restored later from the Archived section.
                    </p>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmArchiveDialog;
