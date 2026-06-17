import React from 'react';
import { UserPlus, Settings, Rocket, ArrowRight } from 'lucide-react';

const steps = [
    {
        icon: UserPlus,
        number: '01',
        title: 'Create Your Account',
        description: 'Sign up in less than 2 minutes. No credit card required to start your free trial.',
        duration: '2 minutes',
    },
    {
        icon: Settings,
        number: '02',
        title: 'Set Up Your Business',
        description: 'Add your products, customers, and suppliers. Import existing data or start fresh.',
        duration: '10 minutes',
    },
    {
        icon: Rocket,
        number: '03',
        title: 'Start Managing',
        description: 'Track inventory, create invoices, and watch your business grow with powerful insights.',
        duration: 'Instant',
    },
];

const HowItWorksSection = () => {
    return (
        <section id="how-it-works" className="py-24 relative bg-black">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
                .saas-font { font-family: 'Poppins', sans-serif; }
                
                .step-card {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                .step-card:hover {
                    transform: translateY(-8px);
                    border-color: rgba(75, 85, 99, 0.6);
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
                }
                
                .step-icon {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                .step-card:hover .step-icon {
                    transform: scale(1.15);
                    background: rgba(255, 255, 255, 0.1);
                }
                
                .step-number {
                    transition: all 0.4s ease;
                }
                
                .step-card:hover .step-number {
                    color: rgba(75, 85, 99, 0.5);
                }
            `}</style>
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-16 reveal">
                    <span className="saas-font inline-block px-4 py-1.5 rounded-full text-xs font-medium mb-4 border border-gray-700 bg-gray-800/50 text-gray-400">
                        Simple Setup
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
                        Get Started in<br />3 Easy Steps
                    </h2>
                    <p className="saas-font text-base text-gray-400 max-w-2xl mx-auto">
                        From signup to your first sale in under 15 minutes. No complicated onboarding.
                    </p>
                </div>

                {/* Steps */}
                <div className="grid md:grid-cols-3 gap-8 relative reveal-stagger">
                    {steps.map((step, index) => (
                        <div key={index} className="relative saas-font">
                            <div className="step-card group relative rounded-2xl p-8 border border-gray-800 bg-gray-900/30 overflow-hidden">
                                {/* Hover Glow Effect */}
                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
                                
                                {/* Number Badge */}
                                <div className="step-icon relative z-10 w-12 h-12 rounded-xl bg-gray-800 flex items-center justify-center mb-6">
                                    <step.icon size={24} className="text-gray-300" />
                                </div>

                                {/* Step Number */}
                                <span className="step-number text-4xl font-bold absolute top-6 right-6 text-gray-800">
                                    {step.number}
                                </span>

                                {/* Content */}
                                <h3 className="text-lg font-semibold text-white mb-2">
                                    {step.title}
                                </h3>
                                <p className="text-gray-400 text-sm mb-4">
                                    {step.description}
                                </p>

                                {/* Duration Badge */}
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-gray-800 text-gray-400">
                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-500" />
                                    {step.duration}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HowItWorksSection;
