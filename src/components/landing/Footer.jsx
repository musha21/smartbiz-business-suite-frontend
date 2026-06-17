import React from 'react';
import { Link } from 'react-router-dom';
import PlatformLogo from '../ui/PlatformLogo';
import { Mail, MapPin, Phone } from 'lucide-react';

const footerLinks = {
    product: [
        { label: 'Features', href: '#features' },
        { label: 'How It Works', href: '#how-it-works' },
        { label: 'Mobile App', href: '#mobile-app' },
        { label: 'Pricing', href: '#pricing' },
    ],
    company: [
        { label: 'About Us', href: '#' },
        { label: 'Blog', href: '#' },
        { label: 'Careers', href: '#' },
        { label: 'Contact', href: '#' },
    ],
    resources: [
        { label: 'Documentation', href: '#' },
        { label: 'Help Center', href: '#' },
        { label: 'API Reference', href: '#' },
        { label: 'Status', href: '#' },
    ],
    legal: [
        { label: 'Privacy Policy', href: '#' },
        { label: 'Terms of Service', href: '#' },
        { label: 'Cookie Policy', href: '#' },
        { label: 'Security', href: '#' },
    ],
};

const socialLinks = [
    { label: 'Twitter', href: '#', icon: 'X' },
    { label: 'LinkedIn', href: '#', icon: 'in' },
    { label: 'GitHub', href: '#', icon: 'GH' },
];

const Footer = () => {
    const scrollToSection = (href) => {
        if (href.startsWith('#')) {
            const element = document.querySelector(href);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
    };

    return (
        <footer className="bg-black border-t border-gray-800">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
                .saas-font { font-family: 'Poppins', sans-serif; }
            `}</style>
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 lg:gap-12">
                    {/* Brand Column */}
                    <div className="col-span-2 md:col-span-3 lg:col-span-2">
                        <Link to="/" className="inline-block mb-4">
                            <PlatformLogo height={45} forceDark />
                        </Link>
                        <p className="saas-font text-gray-500 text-sm mb-6 max-w-xs">
                            SmartBiz is the all-in-one ERP platform for modern businesses. 
                            Manage inventory, invoices, customers, and analytics in one place.
                        </p>
                        
                        {/* Contact Info */}
                        <div className="space-y-3">
                            <div className="saas-font flex items-center gap-3 text-sm text-gray-500">
                                <Mail size={16} className="text-gray-400" />
                                <span>smartbiz237@gmail.com</span>
                            </div>
                            <div className="saas-font flex items-center gap-3 text-sm text-gray-500">
                                <Phone size={16} className="text-gray-400" />
                                <span>077-586-8899</span>
                            </div>
                            <div className="saas-font flex items-center gap-3 text-sm text-gray-500">
                                <MapPin size={16} className="text-gray-400" />
                                <span>Kandy, Sri Lanka</span>
                            </div>
                        </div>
                    </div>

                    {/* Links Columns */}
                    <div>
                        <h4 className="saas-font font-semibold text-white mb-4">Product</h4>
                        <ul className="space-y-3">
                            {footerLinks.product.map((link) => (
                                <li key={link.label}>
                                    <button
                                        onClick={() => scrollToSection(link.href)}
                                        className="saas-font text-sm text-gray-500 hover:text-white transition-colors"
                                    >
                                        {link.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="saas-font font-semibold text-white mb-4">Company</h4>
                        <ul className="space-y-3">
                            {footerLinks.company.map((link) => (
                                <li key={link.label}>
                                    <a
                                        href={link.href}
                                        className="saas-font text-sm text-gray-500 hover:text-white transition-colors"
                                    >
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="saas-font font-semibold text-white mb-4">Resources</h4>
                        <ul className="space-y-3">
                            {footerLinks.resources.map((link) => (
                                <li key={link.label}>
                                    <a
                                        href={link.href}
                                        className="saas-font text-sm text-gray-500 hover:text-white transition-colors"
                                    >
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="saas-font font-semibold text-white mb-4">Legal</h4>
                        <ul className="space-y-3">
                            {footerLinks.legal.map((link) => (
                                <li key={link.label}>
                                    <a
                                        href={link.href}
                                        className="saas-font text-sm text-gray-500 hover:text-white transition-colors"
                                    >
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-gray-800">
                    <p className="text-slate-500 text-sm">Kandy, Sri Lanka</p>
                    <p className="saas-font text-sm text-gray-600">
                        &copy; {new Date().getFullYear()} SmartBiz. All rights reserved.
                    </p>
                    
                    {/* Social Links */}
                    <div className="flex items-center gap-4">
                        {socialLinks.map((social) => (
                            <a
                                key={social.label}
                                href={social.href}
                                className="saas-font w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold text-gray-500 hover:text-white transition-all border border-gray-800 bg-gray-900/30"
                                aria-label={social.label}
                            >
                                {social.icon}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
