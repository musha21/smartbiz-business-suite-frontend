import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const NetworkStatus = () => {
    const { isDarkMode } = useTheme();
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const onOnline = () => { setIsOnline(true); setVisible(true); };
        const onOffline = () => { setIsOnline(false); setVisible(true); };

        window.addEventListener('online', onOnline);
        window.addEventListener('offline', onOffline);

        return () => {
            window.removeEventListener('online', onOnline);
            window.removeEventListener('offline', onOffline);
        };
    }, []);

    // Auto-hide after going back online
    useEffect(() => {
        if (isOnline) {
            const t = setTimeout(() => setVisible(false), 3000);
            return () => clearTimeout(t);
        }
    }, [isOnline]);

    if (!visible) return null;

    return (
        <div
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] flex items-center gap-3 px-6 py-3 rounded-full shadow-lg border animate-in slide-in-from-bottom-4 ${
                isOnline
                    ? (isDarkMode ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-600')
                    : (isDarkMode ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-rose-50 border-rose-200 text-rose-600')
            }`}
        >
            {isOnline ? <Wifi size={18} /> : <WifiOff size={18} />}
            <span className="text-xs font-black uppercase tracking-wider">
                {isOnline ? 'Connection restored' : 'You are offline'}
            </span>
        </div>
    );
};

export default NetworkStatus;
