import React from 'react';
import { Zap, Shield, Cloud, Boxes, CreditCard, BarChart3 } from 'lucide-react';

const integrations = [
    { icon: Zap, label: 'Zapier' },
    { icon: Shield, label: 'Stripe' },
    { icon: Cloud, label: 'AWS' },
    { icon: Boxes, label: 'Shopify' },
    { icon: CreditCard, label: 'PayPal' },
    { icon: BarChart3, label: 'Analytics' },
];

const TrustBar = () => {
    return (
        <section className="py-12" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="max-w-7xl mx-auto px-6 lg:px-8 reveal">
                <p className="text-center text-sm text-slate-500 mb-6">Integrated with the tools you already use</p>
                <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-14">
                    {integrations.map((item) => (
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
