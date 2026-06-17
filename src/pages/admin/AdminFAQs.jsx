import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
    Plus, 
    Edit3, 
    Trash2, 
    Search,
    Power,
    HelpCircle,
    MessageSquare,
    ChevronDown,
    Loader2
} from 'lucide-react';
import { 
    CircularProgress, 
    Table, 
    TableBody, 
    TableCell, 
    TableContainer, 
    TableHead, 
    TableRow, 
    Paper, 
    Tooltip,
    Chip
} from '@mui/material';
import { faqService } from '../../api';
import Modal from '../../components/ui/Modal';

const CATEGORIES = ['Billing', 'Security', 'Usage', 'Support', 'General'];

const AdminFAQs = () => {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedFAQ, setSelectedFAQ] = useState(null);
    const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);

    // Fetch FAQs
    const { data: faqs, isLoading, isError, error: queryError } = useQuery({
        queryKey: ['admin-faqs'],
        queryFn: faqService.fetchAllFAQs,
    });

    // Show query error in console
    if (isError) {
        console.error('FAQ query error:', queryError);
    }

    // Mutations
    const mutation = useMutation({
        mutationFn: async (data) => {
            if (selectedFAQ) {
                return await faqService.updateFAQ(selectedFAQ.id, data);
            }
            return await faqService.createFAQ(data);
        },
        onSuccess: () => {
            toast.success(`FAQ ${selectedFAQ ? 'updated' : 'added'} successfully`);
            queryClient.invalidateQueries({ queryKey: ['admin-faqs'] });
            setIsModalOpen(false);
            setSelectedFAQ(null);
        },
        onError: (error) => {
            console.error('FAQ mutation error:', error);
            const message = error?.response?.data?.message || error?.message || 'Operation failed';
            toast.error(message);
        }
    });

    const toggleStatusMutation = useMutation({
        mutationFn: async (id) => {
            return await faqService.toggleFAQStatus(id);
        },
        onSuccess: () => {
            toast.success('Status updated');
            queryClient.invalidateQueries({ queryKey: ['admin-faqs'] });
        },
        onError: (error) => {
            console.error('Toggle status error:', error);
            toast.error('Failed to update status');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async (id) => {
            return await faqService.deleteFAQ(id);
        },
        onSuccess: () => {
            toast.success('FAQ deleted');
            queryClient.invalidateQueries({ queryKey: ['admin-faqs'] });
            setIsConfirmDeleteOpen(false);
        },
        onError: (error) => {
            console.error('Delete FAQ error:', error);
            toast.error('Failed to delete FAQ');
        }
    });

    const filteredFAQs = Array.isArray(faqs) ? faqs.filter(f => 
        f.question?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.answer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.category?.toLowerCase().includes(searchTerm.toLowerCase())
    ) : [];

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
                <p className="text-slate-400">Failed to load FAQs</p>
                <button 
                    onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-faqs'] })}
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
                        FAQs
                    </h1>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Manage frequently asked questions for landing page</p>
                </div>
                <button
                    onClick={() => {
                        setSelectedFAQ(null);
                        setIsModalOpen(true);
                    }}
                    className="flex items-center gap-2.5 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
                >
                    <Plus size={18} />
                    <span>Add FAQ</span>
                </button>
            </div>

            {/* Search */}
            <div className="relative group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-500 transition-colors" size={20} />
                <input
                    type="text"
                    placeholder="Search by question, answer, or category..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-14 pr-6 py-4 bg-[#15161c] border border-white/5 rounded-[20px] text-sm font-bold text-white placeholder:text-slate-600 outline-none focus:ring-1 focus:ring-indigo-500/50 focus:bg-[#1a1b24] transition-all"
                />
            </div>

            {/* Table */}
            <div className="bg-[#15161c] border border-white/5 rounded-[32px] overflow-hidden shadow-2xl">
                <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent', borderRadius: 0 }}>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ '& th': { borderBottom: '1px solid rgba(255, 255, 255, 0.1)', py: 4, color: '#ffffff', fontWeight: 900, fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.2em' } }}>
                                <TableCell>Question</TableCell>
                                <TableCell>Category</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredFAQs.map((faq) => (
                                <TableRow 
                                    key={faq.id}
                                    sx={{ '& td': { borderBottom: '1px solid rgba(255,255,255,0.03)', py: 4 }, '&:hover': { bgcolor: 'rgba(255,255,255,0.01)' } }}
                                    className="group transition-colors"
                                >
                                    <TableCell>
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center font-black text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all shrink-0">
                                                <HelpCircle size={20} />
                                            </div>
                                            <div className="max-w-md">
                                                <p className="font-bold text-white text-sm line-clamp-1">{faq.question}</p>
                                                <p className="text-xs text-slate-500 mt-1 line-clamp-1">{faq.answer}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Chip 
                                            label={faq.category || 'General'}
                                            size="small"
                                            sx={{ 
                                                bgcolor: 'rgba(99, 102, 241, 0.1)', 
                                                color: '#818cf8',
                                                fontWeight: 700,
                                                fontSize: '10px',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.1em'
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${faq.active 
                                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                                            {faq.active ? 'Live' : 'Hidden'}
                                        </span>
                                    </TableCell>
                                    <TableCell align="right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                            <Tooltip title={faq.active ? 'Hide from Landing' : 'Show on Landing'}>
                                                <button 
                                                    onClick={() => toggleStatusMutation.mutate(faq.id)}
                                                    className={`p-2 rounded-xl transition-all ${faq.active ? 'text-rose-400 bg-rose-400/10 hover:bg-rose-400 hover:text-white' : 'text-emerald-400 bg-emerald-400/10 hover:bg-emerald-400 hover:text-white'}`}
                                                >
                                                    <Power size={16} />
                                                </button>
                                            </Tooltip>
                                            <Tooltip title="Edit">
                                                <button 
                                                    onClick={() => { setSelectedFAQ(faq); setIsModalOpen(true); }}
                                                    className="p-2 rounded-xl bg-white/5 text-slate-400 hover:bg-white hover:text-black transition-all"
                                                >
                                                    <Edit3 size={16} />
                                                </button>
                                            </Tooltip>
                                            <Tooltip title="Delete">
                                                <button 
                                                    onClick={() => { setSelectedFAQ(faq); setIsConfirmDeleteOpen(true); }}
                                                    className="p-2 rounded-xl bg-white/5 text-slate-400 hover:bg-rose-600 hover:text-white transition-all"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </Tooltip>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </div>

            {/* Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={selectedFAQ ? 'Update FAQ' : 'New FAQ'}
                dark
                onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.target);
                    mutation.mutate({
                        question: formData.get('question'),
                        answer: formData.get('answer'),
                        category: formData.get('category'),
                        active: selectedFAQ ? selectedFAQ.active : true
                    });
                }}
                footer={
                    <div className="flex gap-4 justify-end">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 text-xs font-black uppercase text-slate-500 hover:text-white transition-colors">Cancel</button>
                        <button type="submit" disabled={mutation.isPending} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all active:scale-95 shadow-xl shadow-indigo-600/20">
                            {mutation.isPending ? 'Processing...' : selectedFAQ ? 'Save Changes' : 'Add FAQ'}
                        </button>
                    </div>
                }
            >
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Question</label>
                        <input name="question" defaultValue={selectedFAQ?.question} required className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white placeholder:text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Answer</label>
                        <textarea name="answer" defaultValue={selectedFAQ?.answer} rows={4} required className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white placeholder:text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all resize-none" />
                    </div>
                    <div className="space-y-2 pb-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Category</label>
                        <select name="category" defaultValue={selectedFAQ?.category || 'General'} className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all cursor-pointer">
                            {CATEGORIES.map(cat => <option key={cat} value={cat} className="bg-slate-900">{cat}</option>)}
                        </select>
                    </div>
                </div>
            </Modal>

            <Modal
                isOpen={isConfirmDeleteOpen}
                onClose={() => setIsConfirmDeleteOpen(false)}
                title="Delete FAQ"
                dark
                footer={
                    <div className="flex gap-4 justify-center">
                        <button onClick={() => setIsConfirmDeleteOpen(false)} className="px-6 py-3 font-black text-xs uppercase text-slate-500">Cancel</button>
                        <button onClick={() => deleteMutation.mutate(selectedFAQ.id)} className="bg-rose-600 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-rose-500 transition-all">Delete Forever</button>
                    </div>
                }
            >
                <div className="text-center space-y-6">
                    <div className="w-20 h-20 bg-rose-500/10 text-rose-500 rounded-[28px] flex items-center justify-center mx-auto">
                        <Trash2 size={32} />
                    </div>
                    <p className="text-slate-400 font-medium">Are you sure you want to permanently delete this FAQ?</p>
                    <p className="text-white font-bold">"{selectedFAQ?.question?.substring(0, 50)}..."</p>
                </div>
            </Modal>
        </div>
    );
};

export default AdminFAQs;
