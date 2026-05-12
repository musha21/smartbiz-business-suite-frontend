import React, { useState } from 'react';
import { Smartphone, Bell, Package, TrendingUp, Mail, Building2, CheckCircle2, ArrowRight } from 'lucide-react';
import { GlassButton } from '../ui/glass-button';

const MobileAppSection = () => {
    const [email, setEmail] = useState('');
    const [businessName, setBusinessName] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Handle waitlist signup - could integrate with API
        console.log('Waitlist signup:', { email, businessName });
        setIsSubmitted(true);
        setEmail('');
        setBusinessName('');
    };

    return (
        <section id="mobile-app" className="py-24 relative overflow-hidden bg-black">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
                .saas-font { font-family: 'Poppins', sans-serif; }
                
                .waitlist-card, .phone-mockup {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                .waitlist-card:hover {
                    border-color: rgba(75, 85, 99, 0.6);
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
                }
                
                .phone-mockup:hover {
                    transform: translateY(-8px) rotate(2deg);
                    box-shadow: 0 30px 60px rgba(0, 0, 0, 0.5);
                }
            `}</style>
            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
                <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                    {/* Left - Phone Mockups */}
                    <div className="relative order-2 lg:order-1">
                        <div className="relative mx-auto w-[280px] sm:w-[320px]">
                            {/* Main Phone */}
                            <div className="phone-mockup relative rounded-[3rem] p-3 border border-gray-800 bg-gray-900 cursor-pointer">
                                {/* Phone Frame */}
                                <div className="absolute top-6 left-1/2 -translate-x-1/2 w-20 h-6 rounded-full z-20" style={{ background: '#0d0d1a' }} />
                                
                                {/* Screen */}
                                <div className="rounded-[2.5rem] overflow-hidden aspect-[9/19]" style={{ background: '#0A0A0F', border: '2px solid rgba(255,255,255,0.05)' }}>
                                    {/* Status Bar */}
                                    <div className="flex items-center justify-between px-6 py-3 text-xs text-white/60">
                                        <span>9:41</span>
                                        <div className="flex items-center gap-1">
                                            <div className="w-4 h-4 rounded-sm" style={{ background: 'rgba(255,255,255,0.15)' }} />
                                            <div className="w-4 h-4 rounded-sm" style={{ background: 'rgba(255,255,255,0.15)' }} />
                                        </div>
                                    </div>

                                    {/* App Content */}
                                    <div className="px-4 space-y-3">
                                        {/* Header */}
                                        <div className="flex items-center justify-between mb-4">
                                            <div>
                                                <p className="text-xs text-slate-500">Good Morning</p>
                                                <p className="text-sm font-semibold text-white">Dashboard</p>
                                            </div>
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-cyan-500" />
                                        </div>

                                        {/* Stats Cards */}
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                                                <TrendingUp size={14} className="text-blue-400 mb-1" />
                                                <p className="text-xs text-slate-500">Revenue</p>
                                                <p className="text-sm font-bold text-white">$12.4k</p>
                                            </div>
                                            <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                                                <Package size={14} className="text-purple-400 mb-1" />
                                                <p className="text-xs text-slate-500">Products</p>
                                                <p className="text-sm font-bold text-white">1,234</p>
                                            </div>
                                        </div>

                                        {/* Recent Orders */}
                                        <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                                            <p className="text-xs text-slate-500 mb-2">Recent Orders</p>
                                            {[1, 2, 3].map((i) => (
                                                <div key={i} className="flex items-center justify-between py-1.5 last:border-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded flex items-center justify-center" style={{ background: 'rgba(59,130,246,0.15)' }}>
                                                            <Package size={10} className="text-blue-400" />
                                                        </div>
                                                        <span className="text-xs text-white/80">#{1000 + i}</span>
                                                    </div>
                                                    <span className="text-xs text-blue-400">${(100 * i).toFixed(2)}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Quick Actions */}
                                        <div className="flex gap-2">
                                            {['New Sale', 'Add Product', 'Invoice'].map((action) => (
                                                <button key={action} className="flex-1 rounded-lg py-2 text-[10px] text-white/50 font-medium transition-colors" style={{ background: 'rgba(255,255,255,0.04)' }}>
                                                    {action}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Notification Popups */}
                            <div className="absolute -top-4 -right-8 sm:-right-16 glass-panel glass-panel-sm float-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500/40 to-purple-500/40 flex items-center justify-center">
                                        <Bell size={14} className="text-blue-300" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-white/80">New Order</p>
                                        <p className="text-[10px] text-blue-400">+$1,250.00</p>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute -bottom-4 -left-8 sm:-left-16 glass-panel glass-panel-sm float-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500/30 to-cyan-500/30 flex items-center justify-center">
                                        <TrendingUp size={14} className="text-emerald-400" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-white/80">+24% Growth</p>
                                        <p className="text-[10px] text-slate-500">This month</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right - Content */}
                    <div className="order-1 lg:order-2 reveal saas-font">
                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 border border-gray-700 bg-gray-800/50">
                            <Smartphone size={16} className="text-gray-400" />
                            <span className="text-sm font-medium text-gray-400">SmartBiz Mobile App</span>
                        </div>

                        <h2 
                            className="text-3xl sm:text-4xl font-medium mb-4"
                            style={{
                                background: "linear-gradient(to bottom, #ffffff, #ffffff, rgba(255, 255, 255, 0.6))",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                                backgroundClip: "text",
                                letterSpacing: "-0.02em"
                            }}
                        >
                            Your Business in Your Pocket
                        </h2>

                        <p className="text-base text-gray-400 mb-8">
                            The SmartBiz mobile app is currently being prepared for official release on Android and iOS platforms. Soon you'll be able to manage inventory, invoices, reports, notifications, and business operations directly from your phone.
                        </p>

                        {/* Features Preview */}
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            {[
                                'Real-time Notifications',
                                'Offline Mode',
                                'Barcode Scanning',
                                'Quick Invoicing',
                            ].map((feature) => (
                                <div key={feature} className="flex items-center gap-2 text-sm text-gray-400">
                                    <CheckCircle2 size={16} className="text-gray-500 flex-shrink-0" />
                                    {feature}
                                </div>
                            ))}
                        </div>

                        {/* Coming Soon Badge */}
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 border border-gray-800 bg-gray-900/30">
                            <span className="flex h-2 w-2 rounded-full bg-gray-500 animate-pulse" />
                            <span className="text-sm font-medium text-gray-400">Launching Soon on iOS & Android</span>
                        </div>

                        {/* Waitlist Form */}
                        <div className="waitlist-card rounded-2xl p-6 border border-gray-800 bg-gray-900/30">
                            {!isSubmitted ? (
                                <>
                                    <h3 className="text-lg font-semibold text-white mb-2">Get Early Access</h3>
                                    <p className="text-sm text-slate-400 mb-4">Join the waitlist and be the first to know when we launch.</p>
                                    
                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <div className="relative">
                                                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                                <input
                                                    type="email"
                                                    placeholder="Email address"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    required
                                                    className="w-full rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none transition-all"
                                                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                                                />
                                            </div>
                                            <div className="relative">
                                                <Building2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                                <input
                                                    type="text"
                                                    placeholder="Business name"
                                                    value={businessName}
                                                    onChange={(e) => setBusinessName(e.target.value)}
                                                    required
                                                    className="w-full rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none transition-all"
                                                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                                                />
                                            </div>
                                        </div>
                                        <div className="w-full">
                                            <GlassButton 
                                                type="submit"
                                                size="default"
                                                contentClassName="flex items-center justify-center gap-2 white w-full"
                                                className="white w-full"
                                            >
                                                <span>Notify Me on Launch</span>
                                                <ArrowRight size={16} />
                                            </GlassButton>
                                        </div>
                                    </form>
                                </>
                            ) : (
                                <div className="text-center py-4">
                                    <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 bg-gray-800">
                                        <CheckCircle2 size={24} className="text-gray-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-white mb-2">You're on the list!</h3>
                                    <p className="text-sm text-gray-400">We'll notify you as soon as the mobile app is ready.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

        </section>
    );
};

export default MobileAppSection;
