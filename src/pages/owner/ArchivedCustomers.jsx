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
    ArrowLeft
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
    CircularProgress,
    Avatar
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customerService } from '../../api';
import { Link } from 'react-router-dom';

// UI Components
import DataTable from '../../components/ui/DataTable';
import ArchivedBadge from '../../components/ui/ArchivedBadge';

const ArchivedCustomers = () => {
    const { isDarkMode } = useTheme();
    const { user } = useAuth();
    const isAdminOrOwner = user?.role === 'ADMIN' || user?.role === 'OWNER';
    const queryClient = useQueryClient();
    const [searchInput, setSearchInput] = useState('');
    const [activeMenu, setActiveMenu] = useState(null);

    const { data: rawCustomers, isLoading } = useQuery({
        queryKey: ['customers', 'archived'],
        queryFn: () => customerService.getArchivedCustomers()
    });

    const customers = React.useMemo(() => {
        if (!rawCustomers) return [];
        if (Array.isArray(rawCustomers)) return rawCustomers;
        if (Array.isArray(rawCustomers.data)) return rawCustomers.data;
        return [];
    }, [rawCustomers]);

    const filteredCustomers = React.useMemo(() => {
        return customers.filter(c =>
            c.name?.toLowerCase().includes(searchInput.toLowerCase()) ||
            c.email?.toLowerCase().includes(searchInput.toLowerCase()) ||
            c.phone?.toLowerCase().includes(searchInput.toLowerCase())
        );
    }, [customers, searchInput]);

    const restoreMutation = useMutation({
        mutationFn: (id) => customerService.restoreCustomer(id, { skipToast: true }),
        onSuccess: (_data, id) => {
            queryClient.invalidateQueries({ queryKey: ['customers'] });
            const restored = customers.find(c => c.id === id);
            toast.success(`${restored?.name || 'Customer'} has been restored and is now active`);
            setActiveMenu(null);
        },
        onError: () => {
            toast.error('Failed to restore customer');
        }
    });

    const columns = [
        {
            key: 'name',
            label: 'Customer',
            render: (val, row) => (
                <div className="flex items-center gap-4">
                    <Avatar
                        sx={{
                            width: 38,
                            height: 38,
                            fontSize: '0.8rem',
                            bgcolor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(99,102,241,0.05)',
                            color: isDarkMode ? '#f59e0b' : '#d97706',
                            fontWeight: '900',
                            filter: 'grayscale(1)',
                            opacity: 0.6,
                            border: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(99,102,241,0.1)'}`
                        }}
                    >
                        {val?.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase() || '?'}
                    </Avatar>
                    <div>
                        <p className={`font-black leading-tight tracking-tight ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{val}</p>
                        <p className={`text-[10px] font-bold uppercase tracking-widest mt-0.5 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>{row.email}</p>
                    </div>
                </div>
            )
        },
        {
            key: 'contact',
            label: 'Contact Info',
            render: (_, row) => (
                <div className="space-y-1 opacity-60">
                    <div className={`flex items-center gap-2 text-[11px] font-bold ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                        <Phone size={12} className="text-slate-500/50" />
                        {row.phone || '—'}
                    </div>
                    <div className={`flex items-center gap-2 text-[11px] font-bold ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                        <MapPin size={12} className="text-slate-500/50" />
                        {row.address || '—'}
                    </div>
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
            <div className="flex flex-col items-center justify-center min-h-[500px] gap-6">
                <CircularProgress sx={{ color: '#f59e0b' }} />
                <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Loading archived customers...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 pb-20">
            {/* Header */}
            <div className={`flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-200'}`}>
                <div className="space-y-4">
                    <Link
                        to="/customers"
                        className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${isDarkMode ? 'text-slate-600 hover:text-white' : 'text-slate-400 hover:text-indigo-600'}`}
                    >
                        <ArrowLeft size={14} />
                        Back to Active Customers
                    </Link>
                    <div className="space-y-2">
                        <h1 className={`text-5xl font-black tracking-tighter italic uppercase leading-none ${isDarkMode ? 'text-slate-500' : 'text-slate-300'}`}>
                            Archived <span className={isDarkMode ? 'text-white' : 'text-slate-900'}>Customers</span>
                        </h1>
                        <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>These records are hidden from active lists</p>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
                <div className="relative group w-full lg:w-96">
                    <Search className={`absolute left-5 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-700 group-focus-within:text-amber-400' : 'text-slate-400 group-focus-within:text-amber-600'}`} size={18} />
                    <input
                        type="text"
                        placeholder="Search archived..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className={`w-full h-14 pl-14 pr-6 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none border ${isDarkMode ? 'bg-[#15161c] border-white/5 text-white placeholder:text-slate-800 focus:border-amber-500/30' : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-300 shadow-sm focus:border-amber-500/50'}`}
                    />
                </div>
            </div>

            <DataTable
                dark={isDarkMode}
                columns={columns}
                data={filteredCustomers}
                emptyMessage="No archived customers. Archived records will appear here."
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

                                {isAdminOrOwner ? (
                                    <button
                                        onClick={() => restoreMutation.mutate(row.id)}
                                        disabled={restoreMutation.isPending}
                                        className={`w-full px-6 py-3.5 text-left flex items-center gap-3 font-black text-xs uppercase tracking-wider ${isDarkMode ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-emerald-600 hover:bg-emerald-50'}`}
                                    >
                                        <RefreshCw size={16} className={restoreMutation.isPending ? 'animate-spin' : ''} />
                                        Restore Customer
                                    </button>
                                ) : (
                                    <p className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase italic">No actions available</p>
                                )}
                            </div>
                        )}
                    </div>
                )}
            />
        </div>
    );
};

export default ArchivedCustomers;
