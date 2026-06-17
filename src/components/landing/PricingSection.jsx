import React, { useEffect, useState } from 'react';
import PricingCard from '../subscription/PricingCard';
import { useNavigate } from 'react-router-dom';
import { Loader2, Shield, Sparkles } from 'lucide-react';
import axios from 'axios';
import { getToken } from '../../api/tokenProvider';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/v1/api';



const PricingSection = () => {
    const navigate = useNavigate();
    const [plans, setPlans] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        setIsLoading(true);
        console.log('PricingSection: Initializing fetch from', BASE_URL);

        const token = getToken();
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        axios.get(`${BASE_URL}/plans/active`, { headers })
            .then((res) => {
                const data = res.data;
                const list = (data?.success && data?.data) ? data.data : (Array.isArray(data) ? data : []);
                console.log('PricingSection: Raw plans received:', list);
                
                // DEBUG: Show EVERYTHING to see why it's empty on landing
                const adminPlans = list; 
                console.log('PricingSection: Showing ALL plans for debug:', adminPlans);
                setPlans(adminPlans);
            })
            .catch((err) => {
                console.error('PricingSection: Fetch failed:', err);
                setHasError(true);
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, []);

    // Group variants by base plan ID so the Monthly/Yearly toggle works
    const groupedPlans = plans.reduce((acc, plan) => {
        const id = plan.id;
        if (!acc[id]) acc[id] = { ...plan, variants: [] };
        acc[id].variants.push(plan);
        return acc;
    }, {});

    const hasPlans = Object.keys(groupedPlans).length > 0;
    
    if (isLoading) return (
        <div className="py-32 flex flex-col items-center justify-center gap-6">
            <Loader2 className="animate-spin text-indigo-500 w-10 h-10" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 animate-pulse">Syncing Infrastructure Nodes...</p>
        </div>
    );

    if (!hasPlans) return (
        <div className="py-32 text-center">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">No public deployment tiers available</p>
            <button onClick={() => window.location.reload()} className="mt-4 text-indigo-500 font-black text-[10px] uppercase underline">Retry Sync</button>
        </div>
    );

    return (
        <section id="pricing" className="py-32 relative overflow-hidden bg-[#0A0A0F]">
            {/* Background Decorations */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] -translate-y-1/2" />
            <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[120px] translate-y-1/2" />

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="text-center mb-24">
                    <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
                        <Sparkles size={14} className="text-amber-400" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">Deployment Tiers</span>
                    </div>
                    <h2 className="text-6xl md:text-7xl font-black italic uppercase tracking-tighter mb-8 leading-none text-white">
                        Scalable <br className="md:hidden" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 animate-gradient-x">Infrastructure</span>
                    </h2>
                    <p className="max-w-2xl mx-auto text-slate-400 font-bold uppercase tracking-widest text-xs leading-relaxed opacity-60">
                        From solo entrepreneurs to enterprise operations, select the node architecture that matches your business velocity.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {Object.values(groupedPlans).map((plan, idx) => (
                        <div key={plan.id} className="h-full">
                            <PricingCard
                                plan={plan}
                                variants={plan.variants}
                                dark={true}
                                isPopular={idx === 1}
                                hideAction={true}
                            />
                        </div>
                    ))}
                </div>
                
                <div className="mt-20 flex justify-center">
                    <button
                        onClick={() => navigate('/register')}
                        className="px-12 py-6 rounded-3xl bg-indigo-600 text-white font-black uppercase tracking-[0.3em] text-[11px] hover:bg-indigo-500 transition-all active:scale-95 shadow-2xl shadow-indigo-600/30 flex items-center gap-4"
                    >
                        <span>Start Your Free Journey</span>
                        <div className="w-8 h-px bg-white/30" />
                        <Sparkles size={16} className="text-amber-400" />
                    </button>
                </div>
            </div>
        </section>
    );
};

export default PricingSection;
