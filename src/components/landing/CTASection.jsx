import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { GlassButton } from '../ui/glass-button';

const CTASection = () => {
    return (
        <section id="pricing" className="py-24 relative bg-black">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
                .saas-font { font-family: 'Poppins', sans-serif; }
                
                .cta-card {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                .cta-card:hover {
                    border-color: rgba(75, 85, 99, 0.6);
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
                }
            `}</style>
            <div className="max-w-5xl mx-auto px-6 lg:px-8">
                <div className="cta-card group rounded-3xl p-8 md:p-12 lg:p-16 text-center overflow-hidden relative reveal border border-gray-800 bg-gray-900/30">
                    {/* Hover Glow Effect */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
                    <div className="relative z-10">
                        {/* Badge */}
                        <span className="saas-font inline-block px-4 py-1.5 rounded-full text-xs font-medium mb-6 border border-gray-700 bg-gray-800/50 text-gray-400">
                            Start Your Free Trial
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
                            Ready to Transform Your Business?
                        </h2>

                        <p className="saas-font text-base text-gray-400 mb-8 max-w-2xl mx-auto">
                            Join 2,000+ businesses already using SmartBiz to manage their operations more efficiently. 
                            Start your 7-day free trial today — no credit card required.
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                            <Link to="/register" className="saas-font">
                                <GlassButton 
                                    size="lg"
                                    contentClassName="flex items-center gap-2 white"
                                    className="white"
                                >
                                    <span>Get Started Free</span>
                                    <ArrowRight size={18} />
                                </GlassButton>
                            </Link>
                            <Link to="/login" className="saas-font">
                                <GlassButton 
                                    size="lg"
                                    contentClassName="flex items-center gap-2 secondary"
                                    className="secondary"
                                >
                                    <span>Sign In to Your Account</span>
                                </GlassButton>
                            </Link>
                        </div>

                        {/* Trust Text */}
                        <p className="saas-font mt-6 text-sm text-gray-500">
                            Free 7-day trial • No credit card required • Cancel anytime
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CTASection;
