import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const LABEL_MAP = {
    dashboard: 'Dashboard',
    products: 'Inventory',
    customers: 'Customers',
    suppliers: 'Suppliers',
    invoices: 'Invoices',
    expenses: 'Expenses',
    batches: 'Batches',
    intelligence: 'AI Intelligence',
    subscription: 'Subscription',
    usage: 'Usage & Limits',
    profile: 'Profile',
    settings: 'Settings',
    'setup-profile': 'Setup Profile',
    pos: 'POS Terminal',
    archived: 'Archived',
};

const Breadcrumb = () => {
    const { isDarkMode } = useTheme();
    const location = useLocation();
    const pathnames = location.pathname.split('/').filter(Boolean);

    if (pathnames.length < 2) return null;

    // Build segments from path parts
    const segments = [];
    let currentPath = '';
    pathnames.forEach((part, index) => {
        currentPath += `/${part}`;
        const label = LABEL_MAP[part] || part.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        segments.push({
            label,
            path: currentPath,
            isLast: index === pathnames.length - 1,
        });
    });

    return (
        <nav className="flex items-center gap-2 mb-6" aria-label="Breadcrumb">
            <Link
                to="/dashboard"
                className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest transition-colors
                    ${isDarkMode ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-slate-900'}`}
            >
                <Home size={12} />
                Dashboard
            </Link>
            {segments.map((segment, i) => (
                <React.Fragment key={i}>
                    <ChevronRight size={12} className={isDarkMode ? 'text-slate-700' : 'text-slate-300'} />
                    {segment.isLast ? (
                        <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                            {segment.label}
                        </span>
                    ) : (
                        <Link
                            to={segment.path}
                            className={`text-[10px] font-black uppercase tracking-widest transition-colors
                                ${isDarkMode ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-slate-900'}`}
                        >
                            {segment.label}
                        </Link>
                    )}
                </React.Fragment>
            ))}
        </nav>
    );
};

export default Breadcrumb;
