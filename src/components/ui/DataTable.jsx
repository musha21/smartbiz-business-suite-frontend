import React, { useState } from 'react';
import { Rows3, Rows4, Trash2, Archive, Download, ChevronDown } from 'lucide-react';
import EmptyState from './EmptyState';

const DataTable = ({
    columns,
    data,
    emptyMessage = 'No data available',
    actions,
    dark = false,
    selectable = false,
    onBulkAction,
    emptyIcon = 'default',
    emptyTitle,
    emptyAction,
    emptyActionLabel,
    emptyActionPath,
}) => {
    const [dense, setDense] = useState(false);
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [showBulkMenu, setShowBulkMenu] = useState(false);

    const toggleSelect = (id) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id); else next.add(id);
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

    // ── centralised dark/light tokens ──────────────────────────────────────
    const tk = dark ? {
        // surfaces
        wrap:        'bg-zinc-900  border border-white/5  rounded-[32px]',
        toolbar:     'border-b border-white/5  bg-zinc-900',
        scrollArea:  'bg-zinc-900',                          // ← was missing
        thead:       'border-b border-white/5  bg-zinc-950', // ← explicit head bg
        tbodyDivide: 'divide-y divide-white/5',
        // rows
        rowHover:    'hover:bg-white/[0.03]',
        rowSelected: 'bg-indigo-500/10',
        // text
        headerText:  'text-slate-500',
        opsText:     'text-slate-600',
        cellText:    'text-slate-200',
        // controls
        densityBtn:  'text-slate-500 hover:text-white hover:bg-white/5',
        checkBox:    'border-white/20 hover:border-white/50',
        selLabel:    'text-slate-400',
        actionsBtn:  'border-white/10 text-slate-400 hover:bg-white/5',
        // bulk dropdown
        menu:        'bg-zinc-800 border border-white/10',
        menuItem:    'hover:bg-white/5 text-slate-300',
    } : {
        wrap:        'bg-white border border-slate-100 rounded-2xl',
        toolbar:     'border-b border-slate-100 bg-white',
        scrollArea:  'bg-white',
        thead:       'border-b border-slate-100 bg-slate-50',
        tbodyDivide: 'divide-y divide-slate-50',
        rowHover:    'hover:bg-slate-50/60',
        rowSelected: 'bg-indigo-50/60',
        headerText:  'text-gray-500',
        opsText:     'text-slate-400',
        cellText:    'text-gray-900',
        densityBtn:  'text-slate-400 hover:text-slate-900 hover:bg-slate-50',
        checkBox:    'border-slate-300 hover:border-slate-400',
        selLabel:    'text-slate-500',
        actionsBtn:  'border-slate-200 text-slate-500 hover:bg-slate-50',
        menu:        'bg-white border border-slate-200',
        menuItem:    'hover:bg-slate-50 text-slate-700',
    };
    // ──────────────────────────────────────────────────────────────────────

    return (
        <div className={`${tk.wrap} shadow-xl overflow-hidden`}>

            {/* Toolbar */}
            <div className={`flex items-center justify-between px-6 py-3 ${tk.toolbar}`}>
                <div className="flex items-center gap-3">
                    {selectable && (
                        <button
                            onClick={selectAll}
                            className={`w-5 h-5 rounded border flex items-center justify-center text-[10px] font-black transition-colors ${
                                hasSelection
                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                    : tk.checkBox
                            }`}
                        >
                            {hasSelection && (selectedIds.size === data?.length ? '✓' : '−')}
                        </button>
                    )}

                    {hasSelection && (
                        <div className="flex items-center gap-2 relative">
                            <span className={`text-[10px] font-black uppercase tracking-widest ${tk.selLabel}`}>
                                {selectedIds.size} selected
                            </span>
                            <button
                                onClick={() => setShowBulkMenu(!showBulkMenu)}
                                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-colors ${tk.actionsBtn}`}
                            >
                                Actions <ChevronDown size={12} />
                            </button>

                            {showBulkMenu && (
                                <div className={`absolute top-full left-0 mt-1 w-40 rounded-xl shadow-lg z-20 overflow-hidden ${tk.menu}`}>
                                    <button onClick={() => handleBulk('archive')} className={`w-full flex items-center gap-2 px-4 py-2.5 text-[11px] font-bold transition-colors ${tk.menuItem}`}>
                                        <Archive size={14} /> Archive
                                    </button>
                                    <button onClick={() => handleBulk('export')} className={`w-full flex items-center gap-2 px-4 py-2.5 text-[11px] font-bold transition-colors ${tk.menuItem}`}>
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
                    className={`flex items-center gap-1.5 p-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors ${tk.densityBtn}`}
                    title={dense ? 'Comfortable rows' : 'Compact rows'}
                >
                    {dense ? <Rows3 size={16} /> : <Rows4 size={16} />}
                    <span className="hidden sm:inline">{dense ? 'Compact' : 'Comfortable'}</span>
                </button>
            </div>

            {/* ↓ explicit bg on scroll wrapper so it never exposes white */}
            <div className={`overflow-x-auto ${tk.scrollArea}`}>
                <table className="w-full text-left">
                    <thead>
                        {/* ↓ explicit bg on thead row */}
                        <tr className={tk.thead}>
                            {selectable && <th className={`${rowPad} w-10`} />}
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    className={`${rowPad} text-[10px] font-black uppercase tracking-[0.2em] ${tk.headerText}`}
                                >
                                    {col.label}
                                </th>
                            ))}
                            {actions && (
                                <th className={`${rowPad} text-[10px] font-black uppercase tracking-[0.2em] text-right ${tk.opsText}`}>
                                    Operations
                                </th>
                            )}
                        </tr>
                    </thead>

                    <tbody className={tk.tbodyDivide}>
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
                                    <tr
                                        key={row.id ?? i}
                                        className={`transition-colors group ${tk.rowHover} ${isSelected ? tk.rowSelected : ''}`}
                                    >
                                        {selectable && (
                                            <td className={`${rowPad} w-10`}>
                                                <button
                                                    onClick={() => toggleSelect(row.id)}
                                                    className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                                                        isSelected
                                                            ? 'bg-indigo-600 border-indigo-600'
                                                            : tk.checkBox
                                                    }`}
                                                >
                                                    {isSelected && <span className="text-white text-[10px] font-black">✓</span>}
                                                </button>
                                            </td>
                                        )}
                                        {columns.map((col) => (
                                            <td key={col.key} className={`${rowPad} ${textSize}`}>
                                                {col.render
                                                    ? col.render(row[col.key], row, i)
                                                    : <span className={tk.cellText}>{row[col.key] ?? '—'}</span>
                                                }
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