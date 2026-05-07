import React, { useState } from 'react';
import { Rows3, Rows4, Trash2, Archive, Download, ChevronDown } from 'lucide-react';
import EmptyState from './EmptyState';

const DataTable = ({ columns, data, emptyMessage = 'No data available', actions, dark = false, selectable = false, onBulkAction, emptyIcon = 'default', emptyTitle, emptyAction, emptyActionLabel, emptyActionPath }) => {
    const [dense, setDense] = useState(false);
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [showBulkMenu, setShowBulkMenu] = useState(false);

    const toggleSelect = (id) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const selectAll = () => {
        if (!data) return;
        if (selectedIds.size === data.length) setSelectedIds(new Set());
        else setSelectedIds(new Set(data.map(d => d.id)));
    };

    const clearSelection = () => setSelectedIds(new Set());

    const handleBulk = (type) => {
        onBulkAction?.(type, Array.from(selectedIds));
        clearSelection();
        setShowBulkMenu(false);
    };

    const hasSelection = selectedIds.size > 0;
    const rowPad = dense ? 'px-6 py-3' : 'px-8 py-5';
    const textSize = dense ? 'text-xs' : 'text-sm';

    return (
        <div className={`${dark ? 'bg-[#15161c] border border-white/5 rounded-[32px]' : 'bg-white rounded-2xl border border-slate-100'} shadow-xl overflow-hidden`}>
            {/* Toolbar */}
            <div className={`flex items-center justify-between px-6 py-3 border-b ${dark ? 'border-white/5' : 'border-slate-100'}`}>
                <div className="flex items-center gap-3">
                    {selectable && (
                        <button
                            onClick={selectAll}
                            className={`w-5 h-5 rounded border flex items-center justify-center text-[10px] font-black transition-colors ${
                                hasSelection
                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                    : (dark ? 'border-white/20 hover:border-white/40' : 'border-slate-300 hover:border-slate-400')
                            }`}
                        >
                            {hasSelection && (selectedIds.size === data?.length ? '✓' : '−')}
                        </button>
                    )}
                    {hasSelection && (
                        <div className="flex items-center gap-2 relative">
                            <span className={`text-[10px] font-black uppercase tracking-widest ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                {selectedIds.size} selected
                            </span>
                            <button
                                onClick={() => setShowBulkMenu(!showBulkMenu)}
                                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-colors ${
                                    dark ? 'border-white/10 text-slate-400 hover:bg-white/5' : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                                }`}
                            >
                                Actions <ChevronDown size={12} />
                            </button>
                            {showBulkMenu && (
                                <div className={`absolute top-full left-0 mt-1 w-40 rounded-xl shadow-lg border z-20 overflow-hidden ${dark ? 'bg-[#1a1b24] border-white/10' : 'bg-white border-slate-200'}`}>
                                    <button onClick={() => handleBulk('archive')} className={`w-full flex items-center gap-2 px-4 py-2.5 text-[11px] font-bold transition-colors ${dark ? 'hover:bg-white/5 text-slate-300' : 'hover:bg-slate-50 text-slate-700'}`}>
                                        <Archive size={14} /> Archive
                                    </button>
                                    <button onClick={() => handleBulk('export')} className={`w-full flex items-center gap-2 px-4 py-2.5 text-[11px] font-bold transition-colors ${dark ? 'hover:bg-white/5 text-slate-300' : 'hover:bg-slate-50 text-slate-700'}`}>
                                        <Download size={14} /> Export CSV
                                    </button>
                                    <button onClick={() => handleBulk('delete')} className={`w-full flex items-center gap-2 px-4 py-2.5 text-[11px] font-bold transition-colors text-rose-500 ${dark ? 'hover:bg-rose-500/10' : 'hover:bg-rose-50'}`}>
                                        <Trash2 size={14} /> Delete
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <button
                    onClick={() => setDense(!dense)}
                    className={`flex items-center gap-1.5 p-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors ${
                        dark ? 'text-slate-500 hover:text-white hover:bg-white/5' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                    title={dense ? 'Comfortable rows' : 'Compact rows'}
                >
                    {dense ? <Rows3 size={16} /> : <Rows4 size={16} />}
                    <span className="hidden sm:inline">{dense ? 'Compact' : 'Comfortable'}</span>
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className={`${dark ? 'border-b border-white/5' : 'bg-slate-50 border-b border-slate-100'}`}>
                            {selectable && (
                                <th className={`${rowPad} w-10`}></th>
                            )}
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    className={`${rowPad} text-[10px] font-black uppercase tracking-[0.2em] ${dark ? 'text-slate-600' : 'text-slate-400'}`}
                                >
                                    {col.label}
                                </th>
                            ))}
                            {actions && (
                                <th className={`${rowPad} text-[10px] font-black uppercase tracking-[0.2em] text-right ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                                    Operations
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody className={`${dark ? 'divide-y divide-white/5' : 'divide-y divide-slate-50'}`}>
                        {(!data || data.length === 0) ? (
                            <tr>
                                <td
                                    colSpan={columns.length + (actions ? 1 : 0) + (selectable ? 1 : 0)}
                                    className="py-4"
                                >
                                    <EmptyState
                                        icon={emptyIcon}
                                        title={emptyTitle || emptyMessage}
                                        actionLabel={emptyActionLabel}
                                        actionPath={emptyActionPath}
                                        onAction={emptyAction}
                                        compact
                                    />
                                </td>
                            </tr>
                        ) : (
                            data.map((row, i) => {
                                const isSelected = selectedIds.has(row.id);
                                return (
                                    <tr key={row.id || i} className={`transition-colors group ${dark ? 'hover:bg-white/[0.02]' : 'hover:bg-slate-50/50'} ${isSelected ? (dark ? 'bg-indigo-500/5' : 'bg-indigo-50/50') : ''}`}>
                                        {selectable && (
                                            <td className={`${rowPad} w-10`}>
                                                <button
                                                    onClick={() => toggleSelect(row.id)}
                                                    className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                                                        isSelected
                                                            ? 'bg-indigo-600 border-indigo-600'
                                                            : (dark ? 'border-white/20 hover:border-white/40' : 'border-slate-300 hover:border-slate-400')
                                                    }`}
                                                >
                                                    {isSelected && <span className="text-white text-[10px] font-black">✓</span>}
                                                </button>
                                            </td>
                                        )}
                                        {columns.map((col) => (
                                            <td key={col.key} className={`${rowPad} ${textSize} font-bold ${dark ? 'text-slate-400' : 'text-slate-700'}`}>
                                                {col.render ? col.render(row[col.key], row, i) : (row[col.key] ?? '—')}
                                            </td>
                                        ))}
                                        {actions && (
                                            <td className={`${rowPad} text-right`}>
                                                <div className="flex items-center justify-end gap-2">
                                                    {actions(row)}
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DataTable;
