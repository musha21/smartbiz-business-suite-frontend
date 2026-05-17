import React, { useState, useEffect } from 'react';
import { Zap, Shield, Cloud, Boxes, CreditCard, BarChart3 } from 'lucide-react';
import axios from 'axios';

const defaultIntegrations = [
    { icon: 'Zap', label: 'Zapier' },
    { icon: 'Shield', label: 'Stripe' },
    { icon: 'Cloud', label: 'AWS' },
    { icon: 'Boxes', label: 'Shopify' },
    { icon: 'CreditCard', label: 'PayPal' },
    { icon: 'BarChart3', label: 'Analytics' },
];

const iconMap = {
    Zap, Shield, Cloud, Boxes, CreditCard, BarChart3
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/v1/api';

const TrustBar = () => {
    const [apiIntegrations, setApiIntegrations] = useState([]);

    useEffect(() => {
        const fetchIntegrations = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/public/integrations`);
                const data = response.data;
                const list = (data?.success && data?.data) ? data.data : (Array.isArray(data) ? data : []);
                // Filter only active and map icons
                setApiIntegrations(list
                    .filter(i => i.active !== false)
                    .map(i => ({
                        ...i,
                        icon: iconMap[i.icon] || Zap
                    }))
                );
            } catch (error) {
                console.error('Failed to fetch integrations:', error);
                setApiIntegrations([]);
            }
        };
        fetchIntegrations();
    }, []);

    // Use API data if available, otherwise fallback to defaults
    const displayIntegrations = apiIntegrations.length > 0 
        ? apiIntegrations 
        : defaultIntegrations.map(i => ({ ...i, icon: iconMap[i.icon] }));
    return (
        <section className="py-12" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="max-w-7xl mx-auto px-6 lg:px-8 reveal">
                <p className="text-center text-sm text-slate-500 mb-6">Integrated with the tools you already use</p>
                <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-14">
                    {displayIntegrations.map((item) => (
                        <div key={item.label} className="flex items-center gap-2 text-slate-500 hover:text-blue-400 transition-colors">
                            <item.icon size={20} />
                            <span className="text-sm font-medium">{item.label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default TrustBar;
