import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { 
    Sparkles, 
    ArrowRight, 
    Check, 
    ChevronLeft, 
    ChevronRight,
    Package,
    Users,
    FileText,
    TrendingUp
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const OnboardingModal = () => {
    const { isDarkMode } = useTheme();
    const [isOpen, setIsOpen] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
        if (!hasSeenOnboarding) {
            setIsOpen(true);
        }
    }, []);

    const steps = [
        {
            title: "Welcome to SmartBiz",
            description: "Your all-in-one platform to manage business operations, inventory, and finances with AI-driven insights.",
            icon: Sparkles,
            color: "indigo"
        },
        {
            title: "Manage Inventory",
            description: "Track stock levels, manage batches, and get low-stock alerts before you run out.",
            icon: Package,
            color: "rose"
        },
        {
            title: "CRM & Customers",
            description: "Keep track of your customers and suppliers. Build relationships and track transaction history.",
            icon: Users,
            color: "emerald"
        },
        {
            title: "Smart Invoicing",
            description: "Generate professional invoices in seconds and track payment statuses effortlessly.",
            icon: FileText,
            color: "amber"
        }
    ];

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            handleClose();
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleClose = () => {
        setIsOpen(false);
        localStorage.setItem('hasSeenOnboarding', 'true');
    };

    const activeStep = steps[currentStep];
    const Icon = activeStep.icon;

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title="Getting Started"
            dark={isDarkMode}
            maxWidth="max-w-[500px]"
            footer={
                <div className="flex items-center justify-between w-full">
                    <div className="flex gap-1.5">
                        {steps.map((_, idx) => (
                            <div 
                                key={idx} 
                                className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentStep ? 'w-8 bg-indigo-600' : 'w-2 bg-slate-300 dark:bg-white/10'}`} 
                            />
                        ))}
                    </div>
                    <div className="flex gap-3">
                        {currentStep > 0 && (
                            <button
                                onClick={handleBack}
                                className={`p-4 rounded-2xl transition-all ${isDarkMode ? 'bg-white/5 text-slate-400 hover:text-white' : 'bg-slate-50 text-slate-500 hover:text-slate-900'}`}
                            >
                                <ChevronLeft size={20} />
                            </button>
                        )}
                        <button
                            onClick={handleNext}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-2"
                        >
                            {currentStep === steps.length - 1 ? 'Get Started' : 'Next'}
                            <ArrowRight size={16} />
                        </button>
                    </div>
                </div>
            }
        >
            <div className="text-center py-4 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className={`w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto border-2 relative transition-all duration-500 transform ${isDarkMode ? `bg-${activeStep.color}-500/10 border-${activeStep.color}-500/20 text-${activeStep.color}-400` : `bg-${activeStep.color}-50 border-${activeStep.color}-100 text-${activeStep.color}-600`}`}>
                    <Icon size={40} className="relative z-10" />
                    <div className={`absolute inset-0 blur-3xl opacity-20 bg-${activeStep.color}-500`} />
                </div>

                <div className="space-y-3">
                    <h3 className={`text-3xl font-black italic uppercase tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        {activeStep.title}
                    </h3>
                    <p className={`text-sm font-bold leading-relaxed max-w-sm mx-auto ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                        {activeStep.description}
                    </p>
                </div>

                <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                    <div className="flex items-center gap-4 text-left">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                            <Check size={18} />
                        </div>
                        <p className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                            Pro Tip: You can toggle Dark Mode anytime from the top navigation bar.
                        </p>
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default OnboardingModal;
