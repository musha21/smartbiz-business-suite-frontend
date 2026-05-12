import React, { useRef } from 'react';
import { Check, Clock, Rocket, Zap, Shield, Sparkles } from 'lucide-react';

const roadmapItems = [
    {
        phase: 'Phase 1',
        title: 'Core Stability & UX Enhancements',
        status: 'completed',
        icon: Check,
        items: [
            'Dark Mode Support',
            'Onboarding Walkthrough',
            'Mobile Responsiveness',
            'Data Export (CSV/Excel)',
            'Skeleton Loading States',
            'Settings Page',
            'Global Search',
            'Notification Center',
            'Empty State Illustrations',
            'Breadcrumb Navigation',
            'Bulk Actions in Data Tables',
            'Keyboard Shortcuts & Hotkeys',
            'Page Transition Animations',
            'Offline Network Indicator',
            'Mobile Floating Action Button',
            'Print-Optimized Styles',
            'Data Density Toggle',
            'PayHere Payment Integration',
            'Subscription Improvements',
        ],
    },
    {
        phase: 'Phase 2',
        title: 'Intelligence & Advanced Features',
        status: 'completed',
        icon: Zap,
        items: [
            'AI-Driven Inventory Alerts',
            'Sales Forecasting',
            'Automated Expense Categorization',
            'Multi-Currency Support',
            'Batch/Expiry Management',
            'Advanced Permissions (RBAC)',
        ],
    },
    {
        phase: 'Phase 3',
        title: 'Ecosystem & Scale',
        status: 'upcoming',
        icon: Rocket,
        items: [
            'Mobile App (React Native)',
            'Offline Mode with Sync',
            'Third-party Integrations',
            'Global CDN',
            'Multi-Region Deployment',
            'Enhanced Security Audit (2FA)',
        ],
    },
];

