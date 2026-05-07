import React, { useState } from 'react';
import { toast } from 'react-toastify';
import {
    ChevronLeft,
    Search,
    RefreshCw,
    MoreVertical,
    Archive,
    Phone,
    MapPin,
    ArrowLeft,
    Eye
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
    CircularProgress
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invoiceService } from '../../api';
import { useNavigate, Link } from 'react-router-dom';

// UI Components
import DataTable from '../../components/ui/DataTable';
import ArchivedBadge from '../../components/ui/ArchivedBadge';
import InvoiceStatusBadge from '../../components/ui/InvoiceStatusBadge';
import { formatLKR } from '../../utils/formatters';

const ArchivedInvoices = () => {
    const navigate = useNavigate();
    const { isDarkMode } = useTheme();
    const { user } = useAuth();
    const isAdminOrOwner = user?.role === 'ADMIN' || user?.role === 'OWNER';
    const queryClient = useQueryClient();
    const [searchInput, setSearchInput] = useState('');
    const [activeMenu, setActiveMenu] = useState(null);

    const { data: rawInvoices, isLoading } = useQuery({
        queryKey: ['invoices', 'archived'],
        queryFn: () => invoiceService.getArchivedInvoices()
    });

    const invoices = React.useMemo(() => {
        if (!rawInvoices) return [];
        if (Array.isArray(rawInvoices)) return rawInvoices;
        if (Array.isArray(rawInvoices.data)) return rawInvoices.data;
        return [];
    }, [rawInvoices]);

    const filteredInvoices = React.useMemo(() => {
        return invoices.filter(inv =>
            inv.invoiceNumber?.toLowerCase().includes(searchInput.toLowerCase()) ||
            inv.customerName?.toLowerCase().includes(searchInput.toLowerCase())
        );
    }, [invoices, searchInput]);

    const restoreMutation = useMutation({
        mutationFn: (id) => invoiceService.restoreInvoice(id, { skipToast: true }),
        onSuccess: (_data, id) => {
            queryClient.invalidateQueries({ queryKey: ['invoices'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
            queryClient.invalidateQueries({ queryKey: ['reports'] });
            const restored = invoices.find(inv => inv.id === id);
            toast.success(`Invoice #${restored?.invoiceNumber || 'Invoice'} has been restored and is now active`);
            setActiveMenu(null);
        },
        onError: () => {
            toast.error('Failed to restore invoice');
        }
    });

    const columns = [
        {
            key: 'invoiceNumber',
            label: 'Invoice #',
            render: (val) => (
                <span className={`font-mono font-black text-[11px] border px-3 py-1.5 rounded-xl ${isDarkMode ? 'text-slate-500 bg-white/5 border-white/10' : 'text-slate-400 bg-slate-50 border-slate-100'}`}>
                    #{val}
                </span>
            )
        },
        {
            key: 'customerName',
            label: 'Customer',
            render: (val) => (
                <span className={`font-black text-xs uppercase tracking-tight ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {val || 'Cash Sale'}
                </span>
            )
        },
        {
            key: 'amount',
            label: 'Amount',
            render: (val) => (
                <span className={`font-black text-xs italic tracking-tighter opacity-70 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {formatLKR(val)}
                </span>
            )
        },
        {
            key: 'status',
            label: 'Status',
            render: (val) => (
                <div className="opacity-60 grayscale-[0.5]">
                    <InvoiceStatusBadge status={val} />
                </div>
            )
        },
        {
            key: 'archivedAt',
            label: 'Archived At',
            render: (val) => <ArchivedBadge date={val} dark={isDarkMode} />
        }
    ];

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-vh-100 gap-6">
                <CircularProgress sx={{ color: '#f59e0b' }} />
                <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Loading archived invoices...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 pb-20 animate-in fade-in duration-700">
            {/* Header */}
            <div className={`flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-200'}`}>
                <div className="space-y-4">
                    <Link
                        to="/invoices"
                        className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${isDarkMode ? 'text-slate-600 hover:text-white' : 'text-slate-400 hover:text-indigo-600'}`}
                    >
                        <ArrowLeft size={14} />
                        Back to Active Invoices
                    </Link>
                    <div className="space-y-2">
                        <h1 className={`text-5xl font-black tracking-tighter italic uppercase leading-none ${isDarkMode ? 'text-slate-500' : 'text-slate-300'}`}>
                            Archived <span className={isDarkMode ? 'text-white' : 'text-slate-900'}>Invoices</span>
                        </h1>
                        <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Archive is purely descriptive — these do not count towards revenue</p>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
                <div className="relative group w-full lg:w-96">
                    <Search className={`absolute left-5 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-700 group-focus-within:text-amber-400' : 'text-slate-400 group-focus-within:text-amber-600'}`} size={18} />
                    <input
                        type="text"
                        placeholder="Search by invoice # or customer..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className={`w-full h-14 pl-14 pr-6 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none border ${isDarkMode ? 'bg-[#15161c] border-white/5 text-white placeholder:text-slate-800 focus:border-amber-500/30' : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-300 shadow-sm focus:border-amber-500/50'}`}
                    />
                </div>
            </div>

            <DataTable
                dark={isDarkMode}
                columns={columns}
                data={filteredInvoices}
                emptyMessage="No archived invoices. Archived records will appear here."
                actions={(row) => (
                    <div className="relative" onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={() => setActiveMenu(activeMenu === row.id ? null : row.id)}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow-sm ${activeMenu === row.id ? 'bg-amber-500 text-white border-amber-600 shadow-amber-500/40' : (isDarkMode ? 'bg-white/5 text-slate-500 border-white/5 hover:bg-white/10 hover:text-white' : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50 hover:text-amber-600')}`}
                        >
                            <MoreVertical size={18} />
                        </button>

                        {activeMenu === row.id && (
                            <div className={`absolute right-0 top-12 w-64 rounded-[24px] border shadow-2xl py-4 z-50 ${isDarkMode ? 'bg-[#1a1b24] border-white/10' : 'bg-white border-slate-100'}`}>
                                <p className={`px-6 py-2 text-[9px] font-black uppercase tracking-[0.2em] border-b mb-2 ${isDarkMode ? 'text-slate-600 border-white/5' : 'text-slate-400 border-slate-50'}`}>Actions</p>

                                <button
                                    onClick={() => navigate(`/invoices/${row.id}`)}
                                    className={`w-full px-6 py-3.5 text-left flex items-center gap-3 font-black text-xs uppercase tracking-wider ${isDarkMode ? 'text-white/80 hover:bg-white/5' : 'text-slate-900 hover:bg-slate-50'}`}
                                >
                                    <Eye size={16} /> View Details
                                </button>

                                {isAdminOrOwner && (
                                    <>
                                        <div className={`h-px my-2 mx-4 ${isDarkMode ? 'bg-white/5' : 'bg-slate-50'}`} />
                                        <button
                                            onClick={() => restoreMutation.mutate(row.id)}
                                            disabled={restoreMutation.isPending}
                                            className={`w-full px-6 py-3.5 text-left flex items-center gap-3 font-black text-xs uppercase tracking-wider ${isDarkMode ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-emerald-600 hover:bg-emerald-50'}`}
                                        >
                                            <RefreshCw size={16} className={restoreMutation.isPending ? 'animate-spin' : ''} />
                                            Restore Invoice
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                )}
            />
        </div>
    );
};

export default ArchivedInvoices;
