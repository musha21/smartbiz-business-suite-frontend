import { NavLink, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import { useState, useEffect, useCallback } from 'react';
import {
    LayoutDashboard,
    Users,
    UserPlus,
    Truck,
    Package,
    Layers,
    CreditCard,
    FileText,
    Crown,
    ChevronDown,
    LogOut,
    Sparkles,
    Activity,
    Zap,
    ClipboardList,
    Bell,
    Wallet,
    Lock,
    Unlock,
    Receipt,
    ChevronLeft,
    Settings,
    Building2,
    UserCog,
    TrendingUp,
    BarChart2,
    Plug,
} from 'lucide-react';
import { PERMISSIONS, hasPermission } from '../../../utils/permissionUtils';

const SECTIONS = [
    {
        title: 'Core',
        items: [
            { name: 'Dashboard',    path: '/dashboard',       icon: LayoutDashboard, permission: PERMISSIONS.DASHBOARD_VIEW },
            { name: 'POS Terminal', path: '/pos',             icon: Zap,             permission: PERMISSIONS.POS_ACCESS },
        ],
    },
    {
        title: 'Stock',
        items: [
            { name: 'Inventory', path: '/products', icon: Package, permission: PERMISSIONS.INVENTORY_MANAGE },
            { name: 'Batches',   path: '/batches',  icon: Layers,  permission: PERMISSIONS.INVENTORY_MANAGE },
        ],
    },
    {
        title: 'People',
        items: [
            { name: 'Customers', path: '/customers', icon: Users, permission: PERMISSIONS.CUSTOMERS_MANAGE },
            { name: 'Walk-In', path: '/customers/walk-in', icon: UserPlus, permission: PERMISSIONS.CUSTOMERS_MANAGE },
            { name: 'Suppliers', path: '/suppliers', icon: Truck,  permission: PERMISSIONS.SUPPLIERS_MANAGE },
        ],
    },
    {
        title: 'Procurement',
        items: [
            { name: 'Purchase Orders', path: '/purchase-orders', icon: ClipboardList, permission: PERMISSIONS.INVENTORY_MANAGE },
        ],
    },
    {
        title: 'Finance',
        items: [
            { name: 'Expenses',         path: '/expenses',   icon: CreditCard, permission: PERMISSIONS.EXPENSES_MANAGE },
            { name: 'Invoices',         path: '/invoices',   icon: FileText,   permission: PERMISSIONS.REPORTS_VIEW },
            { name: 'Open Register',    path: '/pos/open',   icon: Unlock,     permission: PERMISSIONS.POS_ACCESS },
            { name: 'Close Register',   path: '/pos/close',  icon: Lock,       permission: PERMISSIONS.POS_ACCESS },
            { name: 'Register Report',  path: '/pos/report', icon: Receipt,    permission: PERMISSIONS.REPORTS_VIEW },
        ],
    },
    {
        title: 'Reports',
        items: [
            { name: 'Sales',          path: '/reports/sales',        icon: BarChart2,   permission: PERMISSIONS.REPORTS_VIEW },
            { name: 'Expenses',       path: '/reports/expenses',     icon: CreditCard,  permission: PERMISSIONS.REPORTS_VIEW },
            { name: 'Purchases',      path: '/reports/purchases',    icon: ClipboardList, permission: PERMISSIONS.REPORTS_VIEW },
            { name: 'Register',       path: '/reports/register',     icon: Wallet,      permission: PERMISSIONS.REPORTS_VIEW },
            { name: 'Profit & Loss',  path: '/reports/profit-loss',  icon: TrendingUp,  permission: PERMISSIONS.REPORTS_VIEW },
            { name: 'Contacts',       path: '/reports/contacts',     icon: Users,       permission: PERMISSIONS.REPORTS_VIEW },
            { name: 'Stock',          path: '/reports/stock',        icon: Package,     permission: PERMISSIONS.REPORTS_VIEW },
        ],
    },
    {
        title: 'Intelligence',
        items: [
            { name: 'AI Intelligence', path: '/intelligence',       icon: Sparkles,  permission: PERMISSIONS.REPORTS_VIEW },
            { name: 'Integrations',    path: '/admin/integrations', icon: Plug,      permission: PERMISSIONS.SETTINGS_MANAGE },
        ],
    },
    {
        title: 'Settings',
        items: [
            { name: 'Business Profile', path: '/profile',      icon: Building2,  permission: PERMISSIONS.SETTINGS_MANAGE },
            { name: 'Settings',         path: '/settings',     icon: Settings,   permission: PERMISSIONS.SETTINGS_MANAGE },
            { name: 'Team',             path: '/team',         icon: UserCog,    permission: PERMISSIONS.TEAM_MANAGE },
            { name: 'Usage & Limits',   path: '/usage',        icon: Activity,   permission: PERMISSIONS.SETTINGS_MANAGE },
            { name: 'Subscription',     path: '/subscription', icon: Crown,      permission: PERMISSIONS.SUBSCRIPTION_MANAGE },
            { name: 'Billing History',  path: '/billing',      icon: Receipt,    permission: PERMISSIONS.SUBSCRIPTION_MANAGE },
        ],
    },
];

const getActiveSectionTitle = (sections, pathname) =>
    sections.find(s => s.items.some(i => i.path === pathname))?.title ?? null;

const Sidebar = () => {
    const { user, profile, logout, completionPercentage } = useAuth();
    const { isDarkMode } = useTheme();
    const location = useLocation();
    const [isCollapsed, setIsCollapsed] = useState(false);

    const filteredSections = SECTIONS.map(s => ({
        ...s,
        items: s.items.filter(i => hasPermission(user, i.permission)),
    })).filter(s => s.items.length > 0);

    const buildInitialCollapsed = useCallback(() => {
        const active = getActiveSectionTitle(filteredSections, location.pathname);
        return Object.fromEntries(
            filteredSections.map(s => [s.title, s.title !== active])
        );
    }, [location.pathname]);

    const [collapsedSections, setCollapsedSections] = useState(buildInitialCollapsed);

    useEffect(() => {
        const active = getActiveSectionTitle(filteredSections, location.pathname);
        if (!active) return;
        setCollapsedSections(prev => {
            if (!prev[active]) return prev;
            return { ...prev, [active]: false };
        });
    }, [location.pathname]);

    const toggleSection = (title) =>
        setCollapsedSections(prev => ({ ...prev, [title]: !prev[title] }));

    const displayName = user?.username || user?.name || user?.fullName || 'Owner';
    const initials = displayName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(w => w[0].toUpperCase())
        .join('');

    return (
        <aside className={`${isCollapsed ? 'w-[68px]' : 'w-60'} h-screen overflow-hidden border-r flex flex-col font-sans transition-all duration-300 ease-in-out print:hidden ${isDarkMode ? 'bg-[#0c0d10] border-white/5 text-slate-400' : 'bg-white border-slate-200 text-slate-600'}`}>

            {/* ── Logo row ── */}
            <div className={`flex items-center ${isCollapsed ? 'justify-center px-0 py-3' : 'gap-3 px-4 py-3'} relative`}>
                <Link to="/profile" className="flex items-center gap-3 min-w-0 group transition-opacity hover:opacity-80">
                    {profile?.logo ? (
                        <img
                            src={profile.logo}
                            alt="Logo"
                            className="w-9 h-9 rounded-xl object-contain shrink-0"
                        />
                    ) : (
                        <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-white text-base shrink-0 shadow-lg shadow-indigo-600/20">
                            {profile?.businessName?.[0]?.toUpperCase() || 'S'}
                        </div>
                    )}
                    {!isCollapsed && (
                        <span className={`text-[13px] font-black truncate leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                            {profile?.businessName || 'SmartBiz'}
                        </span>
                    )}
                </Link>

                <button
                    onClick={() => setIsCollapsed(c => !c)}
                    title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    className={`absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border flex items-center justify-center shadow-sm transition-all z-10 hidden lg:flex
                        ${isDarkMode
                            ? 'bg-[#15161c] border-white/10 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/50'
                            : 'bg-white border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200'}`}
                >
                    <ChevronLeft size={13} className={`transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
                </button>
            </div>

            <div className={`mx-4 border-b my-2 ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`} />

            {/* ── Navigation ── */}
            <div className={`flex-1 overflow-y-auto no-scrollbar pt-1 pb-4 ${isCollapsed ? 'px-2' : 'px-3'}`}>
                {filteredSections.map((section) => {
                    const isOpen = !collapsedSections[section.title];

                    return (
                        <div key={section.title} className="mb-1 last:mb-0">
                            {/* Section header */}
                            {!isCollapsed ? (
                                <button
                                    onClick={() => toggleSection(section.title)}
                                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg group transition-colors duration-150 ${
                                        isDarkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-slate-50'
                                    }`}
                                >
                                    <span className={`text-[10px] font-black uppercase tracking-[0.15em] transition-colors ${
                                        isDarkMode
                                            ? 'text-slate-600 group-hover:text-slate-400'
                                            : 'text-slate-400 group-hover:text-slate-500'
                                    }`}>
                                        {section.title}
                                    </span>
                                    <ChevronDown
                                        size={11}
                                        className={`transition-transform duration-200 ${isOpen ? '' : '-rotate-90'} ${isDarkMode ? 'text-slate-700' : 'text-slate-300'}`}
                                    />
                                </button>
                            ) : (
                                <div className={`h-px mx-2 my-2 ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`} />
                            )}

                            {/* Items */}
                            {(isCollapsed || isOpen) && (
                                <nav className="space-y-0.5 mt-0.5">
                                    {section.items.map((item) => {
                                        const active = location.pathname === item.path;
                                        return (
                                            <NavLink
                                                key={item.path}
                                                to={item.path}
                                                title={isCollapsed ? item.name : undefined}
                                                className={({ isActive }) =>
                                                    `flex items-center ${isCollapsed ? 'justify-center px-0' : 'justify-between px-2'} py-1.5 rounded-xl group transition-colors duration-150
                                                    ${isActive
                                                        ? isDarkMode
                                                            ? 'bg-indigo-500/10 text-white'
                                                            : 'bg-indigo-50 text-indigo-600 shadow-sm shadow-indigo-100'
                                                        : isDarkMode
                                                            ? 'hover:bg-white/[0.03] hover:text-slate-300'
                                                            : 'hover:bg-slate-50 hover:text-slate-900'
                                                    }`
                                                }
                                            >
                                                <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-2.5'}`}>
                                                    <item.icon
                                                        size={16}
                                                        className={`shrink-0 transition-colors ${
                                                            active
                                                                ? 'text-indigo-500'
                                                                : isDarkMode
                                                                    ? 'text-slate-500 group-hover:text-slate-300'
                                                                    : 'text-slate-400 group-hover:text-slate-600'
                                                        }`}
                                                    />
                                                    {!isCollapsed && (
                                                        <span className={`text-[13px] font-semibold truncate ${active ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'}`}>
                                                            {item.name}
                                                        </span>
                                                    )}
                                                </div>
                                                {!isCollapsed && active && (
                                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
                                                )}
                                            </NavLink>
                                        );
                                    })}
                                </nav>
                            )}
                        </div>
                    );
                })}

                {/* Profile completion */}
                {!isCollapsed && completionPercentage < 100 && (
                    <div className={`mt-3 p-3 rounded-xl border ${isDarkMode ? 'bg-indigo-500/5 border-indigo-500/20' : 'bg-indigo-50 border-indigo-200'}`}>
                        <div className="flex justify-between items-center mb-1.5">
                            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-500">Profile</span>
                            <span className="text-[10px] font-black text-indigo-500">{completionPercentage}%</span>
                        </div>
                        <div className={`w-full h-1 rounded-full ${isDarkMode ? 'bg-white/5' : 'bg-white'}`}>
                            <div
                                className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                                style={{ width: `${completionPercentage}%` }}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* ── User / logout ── */}
            <div className={`border-t p-3 ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-2.5'} rounded-xl p-1.5 group ${isDarkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50'}`}>
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-indigo-700 flex items-center justify-center text-white font-bold text-xs shrink-0">
                        {initials}
                    </div>
                    {!isCollapsed && (
                        <div className="flex-1 min-w-0">
                            <p className={`text-[13px] font-bold truncate leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{displayName}</p>
                            <p className="text-[10px] text-slate-500 truncate">{user?.role === 'STAFF' ? 'Staff' : 'Owner'}</p>
                        </div>
                    )}
                    <button
                        onClick={logout}
                        title="Logout"
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isDarkMode ? 'text-slate-500 hover:bg-rose-500/10 hover:text-rose-500' : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'}`}
                    >
                        <LogOut size={15} />
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
