import React from 'react';
import { TrendingUp, Users, Zap, Shield, Star } from 'lucide-react';
import axios from 'axios';

const stats = [
    { icon: Users, value: '2,000+', label: 'Active Businesses' },
    { icon: Zap, value: '99.9%', label: 'Uptime Guaranteed' },
    { icon: TrendingUp, value: '$50M+', label: 'Revenue Processed' },
    { icon: Shield, value: 'SOC 2', label: 'Security Certified' },
];

const defaultTestimonials = [
    {
        quote: "SmartBiz transformed how we manage our inventory. The real-time tracking and low-stock alerts have saved us countless hours.",
        author: "Sarah Chen",
        role: "Operations Director",
        company: "TechMart Retail",
    },
    {
        quote: "The analytics dashboard gives us insights we never had before. Our decision-making has improved dramatically.",
        author: "Michael Torres",
        role: "CEO",
        company: "GrowthScale Inc",
    },
    {
        quote: "Finally, an ERP that doesn't require a computer science degree to operate. Our team was productive from day one.",
        author: "Emma Wilson",
        role: "Store Manager",
        company: "Boutique Hub",
    },
];

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/v1/api';

const iconMap = {
    'Users': Users,
    'Zap': Zap,
    'TrendingUp': TrendingUp,
    'Shield': Shield
};

const StatsSection = () => {
    const [realTestimonials, setRealTestimonials] = React.useState([]);
    const [apiStats, setApiStats] = React.useState([]);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        // Fetch testimonials
        axios.get(`${BASE_URL}/public/testimonials`)
            .then(res => {
                const data = res.data;
                const list = (data?.success && data?.data) ? data.data : (Array.isArray(data) ? data : []);
                setRealTestimonials(list);
            })
            .catch(err => console.error("StatsSection: Failed to load testimonials", err));

        // Fetch stats
        axios.get(`${BASE_URL}/public/stats`)
            .then(res => {
                const data = res.data;
                const list = (data?.success && data?.data) ? data.data : (Array.isArray(data) ? data : []);
                // Filter only active stats
                setApiStats(list.filter(s => s.active !== false));
            })
            .catch(err => console.error("StatsSection: Failed to load stats", err))
            .finally(() => setIsLoading(false));
    }, []);

    // Use real data if available, otherwise fallback to defaults
    const displayTestimonials = realTestimonials.length > 0 ? realTestimonials : defaultTestimonials;
    
    // Map API stats with icons, fallback to static if no API data
    const displayStats = apiStats.length > 0 
        ? apiStats.map(s => ({ ...s, icon: iconMap[s.icon] || Users }))
        : stats;

    return (
        <section className="py-24 relative bg-black">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
                .saas-font { font-family: 'Poppins', sans-serif; }
                
                .stat-card, .testimonial-card {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                .stat-card:hover, .testimonial-card:hover {
                    transform: translateY(-8px);
                    border-color: rgba(75, 85, 99, 0.6);
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
                }
                
                .stat-icon {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                .stat-card:hover .stat-icon {
                    transform: scale(1.15);
                    background: rgba(255, 255, 255, 0.1);
                }
            `}</style>
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-24 reveal-stagger">
                    {displayStats.map((stat, index) => (
                        <div 
                            key={stat.label}
                            className="saas-font stat-card group relative rounded-2xl p-6 text-center border border-gray-800 bg-gray-900/30 overflow-hidden"
                        >
                            {/* Hover Glow Effect */}
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
                            
                            <div className="stat-icon w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4 bg-gray-800 relative z-10">
                                <stat.icon size={24} className="text-gray-400" />
                            </div>
                            <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                            <div className="text-sm text-gray-500">{stat.label}</div>
                        </div>
                    ))}
                </div>

                {/* Testimonials */}
                <div className="text-center mb-12 reveal">
                    <span className="saas-font inline-block px-4 py-1.5 rounded-full text-xs font-medium mb-4 border border-gray-700 bg-gray-800/50 text-gray-400">
                        Customer Stories
                    </span>
                    <h2 
                        className="saas-font text-3xl sm:text-4xl font-medium mb-4"
                        style={{
                            background: "linear-gradient(to bottom, #ffffff, #ffffff, rgba(255, 255, 255, 0.6))",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            backgroundClip: "text",
                            letterSpacing: "-0.03em"
                        }}
                    >
                        Trusted by Business Owners Worldwide
                    </h2>
                    <p className="saas-font text-base text-gray-400 max-w-2xl mx-auto">
                        See what our customers have to say about their experience with SmartBiz.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-6 reveal-stagger">
                    {displayTestimonials.map((testimonial, index) => (
                        <div 
                            key={testimonial.id || index}
                            className="saas-font testimonial-card group relative rounded-2xl p-6 border border-gray-800 bg-gray-900/30 overflow-hidden"
                        >
                            {/* Hover Glow Effect */}
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
                            {/* Stars */}
                            <div className="flex gap-1 mb-4">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star key={star} size={16} className={star <= (testimonial.rating || 5) ? 'fill-amber-400 text-amber-400' : 'fill-gray-600 text-gray-600'} />
                                ))}
                            </div>
                            
                            {/* Quote */}
                            <p className="text-gray-400 text-sm mb-6 leading-relaxed italic">
                                "{testimonial.content || testimonial.quote}"
                            </p>
                            
                            {/* Author */}
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-white font-semibold">
                                    {(testimonial.authorName || testimonial.author).split(' ').map(n => n[0]).join('')}
                                </div>
                                <div>
                                    <p className="font-medium text-white text-sm">{testimonial.authorName || testimonial.author}</p>
                                    <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">
                                        {testimonial.authorRole || testimonial.role}, {testimonial.authorCompany || testimonial.company}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default StatsSection;