const RoadmapSection = () => {
    const containerRef = useRef(null);

    const getStatusStyles = (status) => {
        switch (status) {
            case 'completed':
                return {
                    badge: 'bg-gray-800 text-gray-400 border-gray-700',
                    icon: 'bg-gray-700 text-white',
                    line: 'bg-gray-600',
                    dot: 'bg-gray-500',
                };
            case 'in-progress':
                return {
                    badge: 'bg-gray-800/50 text-gray-300 border-gray-700',
                    icon: 'bg-gray-200 text-black',
                    line: 'bg-gradient-to-b from-gray-600 to-gray-800',
                    dot: 'bg-gray-400 animate-pulse',
                };
            case 'upcoming':
                return {
                    badge: 'bg-gray-900/50 text-gray-500 border-gray-800',
                    icon: 'bg-gray-800 text-gray-500',
                    line: 'bg-gray-800',
                    dot: 'bg-gray-700',
                };
            default:
                return {
                    badge: 'bg-gray-900/50 text-gray-500 border-gray-800',
                    icon: 'bg-gray-800 text-gray-500',
                    line: 'bg-gray-800',
                    dot: 'bg-gray-700',
                };
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'completed':
                return 'Completed';
            case 'in-progress':
                return 'In Progress';
            case 'upcoming':
                return 'Coming Soon';
            default:
                return 'Planned';
        }
    };

    return (
        <section id="roadmap" className="py-24 relative bg-black overflow-hidden">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
                .saas-font { font-family: 'Poppins', sans-serif; }
                
                @keyframes slideInLeft {
                    from {
                        opacity: 0;
                        transform: translateX(-30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                
                @keyframes slideInRight {
                    from {
                        opacity: 0;
                        transform: translateX(30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                
                @keyframes float {
                    0%, 100% {
                        transform: translateY(0px);
                    }
                    50% {
                        transform: translateY(-10px);
                    }
                }
                
                @keyframes glow {
                    0%, 100% {
                        box-shadow: 0 0 20px rgba(255, 255, 255, 0.1);
                    }
                    50% {
                        box-shadow: 0 0 40px rgba(255, 255, 255, 0.2);
                    }
                }
                
                .roadmap-card {
                    animation: slideInLeft 0.6s ease-out forwards;
                    opacity: 0;
                }
                
                .roadmap-card:nth-child(even) {
                    animation: slideInRight 0.6s ease-out forwards;
                }
                
                .roadmap-card:nth-child(1) { animation-delay: 0.1s; }
                .roadmap-card:nth-child(2) { animation-delay: 0.2s; }
                .roadmap-card:nth-child(3) { animation-delay: 0.3s; }
                .roadmap-card:nth-child(4) { animation-delay: 0.4s; }
                
                .roadmap-icon-float {
                    animation: float 3s ease-in-out infinite;
                }
                
                .roadmap-card:hover .roadmap-icon-float {
                    animation: glow 2s ease-in-out infinite;
                }
            `}</style>
            
            <div className="max-w-6xl mx-auto px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-16 reveal">
                    <span className="saas-font inline-block px-4 py-1.5 rounded-full text-xs font-medium mb-4 border border-gray-700 bg-gray-800/50 text-gray-400">
                        Our Journey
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
                        Product Roadmap
                    </h2>
                    <p className="saas-font text-base text-gray-400 max-w-2xl mx-auto">
                        Our vision for the future of business management. See what we've built and what's coming next.
                    </p>
                </div>

                {/* Roadmap Timeline */}
                <div ref={containerRef} className="relative">
                    {/* Vertical Line */}
                    <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-gray-700 via-gray-600 to-gray-800 transform md:-translate-x-1/2 hidden md:block" />
                    
                    {/* Mobile Line */}
                    <div className="absolute left-8 top-0 bottom-0 w-px bg-gradient-to-b from-gray-700 via-gray-600 to-gray-800 md:hidden" />

                    {/* Roadmap Items */}
                    <div className="space-y-12">
                        {roadmapItems.map((item, index) => {
                            const styles = getStatusStyles(item.status);
                            const Icon = item.icon;
                            const isEven = index % 2 === 0;

                            return (
                                <div
                                    key={item.phase}
                                    className={`roadmap-card relative flex items-start gap-6 md:gap-0 ${
                                        isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                                    }`}
                                >
                                    {/* Timeline Dot */}
                                    <div className={`absolute left-8 md:left-1/2 w-4 h-4 rounded-full ${styles.dot} transform -translate-x-1/2 mt-6 z-10 ring-4 ring-black`} />
                                    
                                    {/* Content Card */}
                                    <div className={`ml-20 md:ml-0 md:w-5/12 ${
                                        isEven ? 'md:pr-12 md:text-right' : 'md:pl-12 md:text-left'
                                    }`}>
                                        <div className="group relative rounded-2xl p-6 border border-gray-800 bg-gray-900/30 hover:-translate-y-1 hover:border-gray-700 transition-all duration-300">
                                            {/* Status Badge */}
                                            <span className={`saas-font inline-block px-3 py-1 rounded-full text-xs font-medium mb-3 border ${styles.badge}`}>
                                                {getStatusLabel(item.status)}
                                            </span>
                                            
                                            {/* Icon */}
                                            <div className={`roadmap-icon-float w-12 h-12 rounded-xl ${styles.icon} flex items-center justify-center mb-4 ${isEven ? 'md:ml-auto' : ''}`}>
                                                <Icon size={24} />
                                            </div>
                                            
                                            {/* Title */}
                                            <h3 className="saas-font text-xl font-semibold text-white mb-2">
                                                {item.title}
                                            </h3>
                                            <p className="saas-font text-xs text-gray-500 mb-4">
                                                {item.phase}
                                            </p>
                                            
                                            {/* Items List */}
                                            <ul className={`space-y-2 ${isEven ? 'md:text-right' : 'md:text-left'}`}>
                                                {item.items.map((listItem, i) => (
                                                    <li 
                                                        key={i} 
                                                        className={`saas-font text-sm text-gray-400 flex items-center gap-2 ${isEven ? 'md:flex-row-reverse' : ''}`}
                                                    >
                                                        <span className={`w-1.5 h-1.5 rounded-full ${item.status === 'completed' ? 'bg-gray-500' : item.status === 'in-progress' ? 'bg-gray-400' : 'bg-gray-700'}`} />
                                                        {listItem}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                    
                                    {/* Spacer for opposite side */}
                                    <div className="hidden md:block md:w-5/12" />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default RoadmapSection;
