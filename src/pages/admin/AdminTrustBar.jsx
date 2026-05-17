import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
    Plus, 
    Edit3, 
    Trash2, 
    Power,
    Zap,
    Shield,
    Cloud,
    CreditCard,
    BarChart3,
    Box,
    Layers,
    Loader2,
    GripVertical
} from 'lucide-react';
import { 
    CircularProgress,
    Tooltip
} from '@mui/material';
import { trustBarService } from '../../api';
import Modal from '../../components/ui/Modal';

const AVAILABLE_ICONS = [
    { name: 'Zap', icon: Zap },
    { name: 'Shield', icon: Shield },
    { name: 'Cloud', icon: Cloud },
    { name: 'CreditCard', icon: CreditCard },
    { name: 'BarChart3', icon: BarChart3 },
    { name: 'Box', icon: Box },
    { name: 'Layers', icon: Layers }
];

const AdminTrustBar = () => {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedIntegration, setSelectedIntegration] = useState(null);
    const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
    const [formData, setFormData] = useState({
        label: '',
        icon: 'Zap',
        active: true
    });

    // Fetch Integrations
    const { data: integrations, isLoading, isError, error: queryError } = useQuery({
        queryKey: ['admin-integrations'],
        queryFn: trustBarService.fetchAllIntegrations,
    });

    if (isError) {
        console.error('Integrations query error:', queryError);
    }

    // Mutations
    const createMutation = useMutation({
        mutationFn: async (data) => {
            return await trustBarService.createIntegration(data);
        },
        onSuccess: () => {
            toast.success('Integration added successfully');
            queryClient.invalidateQueries({ queryKey: ['admin-integrations'] });
            setIsModalOpen(false);
            setSelectedIntegration(null);
            resetForm();
        },
        onError: (error) => {
            console.error('Create integration error:', error);
            const message = error?.response?.data?.message || error?.message || 'Failed to add integration';
            toast.error(message);
        }
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, data }) => {
            return await trustBarService.updateIntegration(id, data);
        },
        onSuccess: () => {
            toast.success('Integration updated successfully');
            queryClient.invalidateQueries({ queryKey: ['admin-integrations'] });
            setIsModalOpen(false);
            setSelectedIntegration(null);
            resetForm();
        },
        onError: (error) => {
            console.error('Update integration error:', error);
            const message = error?.response?.data?.message || error?.message || 'Failed to update integration';
            toast.error(message);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async (id) => {
            return await trustBarService.deleteIntegration(id);
        },
        onSuccess: () => {
            toast.success('Integration deleted');
            queryClient.invalidateQueries({ queryKey: ['admin-integrations'] });
            setIsConfirmDeleteOpen(false);
        },
        onError: (error) => {
            console.error('Delete integration error:', error);
            toast.error('Failed to delete integration');
        }
    });

    const toggleStatusMutation = useMutation({
        mutationFn: async (id) => {
            return await trustBarService.toggleIntegrationStatus(id);
        },
        onSuccess: () => {
            toast.success('Status updated');
            queryClient.invalidateQueries({ queryKey: ['admin-integrations'] });
        },
        onError: (error) => {
            console.error('Toggle integration error:', error);
            toast.error('Failed to update status');
        }
    });

    const resetForm = () => {
        setFormData({
            label: '',
            icon: 'Zap',
            active: true
        });
    };

    const handleOpenModal = (integration = null) => {
        if (integration) {
            setSelectedIntegration(integration);
            setFormData({
                label: integration.label,
                icon: integration.icon || 'Zap',
                active: integration.active
            });
        } else {
            setSelectedIntegration(null);
            resetForm();
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (selectedIntegration) {
            updateMutation.mutate({ id: selectedIntegration.id, data: formData });
        } else {
            createMutation.mutate(formData);
        }
    };

    const getIconComponent = (iconName) => {
        const found = AVAILABLE_ICONS.find(i => i.name === iconName);
        return found ? found.icon : Zap;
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
                <p className="text-slate-400">Failed to load integrations</p>
                <button 
                    onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-integrations'] })}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-500 transition-all"
                >
                    Retry
                </button>
            </div>
        );
    }

    const integrationsList = Array.isArray(integrations) ? integrations : [];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/5">
                <div className="space-y-2">
                    <h1 className="text-5xl font-black tracking-tighter italic uppercase leading-none bg-gradient-to-br from-white via-indigo-300 to-indigo-600 bg-clip-text text-transparent">
                        Integrations
                    </h1>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Manage trust bar integration logos</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-2">
                        <span className="text-slate-400 text-sm">Active: </span>
                        <span className="text-xl font-bold text-indigo-400">{integrationsList.filter(i => i.active).length}</span>
                        <span className="text-slate-500 text-sm"> / {integrationsList.length}</span>
                    </div>
                    <button
                        onClick={() => handleOpenModal()}
                        className="flex items-center gap-2.5 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
                    >
                        <Plus size={18} />
                        <span>Add Integration</span>
                    </button>
                </div>
            </div>

            {/* Integrations Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {integrationsList.map((integration) => {
                    const IconComponent = getIconComponent(integration.icon);
                    return (
                        <div 
                            key={integration.id} 
                            className={`group relative rounded-2xl p-4 border transition-all duration-300 ${
                                integration.active 
                                    ? 'bg-slate-900/40 border-slate-800 hover:border-indigo-500/50' 
                                    : 'bg-slate-900/20 border-slate-800/50 opacity-60'
                            }`}
                        >
                            {/* Status Badge */}
                            <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider ${
                                integration.active 
                                    ? 'bg-emerald-500/10 text-emerald-500' 
                                    : 'bg-slate-500/10 text-slate-400'
                            }`}>
                                {integration.active ? 'Live' : 'Hidden'}
                            </div>

                            {/* Icon & Label */}
                            <div className="flex flex-col items-center text-center pt-2">
                                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center mb-3 group-hover:bg-indigo-600/20 transition-all">
                                    <IconComponent size={20} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
                                </div>
                                <p className="text-sm font-medium text-white">{integration.label}</p>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-center gap-2 mt-4 pt-3 border-t border-white/5 opacity-0 group-hover:opacity-100 transition-all">
                                <Tooltip title={integration.active ? 'Hide' : 'Show'}>
                                    <button 
                                        onClick={() => toggleStatusMutation.mutate(integration.id)}
                                        className={`p-1.5 rounded-lg transition-all ${
                                            integration.active 
                                                ? 'text-rose-400 bg-rose-400/10 hover:bg-rose-400 hover:text-white' 
                                                : 'text-emerald-400 bg-emerald-400/10 hover:bg-emerald-400 hover:text-white'
                                        }`}
                                    >
                                        <Power size={14} />
                                    </button>
                                </Tooltip>
                                <Tooltip title="Edit">
                                    <button 
                                        onClick={() => handleOpenModal(integration)}
                                        className="p-1.5 rounded-lg bg-white/5 text-slate-400 hover:bg-white hover:text-black transition-all"
                                    >
                                        <Edit3 size={14} />
                                    </button>
                                </Tooltip>
                                <Tooltip title="Delete">
                                    <button 
                                        onClick={() => { setSelectedIntegration(integration); setIsConfirmDeleteOpen(true); }}
                                        className="p-1.5 rounded-lg bg-white/5 text-slate-400 hover:bg-rose-600 hover:text-white transition-all"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </Tooltip>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Empty State */}
            {integrationsList.length === 0 && (
                <div className="bg-slate-900/50 border border-slate-800 border-dashed rounded-3xl py-20 flex flex-col items-center justify-center text-center px-6">
                    <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
                        <Zap className="w-8 h-8 text-slate-600" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No Integrations Found</h3>
                    <p className="text-slate-500 max-w-sm mb-8">
                        Add integrations to display in the landing page trust bar.
                    </p>
                    <button
                        onClick={() => handleOpenModal()}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-medium transition-all"
                    >
                        Add First Integration
                    </button>
                </div>
            )}

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={selectedIntegration ? 'Edit Integration' : 'Add Integration'}
                dark
                onSubmit={handleSubmit}
                footer={
                    <div className="flex gap-4 justify-end">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 text-xs font-black uppercase text-slate-500 hover:text-white transition-colors">Cancel</button>
                        <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all active:scale-95 shadow-xl shadow-indigo-600/20">
                            {(createMutation.isPending || updateMutation.isPending) ? 'Saving...' : selectedIntegration ? 'Save Changes' : 'Add Integration'}
                        </button>
                    </div>
                }
            >
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Integration Name</label>
                        <input 
                            type="text"
                            value={formData.label}
                            onChange={(e) => setFormData({...formData, label: e.target.value})}
                            required
                            placeholder="e.g. Stripe, AWS, Shopify"
                            className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white placeholder:text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all" 
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Icon</label>
                        <div className="grid grid-cols-4 gap-3">
                            {AVAILABLE_ICONS.map(({ name, icon: Icon }) => (
                                <button
                                    key={name}
                                    type="button"
                                    onClick={() => setFormData({...formData, icon: name})}
                                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
                                        formData.icon === name
                                            ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400'
                                            : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                                    }`}
                                >
                                    <Icon size={20} />
                                    <span className="text-[10px] font-bold">{name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setFormData({...formData, active: !formData.active})}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${
                                formData.active 
                                    ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' 
                                    : 'bg-slate-800 border-slate-700 text-slate-400'
                            }`}
                        >
                            <Power size={16} />
                            {formData.active ? 'Visible' : 'Hidden'}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Delete Modal */}
            <Modal
                isOpen={isConfirmDeleteOpen}
                onClose={() => setIsConfirmDeleteOpen(false)}
                title="Delete Integration"
                dark
                footer={
                    <div className="flex gap-4 justify-center">
                        <button onClick={() => setIsConfirmDeleteOpen(false)} className="px-6 py-3 font-black text-xs uppercase text-slate-500">Cancel</button>
                        <button onClick={() => deleteMutation.mutate(selectedIntegration.id)} className="bg-rose-600 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-rose-500 transition-all">Delete Forever</button>
                    </div>
                }
            >
                <div className="text-center space-y-6">
                    <div className="w-20 h-20 bg-rose-500/10 text-rose-500 rounded-[28px] flex items-center justify-center mx-auto">
                        <Trash2 size={32} />
                    </div>
                    <p className="text-slate-400 font-medium">Are you sure you want to permanently delete this integration?</p>
                    <p className="text-white font-bold">{selectedIntegration?.label}</p>
                </div>
            </Modal>
        </div>
    );
};

export default AdminTrustBar;
