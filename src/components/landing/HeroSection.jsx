import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import axios from 'axios';
import { GlassButton } from '../ui/glass-button';
import Antigravity from './Antigravity';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/v1/api';

const defaultContent = {
    badgeText: 'Your Smart POS software solution',
    headline: 'The Future of Business Management',
    subheadline: 'Everything you need to run your store smoothly, in one smart platform.',
    ctaText: 'Get Free Demo'
};

const HeroSection = () => {
    const [content, setContent] = useState(defaultContent);

    useEffect(() => {
        const fetchContent = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/public/hero`);
                const data = response.data;
                const heroData = (data?.success && data?.data) ? data.data : data;
                if (heroData) {
                    setContent({
                        badgeText: heroData.badgeText || defaultContent.badgeText,
                        headline: heroData.headline || defaultContent.headline,
                        subheadline: heroData.subheadline || defaultContent.subheadline,
                        ctaText: heroData.ctaText || defaultContent.ctaText
                    });
                }
            } catch (error) {
                console.error('Failed to fetch hero content:', error);
            }
        };
        fetchContent();
    }, []);

    return (
        <section
            className="relative min-h-screen flex flex-col items-center justify-start px-6 py-20 md:py-24 bg-black"
            style={{ animation: "fadeIn 0.6s ease-out" }}
        >
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&display=swap');
                
                .saas-font {
                    font-family: 'Poppins', sans-serif;
                }
                
                .serif-italic {
                    font-family: 'Playfair Display', serif;
                    font-style: italic;
                }
                
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>

            {/* Antigravity Background Animation */}
            <div className="absolute inset-0 z-[1] opacity-40 pointer-events-none">
                <Antigravity
                    count={1500}
                    magnetRadius={8}
                    ringRadius={6}
                    waveSpeed={0.3}
                    waveAmplitude={0.8}
                    particleSize={0.6}
                    lerpSpeed={0.04}
                    color="#1500ff"
                    autoAnimate={true}
                    particleVariance={1}
                    rotationSpeed={0.1}
                    depthFactor={1.5}
                    pulseSpeed={8}
                    particleShape="capsule"
                    fieldStrength={8}
                />
            </div>

            {/* Badge */}
            <aside className="saas-font relative z-20 mb-8 inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-full border border-gray-700 bg-gray-800/50 backdrop-blur-sm max-w-full mt-16">
                <span className="text-xs text-center whitespace-nowrap text-gray-400">
                    {content.badgeText}
                </span>
                <a
                    href="#features"
                    className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-all active:scale-95 whitespace-nowrap"
                    aria-label="Learn more"
                >
                    Learn more
                    <ArrowRight size={12} />
                </a>
            </aside>

            {/* Headline */}
            <h1
                className="saas-font relative z-20 text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-bold text-center max-w-6xl px-6 leading-[1.05] mb-6 drop-shadow-2xl"
                style={{
                    background: "linear-gradient(to bottom, #ffffff, #ffffff, rgba(255, 255, 255, 0.6))",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    letterSpacing: "-0.03em",
                    filter: "drop-shadow(0 4px 20px rgba(0,0,0,0.5))"
                }}
            >
                <span className="whitespace-nowrap">{content.headline.split(' of ')[0]} of</span>
                <br />
                <span className="whitespace-nowrap serif-italic text-[0.9em] tracking-tight">{content.headline.split(' of ')[1] || 'Business Management'}</span>
            </h1>

            {/* Subheadline */}
            <p className="saas-font relative z-20 text-sm md:text-base text-center max-w-2xl px-6 mb-10 text-gray-300 drop-shadow-lg">
                {content.subheadline}
            </p>

            {/* CTA Button */}
            <div className="flex items-center gap-4 relative z-20 mb-16">
                <Link to="/register" className="saas-font">
                    <GlassButton 
                        size="lg"
                        contentClassName="flex items-center gap-2 white"
                        className="white"
                    >
                        <span>{content.ctaText}</span>
                        <ArrowUpRight size={18} />
                    </GlassButton>
                </Link>
            </div>
        </section>
    );
};

export default HeroSection;
