import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
    Edit3, 
    Sparkles,
    ArrowUpRight,
    Loader2
} from 'lucide-react';
import { 
    CircularProgress,
    TextField,
    Switch,
    FormControlLabel
} from '@mui/material';
import { heroService } from '../../api';
import Modal from '../../components/ui/Modal';

const AdminHero = () => {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        badgeText: '',
        headline: '',
        subheadline: '',
        ctaText: ''
    });

    // Fetch Hero Content
    const { data: heroContent, isLoading, isError, error: queryError } = useQuery({
        queryKey: ['admin-hero'],
        queryFn: heroService.getContent,
    });

    if (isError) {
        console.error('Hero query error:', queryError);
    }

    // Mutation
    const updateMutation = useMutation({
        mutationFn: async (data) => {
            return await heroService.updateContent(data);
        },
        onSuccess: () => {
            toast.success('Hero content updated successfully');
            queryClient.invalidateQueries({ queryKey: ['admin-hero'] });
            setIsModalOpen(false);
        },
        onError: (error) => {
            console.error('Update hero error:', error);
            const message = error?.response?.data?.message || error?.message || 'Update failed';
            toast.error(message);
        }
    });

    useEffect(() => {
        if (heroContent) {
            setFormData({
                badgeText: heroContent.badgeText || '',
                headline: heroContent.headline || '',
                subheadline: heroContent.subheadline || '',
                ctaText: heroContent.ctaText || ''
            });
        }
    }, [heroContent]);

    const handleSubmit = (e) => {
        e.preventDefault();
        updateMutation.mutate(formData);
    };

    // Default content for preview
    const previewContent = heroContent || {
        badgeText: 'Your Smart POS software solution',
        headline: 'The Future of Business Management',
        subheadline: 'Everything you need to run your store smoothly, in one smart platform.',
        ctaText: 'Get Free Demo'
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
                <p className="text-slate-400">Failed to load hero content</p>
                <button 
                    onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-hero'] })}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-500 transition-all"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/5">
                <div className="space-y-2">
                    <h1 className="text-5xl font-black tracking-tighter italic uppercase leading-none bg-gradient-to-br from-white via-indigo-300 to-indigo-600 bg-clip-text text-transparent">
                        Hero Content
                    </h1>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Manage the main landing page hero section</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2.5 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
                >
                    <Edit3 size={18} />
                    <span>Edit Content</span>
                </button>
            </div>

            {/* Live Preview */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8">
                <div className="flex items-center gap-2 mb-6">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    <h2 className="text-lg font-bold text-white">Live Preview</h2>
                </div>
                
                <div className="bg-black rounded-2xl p-8 border border-slate-800">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-700 bg-gray-800/50 mb-6">
                        <span className="text-xs text-gray-400">{previewContent.badgeText}</span>
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                            Learn more <ArrowUpRight size={12} />
                        </span>
                    </div>

                    {/* Headline */}
                    <h1 className="text-4xl md:text-5xl font-bold text-center mb-4 leading-tight" style={{
                        background: "linear-gradient(to bottom, #ffffff, #ffffff, rgba(255, 255, 255, 0.6))",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent"
                    }}>
                        {previewContent.headline}
                    </h1>

                    {/* Subheadline */}
                    <p className="text-base text-gray-400 text-center max-w-2xl mx-auto mb-6">
                        {previewContent.subheadline}
                    </p>

                    {/* CTA */}
                    <div className="flex justify-center">
                        <button className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-2xl font-bold text-sm hover:bg-indigo-500 hover:text-white transition-all">
                            {previewContent.ctaText}
                            <ArrowUpRight size={16} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Content Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Badge Text</h3>
                    <p className="text-white">{previewContent.badgeText}</p>
                </div>
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">CTA Button</h3>
                    <p className="text-white">{previewContent.ctaText}</p>
                </div>
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 md:col-span-2">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Headline</h3>
                    <p className="text-white text-lg">{previewContent.headline}</p>
                </div>
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 md:col-span-2">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Subheadline</h3>
                    <p className="text-slate-300">{previewContent.subheadline}</p>
                </div>
            </div>

            {/* Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Edit Hero Content"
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
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Badge Text</label>
                        <input 
                            type="text"
                            value={formData.badgeText}
                            onChange={(e) => setFormData({...formData, badgeText: e.target.value})}
                            required
                            className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white placeholder:text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all" 
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Headline</label>
                        <input 
                            type="text"
                            value={formData.headline}
                            onChange={(e) => setFormData({...formData, headline: e.target.value})}
                            required
                            className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white placeholder:text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all" 
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Subheadline</label>
                        <textarea 
                            value={formData.subheadline}
                            onChange={(e) => setFormData({...formData, subheadline: e.target.value})}
                            rows={3}
                            required
                            className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white placeholder:text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all resize-none" 
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">CTA Button Text</label>
                        <input 
                            type="text"
                            value={formData.ctaText}
                            onChange={(e) => setFormData({...formData, ctaText: e.target.value})}
                            required
                            className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white placeholder:text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all" 
                        />
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default AdminHero;
