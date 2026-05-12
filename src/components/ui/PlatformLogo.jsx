import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import lightLogo from '../../assets/smarbiz-lightmood.png';
import darkLogo from '../../assets/smartbiz-darkmmod logo.png';

/**
 * PlatformLogo Component
 * Strictly used for SmartBiz Platform Branding (Auth, Splash, Admin)
 * This ensures strict isolation from Tenant/Business Branding
 * Automatically switches between light and dark logos based on theme
 */
const PlatformLogo = ({ height = 100, className = "", forceDark = false }) => {
    const { isDarkMode } = useTheme();
    const useDarkLogo = forceDark || isDarkMode;

    return (
        <div className={`flex items-center ${className}`}>
            <img
                src={useDarkLogo ? darkLogo : lightLogo}
                alt="SmartBiz Platform"
                className="object-contain"
                style={{ height }}
            />
        </div>
    );
};

export default PlatformLogo;
