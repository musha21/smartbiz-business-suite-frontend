import React from 'react';
import platformLogo from '../../assets/smarbiz-lightmood.png';

/**
 * PlatformLogo Component
 * Strictly used for SmartBiz Platform Branding (Auth, Splash, Admin)
 * This ensures strict isolation from Tenant/Business Branding
 */
const PlatformLogo = ({ height = 100, className = "" }) => {
    return (
        <div className={`flex items-center ${className}`}>
            <img
                src={platformLogo}
                alt="SmartBiz Platform"
                className="object-contain"
                style={{ height }}
            />
        </div>
    );
};

export default PlatformLogo;
