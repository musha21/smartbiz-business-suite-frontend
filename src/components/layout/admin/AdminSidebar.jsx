import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import {
    Dashboard as DashboardIcon,
    Business as BusinessIcon,
    History as HistoryIcon,
    Psychology as AIUsageIcon,
    Layers as PlansIcon,
    CreditCard as CreditCardIcon,
    ChatBubbleOutline as TestimonialsIcon,
    Image as ImageIcon,
    HelpOutline as FAQIcon,
    TrendingUp as StatsIcon,
    Web as HeroIcon,
    Settings as IntegrationsIcon,
    VpnKey as ApiKeyIcon,
    ChevronLeft
} from '@mui/icons-material';
import AssignSubscriptionModal from '../../../pages/admin/AssignSubscriptionModal';

import PlatformLogo from '../../ui/PlatformLogo';

const AdminSidebar = () => {
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const location = useLocation();

    const menuGroups = [
        {
            title: 'Overview',
            items: [
                { name: 'Dashboard', path: '/admin/dashboard', icon: <DashboardIcon sx={{ fontSize: 20 }} /> }
            ]
        },
        {
            title: 'Management',
            items: [
                { name: 'Subscription Plans', path: '/admin/plans', icon: <PlansIcon sx={{ fontSize: 20 }} /> },
                { name: 'Partner Logos', path: '/admin/partner-logos', icon: <ImageIcon sx={{ fontSize: 20 }} /> },
                { name: 'Testimonials', path: '/admin/testimonials', icon: <TestimonialsIcon sx={{ fontSize: 20 }} /> },
                { name: 'FAQs', path: '/admin/faqs', icon: <FAQIcon sx={{ fontSize: 20 }} /> },
                { name: 'Landing Stats', path: '/admin/stats', icon: <StatsIcon sx={{ fontSize: 20 }} /> }
            ]
        },
        {
            title: 'Insights',
            items: [
                { name: 'Hero Content', path: '/admin/hero', icon: <HeroIcon sx={{ fontSize: 20 }} /> },
                { name: 'Integrations', path: '/admin/integrations', icon: <IntegrationsIcon sx={{ fontSize: 20 }} /> }
            ]
        },
        {
            title: 'Operations',
            items: [
                { name: 'Businesses', path: '/admin/businesses', icon: <BusinessIcon sx={{ fontSize: 20 }} /> },
                { name: 'Usage Logs', path: '/admin/usage-logs', icon: <HistoryIcon sx={{ fontSize: 20 }} /> }
            ]
        },
        {
            title: 'AI',
            items: [
                { name: 'AI Analytics', path: '/admin/ai-usage', icon: <AIUsageIcon sx={{ fontSize: 20 }} /> },
                { name: 'AI Settings', path: '/admin/ai-settings', icon: <ApiKeyIcon sx={{ fontSize: 20 }} /> }
            ]
        }
    ];

    return (
        <aside className={`${isCollapsed ? 'w-20' : 'w-64'} bg-[#0c0d10] border-r border-white/5 text-slate-400 min-h-screen flex flex-col font-sans transition-all duration-300 relative z-50`}>
            {/* Logo Section */}
            <div className={`p-6 pb-8 flex items-center justify-center relative ${isCollapsed ? 'h-24' : 'h-32'}`}>
                {isCollapsed ? (
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-white text-xl shadow-lg shadow-indigo-600/20">
                        SB
                    </div>
                ) : (
                    <PlatformLogo height={64} className="w-full justify-center" />
                )}
                
                <button 
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="absolute -right-3 top-10 bg-[#15161c] border border-white/10 rounded-full p-1 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/50 transition-all z-10 hidden lg:block"
                >
                    <ChevronLeft sx={{ fontSize: 16 }} className={`transform transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
                </button>
            </div>

            {/* Navigation */}
            <div className={`flex-1 overflow-y-auto custom-scrollbar ${isCollapsed ? 'px-3' : 'px-6'}`}>
                {menuGroups.map((group, idx) => (
                    <div key={idx} className="mb-6 last:mb-0">
                        {!isCollapsed ? (
                            <p className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-600 mb-3 opacity-70 px-2">
                                {group.title}
                            </p>
                        ) : (
                            <div className="mx-4 my-4 border-b border-white/5" />
                        )}
                        <nav className="space-y-1">
                            {group.items.map((item) => {
                                const active = location.pathname === item.path;
                                return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    title={isCollapsed ? item.name : undefined}
                                    className={({ isActive }) => `
                                        flex items-center ${isCollapsed ? 'justify-center' : 'justify-between gap-3'} px-3 py-3 rounded-xl transition-all duration-200 group
                                        ${isActive
                                            ? 'bg-white/5 text-white'
                                            : 'hover:text-white hover:bg-white/5'}
                                    `}
                                >
                                    <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
                                        <span className={`transition-opacity ${active ? 'opacity-100 text-indigo-400' : 'opacity-70 group-hover:opacity-100'}`}>
                                            {item.icon}
                                        </span>
                                        {!isCollapsed && (
                                            <span className="font-semibold text-sm tracking-wide">{item.name}</span>
                                        )}
                                    </div>
                                    {!isCollapsed && item.badge && (
                                        <span className="bg-indigo-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                                            {item.badge}
                                        </span>
                                    )}
                                </NavLink>
                                );
                            })}
                        </nav>
                    </div>
                ))}
            </div>

            {/* Bottom Actions */}
            <div className={`mt-auto p-4 space-y-4 border-t border-white/5 ${isCollapsed ? 'px-3' : 'px-6'}`}>
                <div className={`bg-white/5 ${isCollapsed ? 'p-2 justify-center' : 'p-3'} rounded-xl border border-white/5 flex items-center gap-3`}>
                    <div className="w-9 h-9 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-black text-xs shrink-0">
                        AD
                    </div>
                    {!isCollapsed && (
                        <div className="overflow-hidden">
                            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-0.5">Super Admin</p>
                            <p className="text-sm font-bold text-white truncate">Admin User</p>
                        </div>
                    )}
                </div>

                <button
                    onClick={() => setIsAssignModalOpen(true)}
                    title={isCollapsed ? 'Provision Plan' : undefined}
                    className={`w-full flex items-center justify-center gap-2 bg-indigo-600 text-white ${isCollapsed ? 'py-3 rounded-lg' : 'py-3.5 rounded-xl'} font-bold text-xs uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98]`}
                >
                    <CreditCardIcon sx={{ fontSize: 16 }} />
                    {!isCollapsed && <span>Provision Plan</span>}
                </button>
            </div>

            <AssignSubscriptionModal
                isOpen={isAssignModalOpen}
                onClose={() => setIsAssignModalOpen(false)}
            />
        </aside>
    );
};

export default AdminSidebar;
