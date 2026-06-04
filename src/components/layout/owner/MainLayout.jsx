import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Breadcrumb from '../../ui/Breadcrumb';
import NetworkStatus from '../../ui/NetworkStatus';
import FloatingActionButton from '../../ui/FloatingActionButton';
import ChatbotWidget from '../../ui/ChatbotWidget';
import { useTheme } from '../../../context/ThemeContext';
import { Plus } from 'lucide-react';
import { useCurrentSession } from '../../../hooks/useCashRegister';
import { useAuth } from '../../../context/AuthContext';
import { getToken } from '../../../api/tokenProvider';
import OpenRegisterModal from '../../pos/OpenRegisterModal';

function parseJwt(token) {
  try { return JSON.parse(atob(token.split('.')[1])); } catch { return {}; }
}

const FAB_ROUTES = {
    '/products': { icon: Plus, path: '/products' },
    '/customers': { icon: Plus, path: '/customers' },
    '/suppliers': { icon: Plus, path: '/suppliers' },
    '/expenses': { icon: Plus, path: '/expenses' },
    '/invoices': { icon: Plus, path: '/pos' },
    '/purchase-orders': { icon: Plus, path: '/purchase-orders' },
};

const MainLayout = () => {
    const { isDarkMode } = useTheme();
    const { profile, user } = useAuth();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const [pageKey, setPageKey] = useState(location.pathname);
    const [showRegisterPrompt, setShowRegisterPrompt] = useState(false);

    const jwtPayload = parseJwt(getToken() || '');
    const businessId = profile?.id || user?.businessId || jwtPayload?.businessId;
    
    const { data: currentSessionData, isLoading: sessionLoading } = useCurrentSession(businessId);

    // Scroll to top on every route change
    React.useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [location.pathname]);

    // Track page changes for transition
    React.useEffect(() => {
        setPageKey(location.pathname + Date.now());
    }, [location.pathname]);

    // Check for active register session on load
    React.useEffect(() => {
        if (!sessionLoading) {
            const hasSeenPrompt = sessionStorage.getItem('hasSeenRegisterPrompt');
            // If no active session and haven't prompted yet in this tab
            if (!currentSessionData?.data && !hasSeenPrompt && businessId) {
                setShowRegisterPrompt(true);
                sessionStorage.setItem('hasSeenRegisterPrompt', 'true');
            }
        }
    }, [sessionLoading, currentSessionData, businessId]);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    const fab = FAB_ROUTES[location.pathname];

    return (
        <div className={`flex min-h-screen font-sans ${isDarkMode ? 'bg-[#0c0d10] text-[#e2e8f0]' : 'bg-slate-50 text-slate-900'}`}>
            {/* Sidebar Overlay for Mobile */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[50] lg:hidden animate-in fade-in duration-300"
                    onClick={toggleSidebar}
                />
            )}

            {/* Sidebar */}
            <div className={`
                print:hidden fixed inset-y-0 left-0 z-[60] lg:relative lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 transition-transform duration-300 ease-in-out
                ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <Sidebar />
            </div>

            <div className="flex-1 flex flex-col min-w-0">
                <Navbar onMenuClick={toggleSidebar} />
                <main className={`flex-1 p-4 md:p-8 ${isDarkMode ? 'bg-[#0c0d10]' : 'bg-slate-50'}`}>
                    <div className="w-full mx-auto max-w-[1600px]">
                        <div className="print:hidden"><Breadcrumb /></div>
                        <div
                            key={pageKey}
                            className="animate-in fade-in slide-in-from-bottom-2 duration-300"
                        >
                            <Outlet />
                        </div>
                    </div>
                </main>
            </div>

            <NetworkStatus />
            <ChatbotWidget />
            {fab && (
                <FloatingActionButton
                    icon={fab.icon}
                    onClick={() => navigate(fab.path)}
                />
            )}

            <OpenRegisterModal 
                isOpen={showRegisterPrompt} 
                onClose={() => setShowRegisterPrompt(false)} 
            />
        </div>
    );
};


export default MainLayout;
