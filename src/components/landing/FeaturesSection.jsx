import React from 'react';
import { 
    Package, 
    Receipt, 
    BarChart3, 
    Users, 
    Truck, 
    Smartphone,
    ArrowRight
} from 'lucide-react';

const features = [
    {
        icon: Package,
        title: 'Inventory Management',
        description: 'Track stock levels, manage batches, and get low stock alerts. Never run out of products again.',
        color: 'from-sky-500 to-cyan-500',
        size: 'large',
    },
    {
        icon: Receipt,
        title: 'Invoicing & POS',
        description: 'Create professional invoices and process sales with our integrated point-of-sale system.',
        color: 'from-violet-500 to-purple-500',
        size: 'small',
    },
    {
        icon: BarChart3,
        title: 'Analytics & Reports',
        description: 'Get real-time insights into your business performance with AI-powered analytics dashboards.',
        color: 'from-emerald-500 to-teal-500',
        size: 'small',
    },
    {
        icon: Users,
        title: 'Customer Management',
        description: 'Build stronger relationships with customer profiles, purchase history, and communication tools.',
        color: 'from-amber-500 to-orange-500',
        size: 'large',
    },
    {
        icon: Truck,
        title: 'Supplier Management',
        description: 'Manage supplier relationships, track orders, and optimize your supply chain efficiently.',
        color: 'from-rose-500 to-pink-500',
        size: 'small',
    },
    {
        icon: Smartphone,
        title: 'Mobile App',
        description: 'Coming soon! Manage your business on the go with our iOS and Android applications.',
        color: 'from-indigo-500 to-blue-500',
        size: 'small',
        comingSoon: true,
    },
];

const FeaturesSection = () => {
    return (
        <section id="features" className="py-24 relative bg-black">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
                .saas-font { font-family: 'Poppins', sans-serif; }
                
                .feature-card {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                .feature-card:hover {
                    transform: translateY(-8px);
                    border-color: rgba(75, 85, 99, 0.6);
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
                }
                
                .feature-icon {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                .feature-card:hover .feature-icon {
                    transform: scale(1.15) rotate(5deg);
                    background: rgba(255, 255, 255, 0.1);
                }
            `}</style>
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center mb-16 reveal">
                    <span className="saas-font inline-block px-4 py-1.5 rounded-full text-xs font-medium mb-4 border border-gray-700 bg-gray-800/50 text-gray-400">
                        Complete ERP Solution
                    </span>
                    <h2 
                        className="saas-font text-3xl sm:text-4xl lg:text-5xl font-medium mb-4"
                        style={{
                            background: "linear-gradient(to bottom, #ffffff, #ffffff, rgba(255, 255, 255, 0.6))",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            backgroundClip: "text",
                            letterSpacing: "-0.03em"
                        }}
                    >
                        Everything You Need to<br />Scale Your Business
                    </h2>
                    <p className="saas-font text-base text-gray-400 max-w-2xl mx-auto">
                        Six powerful modules working seamlessly together in one intuitive platform.
                    </p>
                </div>

                {/* Bento Grid Layout */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 reveal-stagger">
                    {features.map((feature, index) => (
                        <div 
                            key={feature.title}
                            className="saas-font feature-card group relative rounded-2xl p-6 border border-gray-800 bg-gray-900/30 overflow-hidden"
                        >
                            {/* Hover Glow Effect */}
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
                            
                            {/* Icon */}
                            <div className="feature-icon w-12 h-12 rounded-xl bg-gray-800 flex items-center justify-center mb-4 relative z-10">
                                <feature.icon size={24} className="text-gray-300" />
                            </div>

                            {/* Content */}
                            <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                                {feature.title}
                                {feature.comingSoon && (
                                    <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-gray-800 text-gray-400">
                                        Soon
                                    </span>
                                )}
                            </h3>
                            <p className="text-gray-400 text-sm leading-relaxed mb-4">
                                {feature.description}
                            </p>

                            {/* Learn More Link */}
                            {!feature.comingSoon && (
                                <button className="inline-flex items-center gap-1 text-sm font-medium text-gray-400 hover:text-white transition-colors group/link">
                                    Learn more
                                    <ArrowRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FeaturesSection;
