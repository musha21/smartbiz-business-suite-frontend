import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';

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
            className={`fixed inset-0 z-[100] flex flex-col items-center justify-center transition-opacity duration-500 ${
                fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
            } ${isDarkMode ? 'bg-[#0c0d10]' : 'bg-white'}`}
        >
            {/* Logo Mark */}
            <div className="relative mb-10">
                <div className="w-24 h-24 rounded-[28px] bg-gradient-to-tr from-indigo-600 to-violet-700 flex items-center justify-center shadow-2xl shadow-indigo-600/30 animate-pulse">
                    <span className="text-white font-black text-4xl italic tracking-tighter">SB</span>
                </div>
                {/* Orbiting dot */}
                <div className="absolute inset-0 animate-spin" style={{ animationDuration: '2s' }}>
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
                </div>
            </div>

            {/* Brand Name */}
            <h1
                className={`text-5xl font-black italic uppercase tracking-tighter leading-none mb-3 ${
                    isDarkMode ? 'text-white' : 'text-slate-900'
                }`}
            >
                SmartBiz
            </h1>

            {/* Tagline */}
            <p
                className={`text-[10px] font-black uppercase tracking-[0.3em] mb-12 ${
                    isDarkMode ? 'text-slate-600' : 'text-slate-400'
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
                className={`mt-6 text-[10px] font-black uppercase tracking-[0.2em] animate-pulse ${
                    isDarkMode ? 'text-slate-700' : 'text-slate-300'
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
