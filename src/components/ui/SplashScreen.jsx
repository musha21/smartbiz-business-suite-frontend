import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import PlatformLogo from './PlatformLogo';

const SplashScreen = ({ onComplete }) => {
    const { isDarkMode } = useTheme();
    const [visible, setVisible] = useState(true);
    const [fadeOut, setFadeOut] = useState(false);

    useEffect(() => {
        const fadeTimer = setTimeout(() => setFadeOut(true), 1800);
        const hideTimer = setTimeout(() => {
            setVisible(false);
            onComplete?.();
        }, 2300);

        return () => {
            clearTimeout(fadeTimer);
            clearTimeout(hideTimer);
        };
    }, [onComplete]);

    if (!visible) return null;

    return (
        <div
            className={`fixed inset-0 z-[100] flex flex-col items-center justify-center transition-opacity duration-500 ${fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
                } ${isDarkMode ? 'bg-[#0c0d10]' : 'bg-white'}`}
        >
            {/* Logo Mark */}
            <div className="relative mb-12">
                <PlatformLogo height={80} />
                {/* Orbiting dot */}
                <div className="absolute -inset-4 animate-spin" style={{ animationDuration: '3s' }}>
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.8)]" />
                </div>
            </div>

            {/* Brand Name */}
          

            {/* Tagline */}
            <p
                className={`text-[10px] font-black uppercase tracking-[0.3em] mb-12 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'
                    }`}
            >
                Business Intelligence
            </p>

            {/* Progress Bar */}
            <div className={`w-56 h-1 rounded-full overflow-hidden ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
                <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full animate-[load_2s_ease-out_forwards]"
                    style={{
                        animationName: 'splashLoad',
                        animationDuration: '2s',
                        animationTimingFunction: 'ease-out',
                        animationFillMode: 'forwards',
                    }}
                />
            </div>

            {/* Loading Text */}
            <p
                className={`mt-6 text-[10px] font-black uppercase tracking-[0.2em] animate-pulse ${isDarkMode ? 'text-slate-700' : 'text-slate-300'
                    }`}
            >
                Loading your workspace
            </p>

            <style>{`
                @keyframes splashLoad {
                    0% { width: 0%; }
                    40% { width: 60%; }
                    100% { width: 100%; }
                }
            `}</style>
        </div>
    );
};

export default SplashScreen;
