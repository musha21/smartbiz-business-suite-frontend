import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import {
    Bell,
    Package,
    CreditCard,
    AlertTriangle,
    CheckCircle,
    X,
    Info,
    Trash2
} from 'lucide-react';

const ICON_MAP = {
    stock: { icon: Package, color: 'text-rose-500', bg: 'bg-rose-500/10' },
    invoice: { icon: CreditCard, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    alert: { icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    success: { icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    info: { icon: Info, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
};

const MOCK_NOTIFICATIONS = [
    { id: 1, type: 'stock', title: 'Low Stock Alert', message: 'Widget A is below threshold (3 remaining)', time: '2m ago', read: false },
    { id: 2, type: 'invoice', title: 'Unpaid Invoice', message: 'Invoice #1024 is 5 days overdue', time: '1h ago', read: false },
    { id: 3, type: 'success', title: 'Backup Complete', message: 'Daily data backup finished successfully', time: '3h ago', read: true },
    { id: 4, type: 'info', title: 'Feature Update', message: 'New POS shortcuts are now available', time: '1d ago', read: true },
];

const NotificationCenter = () => {
    const { isDarkMode } = useTheme();
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
    const containerRef = useRef(null);

    const unreadCount = notifications.filter(n => !n.read).length;

    useEffect(() => {
        const onClick = (e) => {
            if (!containerRef.current?.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', onClick);
        return () => document.removeEventListener('mousedown', onClick);
    }, []);

    const markRead = (id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const clearAll = () => setNotifications([]);

    return (
        <div ref={containerRef} className="relative">
            <button
                onClick={() => setOpen(!open)}
                className={`relative w-12 h-12 rounded-xl border flex items-center justify-center transition-all ${
                    isDarkMode
                        ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full flex items-center justify-center text-[9px] font-black text-white border-2 border-white dark:border-[#0c0d10]">
                        {unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className={`absolute right-0 top-full mt-3 w-[380px] rounded-[24px] shadow-2xl border overflow-hidden z-50 ${
                    isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200'
                }`}>
                    {/* Header */}
                    <div className={`flex items-center justify-between px-5 py-4 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                        <h3 className={`text-sm font-black italic uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                            Notifications
                        </h3>
                        <div className="flex items-center gap-2">
                            {notifications.length > 0 && (
                                <button
                                    onClick={clearAll}
                                    className={`p-2 rounded-lg transition-colors ${
                                        isDarkMode ? 'hover:bg-white/5 text-slate-500' : 'hover:bg-slate-100 text-slate-400'
                                    }`}
                                >
                                    <Trash2 size={14} />
                                </button>
                            )}
                            <button
                                onClick={() => setOpen(false)}
                                className={`p-2 rounded-lg transition-colors ${
                                    isDarkMode ? 'hover:bg-white/5 text-slate-500' : 'hover:bg-slate-100 text-slate-400'
                                }`}
                            >
                                <X size={14} />
                            </button>
                        </div>
                    </div>

                    {/* List */}
                    <div className="max-h-[360px] overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="px-5 py-10 text-center">
                                <Bell size={28} className="mx-auto mb-3 text-slate-300" />
                                <p className={`text-xs font-bold ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>No notifications</p>
                            </div>
                        ) : (
                            notifications.map(n => {
                                const { icon: Icon, color, bg } = ICON_MAP[n.type] || ICON_MAP.info;
                                return (
                                    <button
                                        key={n.id}
                                        onClick={() => markRead(n.id)}
                                        className={`w-full flex items-start gap-3 px-5 py-4 text-left transition-colors border-b last:border-0 ${
                                            isDarkMode ? 'border-white/5' : 'border-slate-50'
                                        } ${n.read ? '' : (isDarkMode ? 'bg-white/[0.01]' : 'bg-slate-50/30')}`}
                                    >
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${bg}`}>
                                            <Icon size={18} className={color} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className={`text-xs font-black uppercase tracking-wide truncate ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                    {n.title}
                                                </p>
                                                {!n.read && (
                                                    <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                                                )}
                                            </div>
                                            <p className={`text-[11px] font-medium leading-tight ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                                                {n.message}
                                            </p>
                                            <p className={`text-[10px] font-bold uppercase tracking-wider mt-1.5 ${isDarkMode ? 'text-slate-700' : 'text-slate-300'}`}>
                                                {n.time}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationCenter;
