import React, { useState } from 'react';
import { X, ChevronRight, ChevronLeft, HelpCircle } from 'lucide-react';
import { onboardingSteps, STORAGE_KEY } from './onboardingSteps';
import { useTheme } from '../../context/ThemeContext';

const OnboardingModal = ({ isOpen, onClose, forceShow = false }) => {
    const { isDarkMode } = useTheme();
    const [currentStep, setCurrentStep] = useState(0);
    const step = onboardingSteps[currentStep];
    const Icon = step.icon;
    const isFirstStep = currentStep === 0;
    const isLastStep = currentStep === onboardingSteps.length - 1;

    const handleNext = () => {
        if (isLastStep) {
            handleComplete();
        } else {
            setCurrentStep(prev => prev + 1);
        }
    };

    const handlePrevious = () => {
        setCurrentStep(prev => prev - 1);
    };

    const handleComplete = () => {
        if (!forceShow) {
            localStorage.setItem(STORAGE_KEY, 'true');
        }
        onClose();
        setCurrentStep(0);
    };

    const handleSkip = () => {
        handleComplete();
    };

    if (!isOpen) return null;

    const colorClasses = {
        indigo: isDarkMode ? 'text-indigo-400 bg-indigo-500/10' : 'text-indigo-600 bg-indigo-50',
        emerald: isDarkMode ? 'text-emerald-400 bg-emerald-500/10' : 'text-emerald-600 bg-emerald-50',
        blue: isDarkMode ? 'text-blue-400 bg-blue-500/10' : 'text-blue-600 bg-blue-50',
        amber: isDarkMode ? 'text-amber-400 bg-amber-500/10' : 'text-amber-600 bg-amber-50',
        violet: isDarkMode ? 'text-violet-400 bg-violet-500/10' : 'text-violet-600 bg-violet-50',
        rose: isDarkMode ? 'text-rose-400 bg-rose-500/10' : 'text-rose-600 bg-rose-50',
    };

    const progressWidth = ((currentStep + 1) / onboardingSteps.length) * 100;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={handleSkip}
            />

            {/* Modal */}
            <div className={`relative w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden ${
                isDarkMode ? 'bg-[#0c0d10] border border-white/10' : 'bg-white border border-slate-200'
            }`}>
                {/* Progress bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-slate-200 dark:bg-white/5">
                    <div 
                        className="h-full bg-indigo-500 transition-all duration-300"
                        style={{ width: `${progressWidth}%` }}
                    />
                </div>

                {/* Header */}
                <div className="p-6 pb-0">
                    <div className="flex items-center justify-between">
                        <div className={`flex items-center gap-3`}>
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colorClasses[step.color]}`}>
                                <Icon size={24} />
                            </div>
                            <div>
                                <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                    Step {currentStep + 1} of {onboardingSteps.length}
                                </span>
                                <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                    {step.title}
                                </h2>
                            </div>
                        </div>
                        <button
                            onClick={handleSkip}
                            className={`p-2 rounded-xl transition-colors ${
                                isDarkMode ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
                            }`}
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    <p className={`text-sm mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        {step.description}
                    </p>

                    <ul className="space-y-3">
                        {step.content.map((item, index) => (
                            <li 
                                key={index}
                                className={`flex items-start gap-3 p-3 rounded-xl ${
                                    isDarkMode ? 'bg-white/5' : 'bg-slate-50'
                                }`}
                            >
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${colorClasses[step.color]}`}>
                                    <span className="text-xs font-bold">{index + 1}</span>
                                </div>
                                <span className={`text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                                    {item}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Footer */}
                <div className={`p-6 pt-0 flex items-center justify-between`}>
                    <button
                        onClick={handlePrevious}
                        disabled={isFirstStep}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-30 ${
                            isDarkMode 
                                ? 'text-slate-400 hover:text-white hover:bg-white/5' 
                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                    >
                        <ChevronLeft size={18} />
                        Previous
                    </button>

                    <div className="flex items-center gap-2">
                        {!isLastStep && (
                            <button
                                onClick={handleSkip}
                                className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                                    isDarkMode 
                                        ? 'text-slate-500 hover:text-slate-300' 
                                        : 'text-slate-400 hover:text-slate-600'
                                }`}
                            >
                                Skip
                            </button>
                        )}
                        <button
                            onClick={handleNext}
                            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold transition-all shadow-lg shadow-indigo-600/20"
                        >
                            {isLastStep ? 'Get Started' : 'Next'}
                            {!isLastStep && <ChevronRight size={18} />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OnboardingModal;

// Helper hook to check if onboarding should show
export const useShouldShowOnboarding = () => {
    const [shouldShow, setShouldShow] = useState(false);
    const [isReady, setIsReady] = useState(false);

    React.useEffect(() => {
        const hasSeen = localStorage.getItem(STORAGE_KEY);
        setShouldShow(!hasSeen);
        setIsReady(true);
    }, []);

    return { shouldShow, isReady };
};

// Help button component to reopen onboarding
export const OnboardingHelpButton = ({ onClick }) => {
    const { isDarkMode } = useTheme();

    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                isDarkMode 
                    ? 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20' 
                    : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
            }`}
        >
            <HelpCircle size={14} />
            Help
        </button>
    );
};
