import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import {
    Package,
    Users,
    FileText,
    CreditCard,
    Inbox,
    Truck,
    Layers,
    BarChart3,
    SearchX
} from 'lucide-react';

const ICON_MAP = {
    products: Package,
    customers: Users,
    suppliers: Truck,
    invoices: FileText,
    expenses: CreditCard,
    batches: Layers,
    reports: BarChart3,
    default: Inbox,
};

const EmptyState = ({
    icon = 'default',
    title = 'No Data Found',
    description = 'There is nothing to display here yet.',
    actionLabel,
    actionPath,
    onAction,
    compact = false,
}) => {
    const { isDarkMode } = useTheme();
    const navigate = useNavigate();
    const Icon = ICON_MAP[icon] || ICON_MAP.default;

    return (
        <div className={`flex flex-col items-center justify-center text-center ${compact ? 'py-12' : 'py-20'}`}>
            <div
                className={`${compact ? 'w-14 h-14' : 'w-20 h-20'} rounded-[22px] flex items-center justify-center mb-6
                    ${isDarkMode ? 'bg-white/[0.03] border border-white/5' : 'bg-slate-50 border border-slate-100'}`}
            >
                <Icon
                    size={compact ? 24 : 32}
                    className={`${isDarkMode ? 'text-slate-600' : 'text-slate-300'}`}
                    strokeWidth={1.5}
                />
            </div>

            <h3
                className={`${compact ? 'text-sm' : 'text-lg'} font-black italic uppercase tracking-tight mb-2
                    ${isDarkMode ? 'text-white' : 'text-slate-900'}`}
            >
                {title}
            </h3>
            <p
                className={`${compact ? 'text-[11px]' : 'text-xs'} font-bold uppercase tracking-widest mb-6 max-w-sm
                    ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}
            >
                {description}
            </p>

            {(actionLabel || onAction) && (
                <button
                    onClick={() => {
                        if (onAction) onAction();
                        else if (actionPath) navigate(actionPath);
                    }}
                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-[18px] font-black uppercase tracking-widest text-[10px]
                        border transition-all active:scale-95
                        ${isDarkMode
                            ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-500'
                            : 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-500'
                        }`}
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
};

export default EmptyState;
