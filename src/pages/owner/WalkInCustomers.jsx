import React, { useState } from 'react';
import { toast } from 'react-toastify';
import {
    Plus,
    Search,
    Clock,
    UserPlus,
    ArrowRightLeft,
    Users,
    Trash2
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import {
    Avatar,
    Tooltip,
    CircularProgress
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { walkInService, customerService } from '../../api';

// UI Components
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';

const WalkInCustomers = () => {
    const { isDarkMode } = useTheme();
    const queryClient = useQueryClient();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [newWalkInName, setNewWalkInName] = useState('');
    const [convertForm, setConvertForm] = useState({
        name: '',
        email: '',
        phone: '',
        address: ''
    });
    const [searchTerm, setSearchTerm] = useState('');

    // Queries
    const { data: walkInCustomers = [], isLoading } = useQuery({
        queryKey: ['walkInCustomers'],
        queryFn: () => walkInService.getWalkInCustomers()
    });

    // Mutations
    const createMutation = useMutation({
        mutationFn: (name) => walkInService.createWalkInCustomer(name || null, { skipToast: true }),
        onSuccess: (data) => {
            const displayName = data?.displayId || data?.name || 'Walk-In Customer';
            toast.success(`Walk-in customer ${displayName} created`);
            queryClient.invalidateQueries({ queryKey: ['walkInCustomers'] });
            setIsAddModalOpen(false);
            setNewWalkInName('');
        },
        onError: (err) => {
            // Handled globally
        }
    });

    const convertMutation = useMutation({
        mutationFn: ({ id, data }) => walkInService.convertWalkInToRegular(id, data, { skipToast: true }),
        onSuccess: (data) => {
            toast.success(`${data?.name} converted to regular customer`);
            queryClient.invalidateQueries({ queryKey: ['walkInCustomers'] });
            queryClient.invalidateQueries({ queryKey: ['customers'] });
            setIsConvertModalOpen(false);
            setSelectedCustomer(null);
            setConvertForm({ name: '', email: '', phone: '', address: '' });
        },
        onError: (err) => {
            // Handled globally
        }
    });

    const archiveMutation = useMutation({
        mutationFn: (id) => customerService.archiveCustomer(id, { skipToast: true }),
        onSuccess: () => {
            toast.success('Walk-in customer archived');
            queryClient.invalidateQueries({ queryKey: ['walkInCustomers'] });
        }
    });

    // Handlers
    const handleCreateWalkIn = (e) => {
        e?.preventDefault?.();
        createMutation.mutate(newWalkInName.trim() || null);
    };

    const handleQuickCreate = () => {
        createMutation.mutate(null);
    };

    const handleConvertClick = (customer) => {
        setSelectedCustomer(customer);
        setConvertForm({
            name: customer.name || '',
            email: '',
            phone: '',
            address: ''
        });
        setIsConvertModalOpen(true);
    };

    const handleConvertSubmit = (e) => {
        e?.preventDefault?.();
        if (!convertForm.name?.trim()) {
            toast.error('Name is required');
            return;
        }
        convertMutation.mutate({ id: selectedCustomer.id, data: convertForm });
    };

    const handleArchive = (customer) => {
        if (confirm(`Archive walk-in customer ${customer.displayId || customer.name}?`)) {
            archiveMutation.mutate(customer.id);
        }
    };

    // Filter customers
    const filteredCustomers = walkInCustomers.filter(c => {
        const searchLower = searchTerm.toLowerCase();
        return (
            (c.displayId?.toLowerCase() || '').includes(searchLower) ||
            (c.name?.toLowerCase() || '').includes(searchLower)
        );
    });

    // Format expiry date
    const formatExpiry = (dateStr) => {
        if (!dateStr) return '—';
        const date = new Date(dateStr);
        const now = new Date();
        const daysLeft = Math.ceil((date - now) / (1000 * 60 * 60 * 24));
        if (daysLeft <= 0) return 'Expired';
        if (daysLeft === 1) return '1 day left';
        return `${daysLeft} days left`;
    };

    const columns = [
        {
            key: 'id',
            label: '#',
            render: (_, _row, index) => (
                <span className={`text-[11px] font-black italic ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                    {index + 1}
                </span>
            )
        },
        {
            key: 'displayId',
            label: 'Walk-In ID',
            render: (val, row) => (
                <div className="flex items-center gap-3">
                    <Avatar
                        sx={{
                            width: 32,
                            height: 32,
                            fontSize: '0.7rem',
                            bgcolor: isDarkMode ? 'rgba(245,158,11,0.1)' : 'rgba(245,158,11,0.1)',
                            color: '#f59e0b',
                            fontWeight: '900',
                            border: `1px solid ${isDarkMode ? 'rgba(245,158,11,0.2)' : 'rgba(245,158,11,0.2)'}`
                        }}
                    >
                        <Users size={14} />
                    </Avatar>
                    <div>
                        <p className={`font-black text-sm ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                            {val || row.id}
                        </p>
                        <p className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                            {row.name || 'Walk-In Customer'}
                        </p>
                    </div>
                </div>
            )
        },
        {
            key: 'createdAt',
            label: 'Created',
            render: (val) => (
                <span className={`text-xs font-bold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {val ? new Date(val).toLocaleDateString() : '—'}
                </span>
            )
        },
        {
            key: 'expiresAt',
            label: 'Expires',
            render: (val) => {
                const expiryText = formatExpiry(val);
                const isExpiringSoon = val && new Date(val) - new Date() < 7 * 24 * 60 * 60 * 1000;
                return (
                    <div className="flex items-center gap-2">
                        <Clock size={14} className={isExpiringSoon ? 'text-amber-500' : 'text-slate-400'} />
                        <span className={`text-xs font-bold ${isExpiringSoon ? 'text-amber-500' : (isDarkMode ? 'text-slate-400' : 'text-slate-500')}`}>
                            {expiryText}
                        </span>
                    </div>
                );
            }
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (_, row) => (
                <div className="flex items-center gap-2">
                    <Tooltip title="Convert to Regular Customer">
                        <button
                            onClick={() => handleConvertClick(row)}
                            className={`p-2 rounded-lg transition-colors ${
                                isDarkMode 
                                    ? 'hover:bg-slate-700 text-slate-400 hover:text-indigo-400' 
                                    : 'hover:bg-slate-100 text-slate-500 hover:text-indigo-600'
                            }`}
                        >
                            <ArrowRightLeft size={16} />
                        </button>
                    </Tooltip>
                    <Tooltip title="Archive">
                        <button
                            onClick={() => handleArchive(row)}
                            className={`p-2 rounded-lg transition-colors ${
                                isDarkMode 
                                    ? 'hover:bg-slate-700 text-slate-400 hover:text-red-400' 
                                    : 'hover:bg-slate-100 text-slate-500 hover:text-red-600'
                            }`}
                        >
                            <Trash2 size={16} />
                        </button>
                    </Tooltip>
                </div>
            )
        }
    ];

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <CircularProgress size={40} className="text-indigo-500" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className={`text-2xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                            Walk-In Customers
                        </h1>
                        <p className={`text-sm font-medium mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                            Quick checkout customers with auto-expiry
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            onClick={handleQuickCreate}
                            disabled={createMutation.isPending}
                            className="bg-amber-500 hover:bg-amber-600 text-white"
                        >
                            {createMutation.isPending ? (
                                <CircularProgress size={16} className="text-white" />
                            ) : (
                                <Plus size={18} />
                            )}
                            <span>Quick Walk-In</span>
                        </Button>
                        <Button
                            onClick={() => setIsAddModalOpen(true)}
                            variant="outline"
                        >
                            <UserPlus size={18} />
                            <span>With Name</span>
                        </Button>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
                    <p className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        Active Walk-Ins
                    </p>
                    <p className={`text-2xl font-black mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        {walkInCustomers.length}
                    </p>
                </div>
                <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
                    <p className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        Expiring Soon
                    </p>
                    <p className={`text-2xl font-black mt-1 text-amber-500`}>
                        {walkInCustomers.filter(c => c.expiresAt && new Date(c.expiresAt) - new Date() < 7 * 24 * 60 * 60 * 1000).length}
                    </p>
                </div>
                <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
                    <p className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        Converted to Regular
                    </p>
                    <p className={`text-2xl font-black mt-1 text-emerald-500`}>
                        —
                    </p>
                </div>
            </div>

            {/* Search */}
            <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
                <div className="relative">
                    <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} size={18} />
                    <Input
                        type="text"
                        placeholder="Search by ID or name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`pl-10 ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                    />
                </div>
            </div>

            {/* Table */}
            <DataTable
                columns={columns}
                data={filteredCustomers}
                emptyMessage="No walk-in customers found"
                dark={isDarkMode}
            />

            {/* Add Walk-In Modal */}
            <Modal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                title="Create Walk-In Customer"
                dark={isDarkMode}
            >
                <form onSubmit={handleCreateWalkIn} className="space-y-4">
                    <div>
                        <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            Customer Name (Optional)
                        </label>
                        <Input
                            type="text"
                            placeholder="e.g., Customer at Counter 1"
                            value={newWalkInName}
                            onChange={(e) => setNewWalkInName(e.target.value)}
                            className={isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}
                        />
                        <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                            Leave blank for "Walk-In Customer"
                        </p>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={createMutation.isPending}>
                            {createMutation.isPending ? <CircularProgress size={16} /> : 'Create'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Convert to Regular Modal */}
            <Modal
                isOpen={isConvertModalOpen}
                onClose={() => setIsConvertModalOpen(false)}
                title="Convert to Regular Customer"
                dark={isDarkMode}
            >
                <form onSubmit={handleConvertSubmit} className="space-y-4">
                    <div>
                        <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            Name *
                        </label>
                        <Input
                            type="text"
                            required
                            value={convertForm.name}
                            onChange={(e) => setConvertForm({...convertForm, name: e.target.value})}
                            className={isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}
                        />
                    </div>
                    <div>
                        <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            Email
                        </label>
                        <Input
                            type="email"
                            value={convertForm.email}
                            onChange={(e) => setConvertForm({...convertForm, email: e.target.value})}
                            className={isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}
                        />
                    </div>
                    <div>
                        <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            Phone
                        </label>
                        <Input
                            type="tel"
                            value={convertForm.phone}
                            onChange={(e) => setConvertForm({...convertForm, phone: e.target.value})}
                            className={isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}
                        />
                    </div>
                    <div>
                        <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            Address
                        </label>
                        <Input
                            type="text"
                            value={convertForm.address}
                            onChange={(e) => setConvertForm({...convertForm, address: e.target.value})}
                            className={isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={() => setIsConvertModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={convertMutation.isPending}>
                            {convertMutation.isPending ? <CircularProgress size={16} /> : 'Convert'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default WalkInCustomers;
