import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import {
    Search,
    X,
    LayoutDashboard,
    Package,
    Users,
    Truck,
    FileText,
    CreditCard,
    Layers,
    Crown,
    Sparkles,
    Activity,
    Settings,
    ArrowRight
} from 'lucide-react';

const COMMANDS = [
    { id: 'dash', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', keywords: 'home overview stats' },
    { id: 'products', label: 'Inventory', icon: Package, path: '/products', keywords: 'items stock' },
    { id: 'customers', label: 'Customers', icon: Users, path: '/customers', keywords: 'clients buyers people' },
    { id: 'suppliers', label: 'Suppliers', icon: Truck, path: '/suppliers', keywords: 'vendors providers' },
    { id: 'invoices', label: 'Invoices', icon: FileText, path: '/invoices', keywords: 'bills sales orders' },
    { id: 'expenses', label: 'Expenses', icon: CreditCard, path: '/expenses', keywords: 'costs spendings' },
    { id: 'batches', label: 'Batches', icon: Layers, path: '/batches', keywords: 'batch expiry' },
    { id: 'intelligence', label: 'AI Intelligence', icon: Sparkles, path: '/intelligence', keywords: 'analytics reports forecast ai' },
    { id: 'subscription', label: 'Subscription', icon: Crown, path: '/subscription', keywords: 'plan billing' },
    { id: 'usage', label: 'Usage & Limits', icon: Activity, path: '/usage', keywords: 'quota limits' },
    { id: 'settings', label: 'Settings', icon: Settings, path: '/settings', keywords: 'preferences config' },
];

const CommandPalette = ({ isOpen, onClose }) => {
    const { isDarkMode } = useTheme();
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState(0);
    const inputRef = useRef(null);

    const filtered = useMemo(() => {
        if (!query.trim()) return COMMANDS;
        const q = query.toLowerCase();
        return COMMANDS.filter(c =>
            c.label.toLowerCase().includes(q) ||
            c.keywords.toLowerCase().includes(q)
        );
    }, [query]);

    useEffect(() => {
        if (isOpen) {
            setQuery('');
            setSelected(0);
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [isOpen]);

    useEffect(() => {
        setSelected(0);
    }, [query]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                isOpen ? onClose() : window.dispatchEvent(new CustomEvent('toggle-command-palette'));
            }
            if (!isOpen) return;
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelected(s => (s + 1) % filtered.length);
            }
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelected(s => (s - 1 + filtered.length) % filtered.length);
            }
            if (e.key === 'Enter' && filtered[selected]) {
                navigate(filtered[selected].path);
                onClose();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen, filtered, selected, navigate, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[90] flex items-start justify-center pt-[15vh]">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />
            {/* Panel */}
            <div className={`relative w-full max-w-xl rounded-[28px] shadow-2xl overflow-hidden border ${
                isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200'
            }`}>
                {/* Search Input */}
                <div className={`flex items-center gap-3 px-6 py-4 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                    <Search size={20} className={isDarkMode ? 'text-slate-500' : 'text-slate-400'} />
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Search pages, features..."
                        className={`flex-1 bg-transparent text-sm font-bold outline-none ${
                            isDarkMode ? 'text-white placeholder:text-slate-600' : 'text-slate-900 placeholder:text-slate-400'
                        }`}
                    />
                    <kbd className={`hidden sm:inline-block px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${
                        isDarkMode ? 'text-slate-600 border-white/10' : 'text-slate-400 border-slate-200'
                    }`}>
                        ESC
                    </kbd>
                </div>

                {/* Results */}
                <div className="max-h-[50vh] overflow-y-auto py-2">
                    {filtered.length === 0 ? (
                        <div className="px-6 py-8 text-center">
                            <SearchX size={28} className="mx-auto mb-3 text-slate-400" />
                            <p className={`text-xs font-bold ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>No results found</p>
                        </div>
                    ) : (
                        filtered.map((cmd, i) => {
                            const Icon = cmd.icon;
                            const isSel = i === selected;
                            return (
                                <button
                                    key={cmd.id}
                                    onClick={() => { navigate(cmd.path); onClose(); }}
                                    onMouseEnter={() => setSelected(i)}
                                    className={`w-full flex items-center gap-4 px-6 py-3.5 transition-colors text-left ${
                                        isSel
                                            ? (isDarkMode ? 'bg-white/[0.04]' : 'bg-indigo-50')
                                            : ''
                                    }`}
                                >
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                        isDarkMode ? 'bg-white/[0.03]' : 'bg-slate-50'
                                    }`}>
                                        <Icon size={18} className={isDarkMode ? 'text-slate-400' : 'text-slate-500'} />
                                    </div>
                                    <span className={`flex-1 text-sm font-bold uppercase tracking-wide ${
                                        isDarkMode ? 'text-slate-300' : 'text-slate-700'
                                    }`}>
                                        {cmd.label}
                                    </span>
                                    {isSel && (
                                        <ArrowRight size={16} className={isDarkMode ? 'text-indigo-400' : 'text-indigo-600'} />
                                    )}
                                </button>
                            );
                        })
                    )}
                </div>

                {/* Footer */}
                <div className={`flex items-center justify-between px-6 py-3 border-t text-[10px] font-black uppercase tracking-wider ${
                    isDarkMode ? 'border-white/5 text-slate-600' : 'border-slate-100 text-slate-400'
                }`}>
                    <span>↑↓ Navigate</span>
                    <span>↵ Select</span>
                </div>
            </div>
        </div>
    );
};

export default CommandPalette;
