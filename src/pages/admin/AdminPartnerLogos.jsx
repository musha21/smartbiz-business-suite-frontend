import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
    Plus, 
    Search, 
    MoreVertical, 
    Edit2, 
    Trash2, 
    Eye, 
    EyeOff, 
    Image as ImageIcon,
    ExternalLink,
    AlertCircle,
    Loader2,
    CheckCircle2
} from 'lucide-react';
import { toast } from 'react-toastify';
import { partnerLogoService } from '../../api';

const AdminPartnerLogos = () => {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLogo, setEditingLogo] = useState(null);
    const [formData, setFormData] = useState({
        companyName: '',
        logo: '', // base64 preview
        displayOrder: 0,
        active: true
    });
    const [logoFile, setLogoFile] = useState(null); // actual File object

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error('Image size should be less than 5MB');
                return;
            }
            setLogoFile(file); // Store actual file for upload
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, logo: reader.result }); // Store base64 for preview
            };
            reader.readAsDataURL(file);
        }
    };

    // Fetch All Logos
    const { data: logos = [], isLoading, isError, error: queryError } = useQuery({
        queryKey: ['admin-partner-logos'],
        queryFn: partnerLogoService.fetchAllLogos
    });

    if (isError) {
        console.error('Partner logos query error:', queryError);
    }

    // Mutations
    const createMutation = useMutation({
        mutationFn: async (newLogo) => {
            return await partnerLogoService.createLogo(newLogo);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-partner-logos'] });
            toast.success('Logo added successfully');
            closeModal();
        },
        onError: (error) => {
            console.error("Create Logo Error:", error);
            const message = error?.response?.data?.message || error?.message || 'Failed to add logo';
            toast.error(message);
        }
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, data }) => {
            return await partnerLogoService.updateLogo(id, data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-partner-logos'] });
            toast.success('Logo updated successfully');
            closeModal();
        },
        onError: (error) => {
            console.error("Update Logo Error:", error);
            const message = error?.response?.data?.message || error?.message || 'Failed to update logo';
            toast.error(message);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async (id) => {
            return await partnerLogoService.deleteLogo(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-partner-logos'] });
            toast.success('Logo deleted successfully');
        },
        onError: (error) => {
            console.error("Delete Logo Error:", error);
            toast.error('Failed to delete logo');
        }
    });

    const toggleStatusMutation = useMutation({
        mutationFn: async ({ id, active }) => {
            return await partnerLogoService.toggleLogoStatus(id, active);
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['admin-partner-logos'] });
            toast.success(variables.active ? 'Logo hidden from landing page' : 'Logo visible on landing page');
        },
        onError: (error) => {
            console.error("Toggle Logo Error:", error);
            toast.error('Failed to toggle logo status');
        }
    });

    // Handlers
    const openModal = (logo = null) => {
        if (logo) {
            setEditingLogo(logo);
            setFormData({
                companyName: logo.companyName,
                logo: logo.logo,
                displayOrder: logo.displayOrder,
                active: logo.active
            });
        } else {
            setEditingLogo(null);
            setFormData({ companyName: '', logo: '', displayOrder: 0, active: true });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingLogo(null);
        setLogoFile(null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.logo) {
            toast.error('Please upload a logo');
            return;
        }
        
        // Build FormData for file upload
        const submitData = new FormData();
        submitData.append('companyName', formData.companyName);
        submitData.append('displayOrder', formData.displayOrder);
        submitData.append('active', formData.active);
        
        // Append actual file if available, otherwise send the base64/URL
        if (logoFile) {
            submitData.append('logo', logoFile);
        } else if (editingLogo && formData.logo) {
            // For updates without new file, backend should handle existing logo
            submitData.append('logoUrl', formData.logo);
        }
        
        if (editingLogo) {
            updateMutation.mutate({ id: editingLogo.id, data: submitData });
        } else {
            createMutation.mutate(submitData);
        }
    };

    const filteredLogos = logos.filter(logo => 
        logo.companyName.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => a.displayOrder - b.displayOrder);

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <ImageIcon className="w-6 h-6 text-indigo-400" />
                        Partner Logos
                    </h1>
                    <p className="text-slate-400 mt-1">Manage logos displayed in the landing page trust bar.</p>
                </div>
                <button 
                    onClick={() => openModal()}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg transition-all shadow-lg shadow-indigo-500/20"
                >
                    <Plus className="w-4 h-4" />
                    Add Logo
                </button>
            </div>

            {/* Stats & Search */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-3 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                        type="text"
                        placeholder="Search by company name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                    />
                </div>
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-3 flex items-center justify-between">
                    <span className="text-slate-400 text-sm">Total Active</span>
                    <span className="text-xl font-bold text-indigo-400">{logos.filter(l => l.active).length}</span>
                </div>
            </div>

            {/* Error State */}
            {isError && (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <div className="w-16 h-16 bg-rose-500/10 rounded-2xl flex items-center justify-center">
                        <span className="text-rose-500 text-2xl">!</span>
                    </div>
                    <p className="text-slate-400">Failed to load partner logos</p>
                    <button 
                        onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-partner-logos'] })}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-500 transition-all"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Logos Grid */}
            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                    <p className="text-slate-500">Loading your partner logos...</p>
                </div>
            ) : filteredLogos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredLogos.map((logo) => (
                        <div 
                            key={logo.id} 
                            className="group bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden hover:border-indigo-500/50 transition-all hover:shadow-2xl hover:shadow-indigo-500/10"
                        >
                            {/* Preview */}
                            <div className="h-32 bg-white flex items-center justify-center p-6 relative overflow-hidden">
                                <img 
                                    src={logo.logo} 
                                    alt={logo.companyName}
                                    className="max-h-full max-w-full object-contain filter grayscale group-hover:grayscale-0 transition-all duration-500"
                                    onError={(e) => {
                                        e.target.src = 'https://via.placeholder.com/150?text=Error';
                                    }}
                                />
                                <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${logo.active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-500/10 text-slate-400'}`}>
                                    {logo.active ? 'Active' : 'Hidden'}
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-4">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="font-semibold text-white truncate max-w-[150px]">{logo.companyName}</h3>
                                        <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                                            Order: {logo.displayOrder}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button 
                                            onClick={() => openModal(logo)}
                                            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button 
                                            onClick={() => {
                                                if(window.confirm('Delete this logo?')) deleteMutation.mutate(logo.id);
                                            }}
                                            className="p-1.5 hover:bg-red-500/10 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                        <button 
                                            onClick={() => toggleStatusMutation.mutate({ id: logo.id, active: logo.active })}
                                            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                                        >
                                            {logo.active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-slate-900/50 border border-slate-800 border-dashed rounded-3xl py-20 flex flex-col items-center justify-center text-center px-6">
                    <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
                        <ImageIcon className="w-8 h-8 text-slate-600" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No Logos Found</h3>
                    <p className="text-slate-500 max-w-sm mb-8">
                        {searchTerm ? `We couldn't find any logos matching "${searchTerm}"` : "You haven't added any partner logos yet. Start by adding your first one."}
                    </p>
                    <button 
                        onClick={() => openModal()}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-medium transition-all"
                    >
                        Add First Logo
                    </button>
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeModal}></div>
                    <div className="relative bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-800">
                            <h2 className="text-xl font-bold text-white">
                                {editingLogo ? 'Edit Partner Logo' : 'Add New Partner Logo'}
                            </h2>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-400">Company Name</label>
                                <input 
                                    required
                                    type="text"
                                    value={formData.companyName}
                                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                                    placeholder="e.g. Google, Apple"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500/50 focus:outline-none transition-all"
                                />
                            </div>
                            
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-400">Company Logo (PNG/JPG)</label>
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-white rounded-xl border border-slate-800 flex items-center justify-center overflow-hidden flex-shrink-0">
                                        {formData.logo ? (
                                            <img src={formData.logo} alt="Preview" className="max-h-full max-w-full object-contain" />
                                        ) : (
                                            <ImageIcon className="w-6 h-6 text-slate-300" />
                                        )}
                                    </div>
                                    <label className="flex-1 cursor-pointer">
                                        <div className="w-full bg-slate-950 border border-slate-800 border-dashed rounded-xl px-4 py-3 text-slate-400 hover:border-indigo-500 transition-all text-sm flex items-center justify-center gap-2">
                                            <Plus className="w-4 h-4" />
                                            {formData.logo ? 'Change Image' : 'Upload Logo'}
                                        </div>
                                        <input 
                                            type="file"
                                            className="hidden"
                                            accept="image/png, image/jpeg"
                                            onChange={handleImageChange}
                                        />
                                    </label>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-400">Display Order</label>
                                    <input 
                                        type="number"
                                        value={formData.displayOrder}
                                        onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) })}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500/50 focus:outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-2 flex flex-col">
                                    <label className="text-sm font-medium text-slate-400 mb-2">Status</label>
                                    <button 
                                        type="button"
                                        onClick={() => setFormData({ ...formData, active: !formData.active })}
                                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${formData.active ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                                    >
                                        {formData.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                        {formData.active ? 'Visible' : 'Hidden'}
                                    </button>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button 
                                    type="button"
                                    onClick={closeModal}
                                    className="flex-1 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium transition-all"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    disabled={createMutation.isPending || updateMutation.isPending}
                                    className="flex-1 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-all flex items-center justify-center gap-2"
                                >
                                    {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 animate-spin" />}
                                    {editingLogo ? 'Save Changes' : 'Add Logo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPartnerLogos;
