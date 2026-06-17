import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import PlatformLogo from '../ui/PlatformLogo';
import { GlassButton } from '../ui/glass-button';

const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { label: 'Features', href: '#features' },
        { label: 'How It Works', href: '#how-it-works' },
        { label: 'Mobile App', href: '#mobile-app' },
        { label: 'Pricing', href: '#pricing' },
    ];

    const scrollToSection = (href) => {
        const element = document.querySelector(href);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
        setIsMobileMenuOpen(false);
    };

    return (
        <nav 
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
                isScrolled 
                    ? 'bg-black/80 backdrop-blur-xl border-b border-gray-800' 
                    : 'bg-transparent'
            }`}
        >
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
                .saas-font { font-family: 'Poppins', sans-serif; }
            `}</style>
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2">
                        <PlatformLogo height={40} forceDark />
                    </Link>

                    {/* Desktop Nav Links */}
                    <div className="hidden md:flex items-center gap-8">
                        {navLinks.map((link) => (
                            <button
                                key={link.label}
                                onClick={() => scrollToSection(link.href)}
                                className="saas-font text-sm font-medium text-gray-400 hover:text-white transition-colors"
                            >
                                {link.label}
                            </button>
                        ))}
                    </div>

                    {/* Desktop CTA Buttons */}
                    <div className="hidden md:flex items-center gap-4">
                        <Link 
                            to="/login"
                            className="saas-font text-sm font-medium text-gray-400 hover:text-white transition-colors"
                        >
                            Sign In
                        </Link>
                        <Link to="/register" className="saas-font">
                            <GlassButton 
                                size="sm"
                                contentClassName="flex items-center gap-2 white"
                                className="white"
                            >
                                <span>Get Started</span>
                                <ArrowRight size={16} />
                            </GlassButton>
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="md:hidden p-2 text-gray-400 hover:text-white"
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="md:hidden bg-black/95 backdrop-blur-xl border-t border-gray-800">
                    <div className="px-6 py-6 space-y-4">
                        {navLinks.map((link) => (
                            <button
                                key={link.label}
                                onClick={() => scrollToSection(link.href)}
                                className="saas-font block w-full text-left text-base font-medium text-gray-400 hover:text-white py-2"
                            >
                                {link.label}
                            </button>
                        ))}
                        <div className="pt-4 border-t border-gray-800 space-y-3">
                            <Link 
                                to="/login"
                                className="saas-font block w-full text-center py-3 text-base font-medium text-gray-400 hover:text-white border border-gray-800 rounded-xl"
                            >
                                Sign In
                            </Link>
                            <Link to="/register" className="saas-font block w-full">
                                <GlassButton 
                                    size="default"
                                    contentClassName="flex items-center justify-center gap-2 white w-full"
                                    className="white w-full"
                                >
                                    <span>Get Started Free</span>
                                    <ArrowRight size={16} />
                                </GlassButton>
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
