import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
    Edit3, 
    Power,
    TrendingUp,
    Users,
    Zap,
    Shield,
    BarChart3,
    Loader2,
    CheckCircle2
} from 'lucide-react';
import { 
    CircularProgress,
    Tooltip,
    Grid,
    Card,
    CardContent,
    TextField,
    Switch,
    FormControlLabel
} from '@mui/material';
import { statsService } from '../../api';
import Modal from '../../components/ui/Modal';

const ICON_MAP = {
    'Users': Users,
    'Zap': Zap,
    'TrendingUp': TrendingUp,
    'Shield': Shield,
    'BarChart3': BarChart3
};

const AdminStats = () => {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedStat, setSelectedStat] = useState(null);
    const [formData, setFormData] = useState({
        label: '',
        value: '',
        icon: 'Users',
        active: true
    });

    // Fetch Stats
    const { data: stats, isLoading, isError, error: queryError } = useQuery({
        queryKey: ['admin-stats'],
        queryFn: statsService.fetchAllStats,
    });

    if (isError) {
        console.error('Stats query error:', queryError);
    }

    // Mutations
    const updateMutation = useMutation({
        mutationFn: async ({ id, data }) => {
            return await statsService.updateStat(id, data);
        },
        onSuccess: () => {
            toast.success('Stat updated successfully');
            queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
            setIsModalOpen(false);
            setSelectedStat(null);
        },
        onError: (error) => {
            console.error('Update stat error:', error);
            const message = error?.response?.data?.message || error?.message || 'Update failed';
            toast.error(message);
        }
    });

    const toggleStatusMutation = useMutation({
        mutationFn: async (id) => {
            return await statsService.toggleStatStatus(id);
        },
        onSuccess: () => {
            toast.success('Status updated');
            queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
        },
        onError: (error) => {
            console.error('Toggle stat error:', error);
            toast.error('Failed to update status');
        }
    });

    const handleOpenModal = (stat) => {
        setSelectedStat(stat);
        setFormData({
            label: stat.label,
            value: stat.value,
            icon: stat.icon || 'Users',
            active: stat.active
        });
        setIsModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        updateMutation.mutate({
            id: selectedStat.id,
            data: formData
        });
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <CircularProgress sx={{ color: '#6366f1' }} />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <div className="w-16 h-16 bg-rose-500/10 rounded-2xl flex items-center justify-center">
                    <span className="text-rose-500 text-2xl">!</span>
                </div>
                <p className="text-slate-400">Failed to load stats</p>
                <button 
                    onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-stats'] })}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-500 transition-all"
                >
                    Retry
                </button>
            </div>
        );
    }

    const statsList = Array.isArray(stats) ? stats : [];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/5">
                <div className="space-y-2">
                    <h1 className="text-5xl font-black tracking-tighter italic uppercase leading-none bg-gradient-to-br from-white via-indigo-300 to-indigo-600 bg-clip-text text-transparent">
                        Landing Stats
                    </h1>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Manage statistics displayed on the landing page</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-2">
                        <span className="text-slate-400 text-sm">Active: </span>
                        <span className="text-xl font-bold text-indigo-400">{statsList.filter(s => s.active).length}</span>
                        <span className="text-slate-500 text-sm"> / {statsList.length}</span>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statsList.map((stat) => {
                    const IconComponent = ICON_MAP[stat.icon] || TrendingUp;
                    return (
                        <div 
                            key={stat.id} 
                            className={`group relative rounded-2xl p-6 border transition-all duration-300 ${
                                stat.active 
                                    ? 'bg-slate-900/40 border-slate-800 hover:border-indigo-500/50' 
                                    : 'bg-slate-900/20 border-slate-800/50 opacity-60'
                            }`}
                        >
                            {/* Status Badge */}
                            <div className={`absolute top-4 right-4 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                stat.active 
                                    ? 'bg-emerald-500/10 text-emerald-500' 
                                    : 'bg-slate-500/10 text-slate-400'
                            }`}>
                                {stat.active ? 'Live' : 'Hidden'}
                            </div>

                            {/* Icon */}
                            <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center mb-4 group-hover:bg-indigo-600/20 group-hover:border-indigo-500/30 transition-all">
                                <IconComponent size={24} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
                            </div>

                            {/* Content */}
                            <div className="space-y-1">
                                <p className="text-3xl font-bold text-white">{stat.value}</p>
                                <p className="text-sm text-slate-400">{stat.label}</p>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2 mt-6 pt-4 border-t border-white/5 opacity-0 group-hover:opacity-100 transition-all">
                                <Tooltip title={stat.active ? 'Hide' : 'Show'}>
                                    <button 
                                        onClick={() => toggleStatusMutation.mutate(stat.id)}
                                        className={`p-2 rounded-xl transition-all ${
                                            stat.active 
                                                ? 'text-rose-400 bg-rose-400/10 hover:bg-rose-400 hover:text-white' 
                                                : 'text-emerald-400 bg-emerald-400/10 hover:bg-emerald-400 hover:text-white'
                                        }`}
                                    >
                                        <Power size={16} />
                                    </button>
                                </Tooltip>
                                <Tooltip title="Edit">
                                    <button 
                                        onClick={() => handleOpenModal(stat)}
                                        className="p-2 rounded-xl bg-white/5 text-slate-400 hover:bg-white hover:text-black transition-all"
                                    >
                                        <Edit3 size={16} />
                                    </button>
                                </Tooltip>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Empty State */}
            {statsList.length === 0 && (
                <div className="bg-slate-900/50 border border-slate-800 border-dashed rounded-3xl py-20 flex flex-col items-center justify-center text-center px-6">
                    <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
                        <TrendingUp className="w-8 h-8 text-slate-600" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No Stats Found</h3>
                    <p className="text-slate-500 max-w-sm">
                        Stats will be configured by the backend administrator.
                    </p>
                </div>
            )}

            {/* Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Edit Statistic"
                dark
                onSubmit={handleSubmit}
                footer={
                    <div className="flex gap-4 justify-end">
                        <button 
                            type="button" 
                            onClick={() => setIsModalOpen(false)} 
                            className="px-6 py-3 text-xs font-black uppercase text-slate-500 hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={updateMutation.isPending}
                            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all active:scale-95 shadow-xl shadow-indigo-600/20"
                        >
                            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                }
            >
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Label</label>
                        <input 
                            type="text"
                            value={formData.label}
                            onChange={(e) => setFormData({...formData, label: e.target.value})}
                            required
                            className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white placeholder:text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all" 
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Value</label>
                        <input 
                            type="text"
                            value={formData.value}
                            onChange={(e) => setFormData({...formData, value: e.target.value})}
                            required
                            placeholder="e.g. 2,000+ or 99.9%"
                            className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white placeholder:text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all" 
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Icon</label>
                        <select 
                            value={formData.icon}
                            onChange={(e) => setFormData({...formData, icon: e.target.value})}
                            className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all cursor-pointer"
                        >
                            {Object.keys(ICON_MAP).map(icon => (
                                <option key={icon} value={icon} className="bg-slate-900">{icon}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default AdminStats;
