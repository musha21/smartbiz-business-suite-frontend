import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import {
    Search,
    LogOut,
    ShieldCheck,
    Cpu,
    Activity,
    Sun,
    Moon,
    Menu,
    HelpCircle,
    Zap
} from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { IconButton, Tooltip } from '@mui/material';
import CommandPalette from '../../ui/CommandPalette';
import NotificationCenter from '../../ui/NotificationCenter';
import OnboardingModal, { OnboardingHelpButton } from '../../ui/OnboardingModal';

const Navbar = ({ onMenuClick }) => {

    const { logout, profile } = useAuth();
    const { isDarkMode, toggleTheme } = useTheme();
    const [cmdOpen, setCmdOpen] = useState(false);
    const [showHelpModal, setShowHelpModal] = useState(false);

    return (
        <>
            <CommandPalette isOpen={cmdOpen} onClose={() => setCmdOpen(false)} />
            <header className={`print:hidden h-24 border-b px-6 md:px-12 flex items-center justify-between gap-6 md:gap-12 sticky top-0 z-20 ${isDarkMode ? 'bg-[#0c0d10] border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
            {/* Mobile Menu Toggle */}
            <button
                onClick={onMenuClick}
                className={`lg:hidden p-3 rounded-xl transition-all ${isDarkMode ? 'bg-white/5 text-slate-400 hover:text-white' : 'bg-slate-50 text-slate-500 hover:text-slate-900'}`}
            >
                <Menu size={20} />
            </button>

            {/* Left Section: Business Identity */}
            <div className="flex items-center gap-10 flex-1">

                <Link to="/profile" className={`hidden lg:flex items-center gap-5 py-3 px-8 border rounded-[24px] group transition-all hover:opacity-80 ${isDarkMode ? 'bg-white/[0.03] border-white/5 hover:bg-white/[0.05]' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}>
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shadow-lg shadow-emerald-500/5">
                        <Activity size={24} />
                    </div>
                    <div>
                        <h2 className={`text-sm font-black uppercase tracking-wider leading-none mb-1.5 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                            {profile?.businessName || 'SmartBiz'}
                        </h2>
                        <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                            <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Live Infrastructure</span>
                        </div>
                    </div>
                </Link>

                <button
                    onClick={() => setCmdOpen(true)}
                    className="relative max-w-xl w-full hidden xl:block group text-left"
                >
                    <Search className={`absolute left-5 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-600 group-focus-within:text-indigo-400' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={20} />
                    <div
                        className={`w-full pl-14 pr-6 py-4 border rounded-[22px] text-sm font-bold outline-none cursor-pointer ${isDarkMode ? 'bg-white/5 border-white/5 text-white placeholder:text-slate-700 focus:ring-1 focus:ring-indigo-500/30 focus:bg-white/[0.08]' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-1 focus:ring-indigo-500/30 focus:bg-white'}`}
                    >
                        <span className={`${isDarkMode ? 'text-slate-600' : 'text-slate-400'} font-bold`}>Search pages, features...</span>
                    </div>
                    <kbd className={`absolute right-5 top-1/2 -translate-y-1/2 hidden lg:inline-block px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${isDarkMode ? 'text-slate-600 border-white/10' : 'text-slate-400 border-slate-200'}`}>
                        ⌘K
                    </kbd>
                </button>
            </div>

            {/* Right Section: Actions */}
            <div className="flex items-center gap-6">
                <div className={`hidden md:flex items-center gap-3 pr-6 border-r ${isDarkMode ? 'border-white/5' : 'border-slate-200'}`}>
                    <Tooltip title="POS Terminal">
                        <Link to="/pos">
                            <IconButton
                                className={`w-12 h-12 rounded-xl ${isDarkMode ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
                                sx={{
                                    border: isDarkMode ? '1px solid rgba(16,185,129,0.2)' : '1px solid rgba(16,185,129,0.2)',
                                    borderRadius: '16px',
                                }}
                            >
                                <Zap size={20} />
                            </IconButton>
                        </Link>
                    </Tooltip>
                    <Tooltip title="Help & Getting Started">
                        <IconButton
                            onClick={() => setShowHelpModal(true)}
                            className={`w-12 h-12 rounded-xl ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}
                            sx={{
                                border: isDarkMode ? '1px solid rgba(99,102,241,0.2)' : '1px solid rgba(99,102,241,0.2)',
                                borderRadius: '16px',
                            }}
                        >
                            <HelpCircle size={20} />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}>
                        <IconButton
                            onClick={toggleTheme}
                            className={`w-12 h-12 rounded-xl ${isDarkMode ? 'bg-white/5 text-amber-500 hover:bg-white/10' : 'bg-slate-50 text-indigo-600 hover:bg-slate-100'}`}
                            sx={{
                                border: isDarkMode ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(0,0,0,0.05)',
                                borderRadius: '16px',
                            }}
                        >
                            {isDarkMode
                                ? <Sun size={20} color="#f59e0b" />
                                : <Moon size={20} color="#1f2937" />
                            }
                        </IconButton>
                    </Tooltip>
                </div>

                <div className="flex items-center gap-4">
                    {/* <NotificationCenter /> */}

                    <div className="flex flex-col items-end hidden sm:flex">
                        <span className={`text-[10px] font-black uppercase tracking-widest leading-none mb-1 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>Status</span>
                        <div className="flex items-center gap-1.5 opacity-60">
                            <ShieldCheck size={12} className="text-emerald-500" />
                            <span className={`text-[9px] font-black uppercase tracking-widest italic ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Secure</span>
                        </div>
                    </div>

                    <button
                        onClick={logout}
                        className={`flex items-center gap-3 px-8 py-3.5 border rounded-[20px] font-black uppercase tracking-widest text-[10px] group ${isDarkMode ? 'bg-[#15161c] border-white/5 text-slate-300 hover:bg-rose-500 hover:text-white hover:border-rose-500' : 'bg-white border-slate-200 text-slate-600 hover:bg-rose-500 hover:text-white hover:border-rose-500'}`}
                    >
                        <LogOut size={16} />
                        <span>Logout</span>
                    </button>
                </div>
            </div>
            
            {/* Help Onboarding Modal */}
            <OnboardingModal 
                forceShow={showHelpModal} 
                onCloseCallback={() => setShowHelpModal(false)} 
            />
        </header>
        </>
    );
};

export default Navbar;
