import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
    Plus, 
    Edit3, 
    Trash2, 
    MessageSquare, 
    Star, 
    User, 
    Search,
    Power,
    Check,
    X,
    Building2,
    Briefcase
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
    Tooltip 
} from '@mui/material';
import { testimonialService } from '../../api';
import Modal from '../../components/ui/Modal';

const AdminTestimonials = () => {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTestimonial, setSelectedTestimonial] = useState(null);
    const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);

    // Fetch Testimonials
    const { data: testimonials, isLoading } = useQuery({
        queryKey: ['admin-testimonials'],
        queryFn: testimonialService.fetchAllTestimonials,
    });

    // Mutations
    const mutation = useMutation({
        mutationFn: (data) => {
            if (selectedTestimonial) {
                return testimonialService.updateTestimonial(selectedTestimonial.id, data);
            }
            return testimonialService.createTestimonial(data);
        },
        onSuccess: () => {
            toast.success(`Testimonial ${selectedTestimonial ? 'updated' : 'added'} successfully`);
            queryClient.invalidateQueries(['admin-testimonials']);
            setIsModalOpen(false);
            setSelectedTestimonial(null);
        }
    });

    const toggleStatusMutation = useMutation({
        mutationFn: (id) => testimonialService.toggleTestimonialStatus(id),
        onSuccess: () => {
            toast.success('Status updated');
            queryClient.invalidateQueries(['admin-testimonials']);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => testimonialService.deleteTestimonial(id),
        onSuccess: () => {
            toast.success('Testimonial deleted');
            queryClient.invalidateQueries(['admin-testimonials']);
            setIsConfirmDeleteOpen(false);
        }
    });

    const filteredTestimonials = Array.isArray(testimonials) ? testimonials.filter(t => 
        t.authorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.authorCompany?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.content?.toLowerCase().includes(searchTerm.toLowerCase())
    ) : [];

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <CircularProgress sx={{ color: '#6366f1' }} />
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/5">
                <div className="space-y-2">
                    <h1 className="text-5xl font-black tracking-tighter italic uppercase leading-none bg-gradient-to-br from-white via-indigo-300 to-indigo-600 bg-clip-text text-transparent">
                        Testimonials
                    </h1>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Manage customer success stories and trust indicators</p>
                </div>
                <button
                    onClick={() => {
                        setSelectedTestimonial(null);
                        setIsModalOpen(true);
                    }}
                    className="flex items-center gap-2.5 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
                >
                    <Plus size={18} />
                    <span>Add Testimonial</span>
                </button>
            </div>

            {/* Search */}
            <div className="relative group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-500 transition-colors" size={20} />
                <input
                    type="text"
                    placeholder="Search by author, company, or content..."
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
                                <TableCell>Author</TableCell>
                                <TableCell>Review Content</TableCell>
                                <TableCell>Rating</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredTestimonials.map((t) => (
                                <TableRow 
                                    key={t.id}
                                    sx={{ '& td': { borderBottom: '1px solid rgba(255,255,255,0.03)', py: 4 }, '&:hover': { bgcolor: 'rgba(255,255,255,0.01)' } }}
                                    className="group transition-colors"
                                >
                                    <TableCell>
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center font-black text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                                {t.authorName?.[0]?.toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-black text-white text-sm">{t.authorName}</p>
                                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{t.authorRole} at {t.authorCompany}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <p className="text-xs text-slate-400 font-medium max-w-md line-clamp-2 leading-relaxed italic">"{t.content}"</p>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} size={12} className={i < t.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'} />
                                            ))}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${t.active 
                                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                                            {t.active ? 'Live' : 'Hidden'}
                                        </span>
                                    </TableCell>
                                    <TableCell align="right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                            <Tooltip title={t.active ? 'Hide from Landing' : 'Show on Landing'}>
                                                <button 
                                                    onClick={() => toggleStatusMutation.mutate(t.id)}
                                                    className={`p-2 rounded-xl transition-all ${t.active ? 'text-rose-400 bg-rose-400/10 hover:bg-rose-400 hover:text-white' : 'text-emerald-400 bg-emerald-400/10 hover:bg-emerald-400 hover:text-white'}`}
                                                >
                                                    <Power size={16} />
                                                </button>
                                            </Tooltip>
                                            <Tooltip title="Edit">
                                                <button 
                                                    onClick={() => { setSelectedTestimonial(t); setIsModalOpen(true); }}
                                                    className="p-2 rounded-xl bg-white/5 text-slate-400 hover:bg-white hover:text-black transition-all"
                                                >
                                                    <Edit3 size={16} />
                                                </button>
                                            </Tooltip>
                                            <Tooltip title="Delete">
                                                <button 
                                                    onClick={() => { setSelectedTestimonial(t); setIsConfirmDeleteOpen(true); }}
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

            {/* Modals */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={selectedTestimonial ? 'Update Testimonial' : 'New Success Story'}
                dark
                onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.target);
                    mutation.mutate({
                        authorName: formData.get('authorName'),
                        authorRole: formData.get('authorRole'),
                        authorCompany: formData.get('authorCompany'),
                        content: formData.get('content'),
                        rating: parseInt(formData.get('rating')),
                        active: selectedTestimonial ? selectedTestimonial.active : true
                    });
                }}
                footer={
                    <div className="flex gap-4 justify-end">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 text-xs font-black uppercase text-slate-500 hover:text-white transition-colors">Cancel</button>
                        <button type="submit" disabled={mutation.isPending} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all active:scale-95 shadow-xl shadow-indigo-600/20">
                            {mutation.isPending ? 'Processing...' : selectedTestimonial ? 'Save Changes' : 'Publish Review'}
                        </button>
                    </div>
                }
            >
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Author Name</label>
                            <input name="authorName" defaultValue={selectedTestimonial?.authorName} required className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white placeholder:text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Company Name</label>
                            <input name="authorCompany" defaultValue={selectedTestimonial?.authorCompany} required className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white placeholder:text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Author Role</label>
                        <input name="authorRole" defaultValue={selectedTestimonial?.authorRole} placeholder="e.g. CEO, Manager" required className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white placeholder:text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Review Content</label>
                        <textarea name="content" defaultValue={selectedTestimonial?.content} rows={4} required className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white placeholder:text-slate-700 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all resize-none" />
                    </div>
                    <div className="space-y-2 pb-2">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-2">Rating (1-5)</label>
                        <select name="rating" defaultValue={selectedTestimonial?.rating || 5} className="w-full px-5 py-3.5 bg-white/5 border border-white/5 rounded-xl text-sm font-bold text-white outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all cursor-pointer">
                            {[5, 4, 3, 2, 1].map(v => <option key={v} value={v} className="bg-slate-900">{v} Stars</option>)}
                        </select>
                    </div>
                </div>
            </Modal>

            <Modal
                isOpen={isConfirmDeleteOpen}
                onClose={() => setIsConfirmDeleteOpen(false)}
                title="Delete Testimonial"
                dark
                footer={
                    <div className="flex gap-4 justify-center">
                        <button onClick={() => setIsConfirmDeleteOpen(false)} className="px-6 py-3 font-black text-xs uppercase text-slate-500">Cancel</button>
                        <button onClick={() => deleteMutation.mutate(selectedTestimonial.id)} className="bg-rose-600 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-rose-500 transition-all">Delete Forever</button>
                    </div>
                }
            >
                <div className="text-center space-y-6">
                    <div className="w-20 h-20 bg-rose-500/10 text-rose-500 rounded-[28px] flex items-center justify-center mx-auto">
                        <Trash2 size={32} />
                    </div>
                    <p className="text-slate-400 font-medium">Are you sure you want to permanently delete this testimonial from <strong>{selectedTestimonial?.authorName}</strong>?</p>
                </div>
            </Modal>
        </div>
    );
};

export default AdminTestimonials;
