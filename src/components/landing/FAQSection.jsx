import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, Search, MessageSquare, HelpCircle } from 'lucide-react';
import axios from 'axios';

const faqData = [
    {
        question: "Is there a free trial available?",
        answer: "Yes! We offer a 7-day full-featured free trial. No credit card is required to start your trial. You can explore all the premium features and see how SmartBiz can transform your business before making a commitment.",
        category: "Billing"
    },
    {
        question: "Can I upgrade or downgrade my plan at any time?",
        answer: "Absolutely. You can change your subscription plan whenever you need. If you upgrade, the change is immediate and pro-rated. If you downgrade, the new rate will apply at the start of your next billing cycle.",
        category: "Billing"
    },
    {
        question: "How secure is my business data?",
        answer: "We take security seriously. All your data is encrypted using industry-standard SSL/TLS protocols both in transit and at rest. We perform regular backups and follow best practices to ensure your business information is always safe.",
        category: "Security"
    },
    {
        question: "Can I manage multiple businesses from one account?",
        answer: "Yes, SmartBiz is designed for multi-tenant growth. You can easily switch between different business profiles from your dashboard, each with its own inventory, customers, and reporting.",
        category: "Usage"
    },
    {
        question: "Do you offer customer support for setup?",
        answer: "We provide comprehensive onboarding walkthroughs for all new users. Additionally, our support team is available via email and live chat to help you with any specific questions you might have during your setup process.",
        category: "Support"
    }
];

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/v1/api';

const FAQSection = () => {
    const [activeIndex, setActiveIndex] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [apiFaqs, setApiFaqs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchFAQs = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/public/faqs`);
                const data = response.data;
                const faqs = (data?.success && data?.data) ? data.data : (Array.isArray(data) ? data : []);
                // Filter only active FAQs
                setApiFaqs(faqs.filter(f => f.active !== false));
            } catch (error) {
                console.error('Failed to fetch FAQs:', error);
                setApiFaqs([]);
            } finally {
                setIsLoading(false);
            }
        };
        fetchFAQs();
    }, []);

    const toggleAccordion = (index) => {
        setActiveIndex(activeIndex === index ? null : index);
    };

    // Use API data if available, otherwise fallback to static
    const displayFaqs = apiFaqs.length > 0 ? apiFaqs : faqData;

    const filteredFaqs = displayFaqs.filter(faq => 
        faq.question?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        faq.answer?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <section id="faq" className="py-24 bg-black relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-purple-600/10 rounded-full blur-[100px]"></div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="max-w-3xl mx-auto text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight italic uppercase">
                        Got <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Questions?</span>
                    </h2>
                    <p className="text-slate-400 text-lg mb-8">
                        Everything you need to know about SmartBiz. If you can't find what you're looking for, feel free to contact us.
                    </p>

                    {/* Search Bar */}
                    <div className="relative max-w-md mx-auto">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                        <input 
                            type="text" 
                            placeholder="Search FAQ..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                        />
                    </div>
                </div>

                <div className="max-w-3xl mx-auto space-y-4">
                    {filteredFaqs.length > 0 ? (
                        filteredFaqs.map((faq, index) => (
                            <div 
                                key={index}
                                className={`group border rounded-3xl transition-all duration-300 ${activeIndex === index ? 'bg-slate-900/40 border-indigo-500/30' : 'bg-transparent border-slate-800 hover:border-slate-700'}`}
                            >
                                <button 
                                    onClick={() => toggleAccordion(index)}
                                    className="w-full flex items-center justify-between p-6 text-left"
                                >
                                    <span className={`text-lg font-bold transition-colors ${activeIndex === index ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                                        {faq.question}
                                    </span>
                                    <div className={`p-2 rounded-xl transition-all ${activeIndex === index ? 'bg-indigo-500 text-white rotate-180' : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700'}`}>
                                        <ChevronDown className="w-5 h-5" />
                                    </div>
                                </button>
                                
                                <div 
                                    className={`overflow-hidden transition-all duration-300 ${activeIndex === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
                                >
                                    <div className="p-6 pt-0 text-slate-400 leading-relaxed">
                                        {faq.answer}
                                        <div className="mt-4 flex gap-2">
                                            <span className="px-3 py-1 bg-slate-800 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-500">
                                                #{faq.category}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-10">
                            <HelpCircle className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                            <p className="text-slate-500">No matching questions found.</p>
                        </div>
                    )}
                </div>

                {/* Support CTA */}
                <div className="mt-20 text-center bg-gradient-to-b from-slate-900/50 to-transparent p-12 rounded-[40px] border border-white/5">
                    <h3 className="text-2xl font-bold text-white mb-4">Still have questions?</h3>
                    <p className="text-slate-400 mb-8">We're here to help you get the most out of SmartBiz.</p>
                    <a 
                        href="#contact" 
                        className="inline-flex items-center gap-2 bg-white text-black px-8 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-500 hover:text-white transition-all active:scale-95"
                    >
                        <MessageSquare className="w-5 h-5" />
                        Contact Support
                    </a>
                </div>
            </div>
        </section>
    );
};

export default FAQSection;
