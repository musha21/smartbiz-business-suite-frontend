import React, { useEffect, useState } from 'react';
import Navbar from '../../components/landing/Navbar';
import HeroSection from '../../components/landing/HeroSection';
import LogoLoopSection from '../../components/landing/LogoLoopSection';
import TrustBar from '../../components/landing/TrustBar';
import FeaturesSection from '../../components/landing/FeaturesSection';
import PricingSection from '../../components/landing/PricingSection';
import HowItWorksSection from '../../components/landing/HowItWorksSection';
import MobileAppSection from '../../components/landing/MobileAppSection';
import StatsSection from '../../components/landing/StatsSection';
import FAQSection from '../../components/landing/FAQSection';
import ContactSection from '../../components/landing/ContactSection';
import CTASection from '../../components/landing/CTASection';
import Footer from '../../components/landing/Footer';
import './LandingPage.css';

const LandingPage = () => {
    const [mousePos, setMousePos] = useState({ x: -300, y: -300 });

    // Dala-style scroll reveal with IntersectionObserver
    useEffect(() => {
        const reveals = document.querySelectorAll('.reveal, .reveal-stagger');
        if (!reveals.length) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    }
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
        );

        reveals.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    // Mouse-reactive ambient glow
    useEffect(() => {
        const isMobile = window.matchMedia('(max-width: 767px)').matches;
        if (isMobile) return;

        const handleMouseMove = (e) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div className="landing-root min-h-screen">
            {/* Mouse-reactive glow */}
            <div
                className="mouse-glow"
                style={{ left: mousePos.x, top: mousePos.y }}
            />

            {/* Grid overlay */}
            <div className="grid-overlay" />

            <Navbar />
            <main>
                <HeroSection />
                <LogoLoopSection />
                <FeaturesSection />
                <PricingSection />
                <div className="reveal">
                    <FAQSection />
                </div>
                <HowItWorksSection />
                <div className="reveal">
                    <ContactSection />
                </div>
                <MobileAppSection />
                <StatsSection />
                <CTASection />
            </main>
            <Footer />
        </div>
    );
};

export default LandingPage;

