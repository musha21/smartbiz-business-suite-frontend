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
    Truck,
    BarChart3,
    Building2,
    HelpCircle,
    X
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export const STORAGE_KEY = 'smartbiz_onboarding_seen';

const OnboardingModal = ({ forceShow = false, onCloseCallback }) => {
    const { isDarkMode } = useTheme();
    const [isOpen, setIsOpen] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        if (forceShow) {
            setIsOpen(true);
            return;
        }
        const hasSeenOnboarding = localStorage.getItem(STORAGE_KEY);
        if (!hasSeenOnboarding) {
            setIsOpen(true);
        }
    }, [forceShow]);

    const steps = [
        {
            title: "Welcome to SmartBiz!",
            description: "Your complete business management platform. Let's get you started with the essentials.",
            icon: Building2,
            color: "indigo",
            bullets: [
                "Manage products and inventory",
                "Create purchase orders from suppliers", 
                "Generate invoices for customers",
                "Track sales, expenses & profits",
                "All in one place!"
            ]
        },
        {
            title: "First Steps",
            description: "Get started with these essential setup tasks:",
            icon: Check,
            color: "emerald",
            bullets: [
                "Complete your business profile",
                "Add your first products",
                "Create supplier records",
                "Default: Currency = Rs, Invoice Prefix = INV-"
            ]
        },
        {
            title: "Products & Inventory",
            description: "Manage your product catalog and stock levels:",
            icon: Package,
            color: "blue",
            bullets: [
                "Add products with SKU, price & unit cost",
                "Track stock levels automatically",
                "Get low stock alerts",
                "View product sales history"
            ]
        },
        {
            title: "Purchase Orders",
            description: "Order from suppliers and receive goods:",
            icon: Truck,
            color: "amber",
            bullets: [
                "Create purchase orders for suppliers",
                "Track order status (Draft → Sent → Received)",
                "Receive goods to update inventory",
                "Unit costs auto-update for COGS"
            ]
        },
        {
            title: "Sales & Invoices",
            description: "Create and manage customer invoices:",
            icon: FileText,
            color: "violet",
            bullets: [
                "Create professional invoices",
                "Auto-numbering with INV- prefix",
                "Track payment status (Paid/Unpaid)",
                "Send invoices via email or print"
            ]
        },
        {
            title: "Reports & Insights",
            description: "Monitor your business performance:",
            icon: BarChart3,
            color: "rose",
            bullets: [
                "Sales Report - Track revenue by period",
                "Expense Report - Monitor spending",
                "Profit/Loss - True COGS calculation",
                "Analytics Dashboard - Key metrics"
            ]
        },
        {
            title: "You're All Set!",
            description: "You're ready to start managing your business effectively.",
            icon: Sparkles,
            color: "indigo",
            bullets: [
                "Need help? Click the Help button anytime",
                "Check Reports for business insights",
                "Create Purchase Orders to stock up",
                "Start creating Invoices for customers"
            ]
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
        if (!forceShow) {
            localStorage.setItem(STORAGE_KEY, 'true');
        }
        setCurrentStep(0);
        if (onCloseCallback) onCloseCallback();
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

                {/* Bullet points */}
                {activeStep.bullets && (
                    <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                        <ul className="space-y-2 text-left">
                            {activeStep.bullets.map((bullet, idx) => (
                                <li key={idx} className="flex items-start gap-3">
                                    <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${isDarkMode ? `bg-${activeStep.color}-500/20 text-${activeStep.color}-400` : `bg-${activeStep.color}-100 text-${activeStep.color}-600`}`}>
                                        <Check size={12} />
                                    </div>
                                    <span className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                                        {bullet}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default OnboardingModal;

// Hook to check if onboarding should show
export const useShouldShowOnboarding = () => {
    const [shouldShow, setShouldShow] = useState(false);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        const hasSeen = localStorage.getItem(STORAGE_KEY);
        setShouldShow(!hasSeen);
        setIsReady(true);
    }, []);

    return { shouldShow, isReady, STORAGE_KEY };
};

// Help button component to reopen onboarding
export const OnboardingHelpButton = ({ onClick, className = '' }) => {
    const { isDarkMode } = useTheme();

    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                isDarkMode 
                    ? 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20' 
                    : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
            } ${className}`}
        >
            <HelpCircle size={14} />
            Help
        </button>
    );
};
