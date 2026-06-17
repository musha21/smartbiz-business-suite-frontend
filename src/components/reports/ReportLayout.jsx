import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Printer, ChevronDown } from 'lucide-react';

const PRESETS = [
    { label: 'Today', getValue: () => { const d = new Date(); const s = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return { from: s, to: d }; } },
    { label: 'This Week', getValue: () => { const d = new Date(); const day = d.getDay(); const s = new Date(d); s.setDate(d.getDate() - day); s.setHours(0,0,0,0); return { from: s, to: d }; } },
    { label: 'This Month', getValue: () => { const d = new Date(); const s = new Date(d.getFullYear(), d.getMonth(), 1); return { from: s, to: d }; } },
    { label: 'Last Month', getValue: () => { const d = new Date(); const s = new Date(d.getFullYear(), d.getMonth() - 1, 1); const e = new Date(d.getFullYear(), d.getMonth(), 0, 23, 59, 59); return { from: s, to: e }; } },
    { label: 'This Year', getValue: () => { const d = new Date(); const s = new Date(d.getFullYear(), 0, 1); return { from: s, to: d }; } },
];

const fmt = (d) => d ? new Date(d).toISOString().split('T')[0] : '';

export default function ReportLayout({ title, subtitle, icon: Icon, children, summaryCards = [], dateRange, onDateChange, loading, extraControls }) {
    const { isDarkMode } = useTheme();
    const { profile } = useAuth();
    const [activePreset, setActivePreset] = useState('This Month');

    const handlePreset = (preset) => {
        setActivePreset(preset.label);
        const { from, to } = preset.getValue();
        onDateChange?.({ from, to });
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* Print-only header */}
            <div className="hidden print:block print:mb-6">
                <h1 className="text-2xl font-bold text-black">{profile?.businessName || 'SmartBiz'}</h1>
                <h2 className="text-lg font-semibold text-gray-700">{title}</h2>
                {dateRange && (
                    <p className="text-sm text-gray-500">
                        Period: {new Date(dateRange.from).toLocaleDateString()} — {new Date(dateRange.to).toLocaleDateString()}
                    </p>
                )}
                <hr className="mt-2 border-gray-300" />
            </div>

            {/* Screen header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 print:hidden">
                <div>
                    <div className="flex items-center gap-3">
                        {Icon && <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}><Icon size={20} /></div>}
                        <div>
                            <h1 className={`text-2xl font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{title}</h1>
                            {subtitle && <p className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{subtitle}</p>}
                        </div>
                    </div>
                </div>
                <button
                    onClick={handlePrint}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-600/20"
                >
                    <Printer size={14} /> Print Report
                </button>
            </div>

            {/* Date Filter */}
            {onDateChange && (
                <div className={`flex flex-wrap items-center gap-3 p-3 rounded-2xl border print:hidden ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center gap-1">
                        <Calendar size={14} className="text-slate-500" />
                        <span className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Period:</span>
                    </div>
                    {PRESETS.map(p => (
                        <button
                            key={p.label}
                            onClick={() => handlePreset(p)}
                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                activePreset === p.label
                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                                    : isDarkMode ? 'text-slate-400 hover:bg-white/5' : 'text-slate-500 hover:bg-slate-50'
                            }`}
                        >
                            {p.label}
                        </button>
                    ))}
                    <div className="flex items-center gap-2 ml-auto">
                        <input
                            type="date"
                            value={fmt(dateRange?.from)}
                            onChange={e => { setActivePreset('Custom'); onDateChange({ ...dateRange, from: new Date(e.target.value) }); }}
                            className={`px-3 py-2 rounded-xl text-xs font-bold border outline-none ${isDarkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                        />
                        <span className="text-slate-500 text-xs">to</span>
                        <input
                            type="date"
                            value={fmt(dateRange?.to)}
                            onChange={e => { setActivePreset('Custom'); onDateChange({ ...dateRange, to: new Date(e.target.value) }); }}
                            className={`px-3 py-2 rounded-xl text-xs font-bold border outline-none ${isDarkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                        />
                    </div>
                    {extraControls && (
                        <div className="flex items-center gap-2 ml-2 pl-2 border-l border-slate-200 dark:border-white/10">
                            {extraControls}
                        </div>
                    )}
                </div>
            )}

            {/* Summary Cards */}
            {summaryCards.length > 0 && (
                <div className={`grid gap-4 ${summaryCards.length <= 4 ? `grid-cols-2 md:grid-cols-${summaryCards.length}` : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5'}`}>
                    {summaryCards.map((card, i) => (
                        <div key={i} className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200'} print:border print:border-gray-200 print:bg-gray-50`}>
                            <p className={`text-[9px] font-black uppercase tracking-widest mb-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'} print:text-gray-500`}>{card.label}</p>
                            <p className={`text-xl font-black ${card.color || (isDarkMode ? 'text-white' : 'text-slate-900')} print:text-black`}>{card.value}</p>
                            {card.sub && <p className={`text-[10px] font-bold mt-0.5 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'} print:text-gray-400`}>{card.sub}</p>}
                        </div>
                    ))}
                </div>
            )}

            {/* Loading */}
            {loading ? (
                <div className="flex justify-center py-20 print:hidden">
                    <div className="w-8 h-8 border-3 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" />
                </div>
            ) : (
                /* Report Content */
                <div className={`rounded-2xl border overflow-hidden ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200'} print:border print:border-gray-200`}>
                    {children}
                </div>
            )}
        </div>
    );
}

export function ReportTable({ columns, data, emptyMessage = 'No data found for this period.' }) {
    const { isDarkMode } = useTheme();

    if (!data || data.length === 0) {
        return <p className={`p-8 text-center text-sm ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{emptyMessage}</p>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className={`border-b ${isDarkMode ? 'border-white/5 bg-white/[0.02]' : 'border-slate-100 bg-slate-50'} print:bg-gray-100 print:border-gray-300`}>
                        {columns.map((col, i) => (
                            <th key={i} className={`px-4 py-3 text-[9px] font-black uppercase tracking-widest whitespace-nowrap ${isDarkMode ? 'text-slate-500' : 'text-slate-400'} print:text-gray-600 print:text-[10px]`}>
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((row, ri) => (
                        <tr key={ri} className={`border-b last:border-0 ${isDarkMode ? 'border-white/[0.03] hover:bg-white/[0.02]' : 'border-slate-50 hover:bg-slate-50/50'} print:border-gray-200`}>
                            {columns.map((col, ci) => (
                                <td key={ci} className={`px-4 py-3 text-xs font-semibold whitespace-nowrap ${isDarkMode ? 'text-slate-300' : 'text-slate-700'} print:text-black print:text-[11px]`}>
                                    {col.render ? col.render(row) : row[col.key] ?? '-'}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
