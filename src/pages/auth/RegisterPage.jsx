import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../api/auth.service';
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    User,
    Building2,
    ArrowRight,
    Sparkles,
    Zap,
    Shield,
    CheckCircle2
} from 'lucide-react';
import PlatformLogo from '../../components/ui/PlatformLogo';

const registerSchema = z.object({
    name: z.string().min(2, 'Full name is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    businessName: z.string().min(2, 'Business name is required'),
});

const RegisterPage = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            businessName: '',
            name: '',
            email: '',
            password: '',
        }
    });

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            await authService.register(data);
            navigate('/login');
        } catch (error) {
            // Handled globally
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-[#0f0f12] font-sans overflow-hidden">
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-cyan-500/20 rounded-full blur-[150px] animate-pulse" style={{ animationDuration: '4s' }} />
                <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/15 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '5s', animationDelay: '1s' }} />
                <div className="absolute top-[30%] right-[20%] w-[300px] h-[300px] bg-sky-400/10 rounded-full blur-[100px] animate-pulse" style={{ animationDuration: '6s', animationDelay: '2s' }} />
            </div>

            {/* Left Side - Brand Narrative */}
            <div className="hidden lg:flex lg:w-[45%] items-center justify-center p-12 relative">
                <div className="relative z-10 max-w-md">
                    {/* Logo */}
                    <div className="mb-10 opacity-0 animate-[fadeInUp_0.6s_ease-out_forwards]">
                        <PlatformLogo height={55} forceDark />
                    </div>

                    {/* Headline */}
                    <div className="mb-8 opacity-0 animate-[fadeInUp_0.6s_ease-out_0.1s_forwards]">
                        <h1 className="text-4xl xl:text-5xl font-bold text-white mb-4 tracking-tight leading-tight">
                            Start your<br />
                            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
                                free trial
                            </span>
                        </h1>
                        <p className="text-slate-400 text-lg leading-relaxed">
                            Join thousands of businesses using SmartBiz to streamline operations and boost growth.
                        </p>
                    </div>

                    {/* Feature Grid */}
                    <div className="grid grid-cols-2 gap-4 opacity-0 animate-[fadeInUp_0.6s_ease-out_0.2s_forwards]">
                        {[
                            { icon: Shield, label: 'Enterprise Security' },
                            { icon: Zap, label: 'Real-time Analytics' },
                            { icon: Sparkles, label: 'AI Intelligence' },
                            { icon: CheckCircle2, label: '24/7 Support' },
                        ].map((feature, i) => (
                            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                                <feature.icon className="text-cyan-400" size={18} />
                                <span className="text-sm font-medium text-slate-300">{feature.label}</span>
                            </div>
                        ))}
                    </div>

                    {/* Trial Badge */}
                    <div className="mt-8 p-4 rounded-xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 opacity-0 animate-[fadeInUp_0.6s_ease-out_0.3s_forwards]">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-cyan-500 flex items-center justify-center">
                                <Sparkles className="text-white" size={20} />
                            </div>
                            <div>
                                <p className="text-white font-bold">7-day free trial</p>
                                <p className="text-sm text-slate-400">No credit card required</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Registration Form */}
            <div className="flex-1 flex items-center justify-center p-6 lg:p-12 relative">
                <div className="w-full max-w-md">
                    {/* Glass Card */}
                    <div className="relative bg-white/5 backdrop-blur-2xl rounded-3xl border border-white/10 p-8 lg:p-10 shadow-2xl shadow-black/50 opacity-0 animate-[fadeInUp_0.6s_ease-out_0.1s_forwards]">
                        {/* Glow effect */}
                        <div className="absolute -inset-px bg-gradient-to-b from-white/10 to-transparent rounded-3xl pointer-events-none" />
                        
                        <div className="relative z-10">
                            {/* Header */}
                            <div className="text-center mb-8">
                                <div className="lg:hidden mb-6 flex justify-center">
                                    <PlatformLogo height={45} forceDark />
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-2">Create your account</h2>
                                <p className="text-slate-400 text-sm">Get started with your business journey</p>
                            </div>

                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                                {/* Business Name */}
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Business Name</label>
                                    <div className="relative group">
                                        <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                                        <input
                                            type="text"
                                            placeholder="Acme Inc."
                                            {...register('businessName')}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all"
                                        />
                                    </div>
                                    {errors.businessName && (
                                        <p className="text-xs text-red-400 ml-1">{errors.businessName.message}</p>
                                    )}
                                </div>

                                {/* Full Name */}
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Full Name</label>
                                    <div className="relative group">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                                        <input
                                            type="text"
                                            placeholder="John Doe"
                                            {...register('name')}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all"
                                        />
                                    </div>
                                    {errors.name && (
                                        <p className="text-xs text-red-400 ml-1">{errors.name.message}</p>
                                    )}
                                </div>

                                {/* Email */}
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Email</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                                        <input
                                            type="email"
                                            placeholder="you@company.com"
                                            {...register('email')}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all"
                                        />
                                    </div>
                                    {errors.email && (
                                        <p className="text-xs text-red-400 ml-1">{errors.email.message}</p>
                                    )}
                                </div>

                                {/* Password */}
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Password</label>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            {...register('password')}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-12 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="text-xs text-red-400 ml-1">{errors.password.message}</p>
                                    )}
                                </div>

                                {/* Terms */}
                                <div className="flex items-start gap-2.5">
                                    <div className="relative mt-0.5">
                                        <input type="checkbox" className="peer sr-only" id="terms" />
                                        <div className="w-5 h-5 rounded-md border border-white/20 bg-white/5 peer-checked:bg-cyan-500 peer-checked:border-cyan-500 transition-all" />
                                        <CheckCircle2 className="absolute inset-0 m-auto text-white scale-0 peer-checked:scale-100 transition-transform" size={14} />
                                    </div>
                                    <label htmlFor="terms" className="text-sm text-slate-400 cursor-pointer">
                                        I agree to the{' '}
                                        <Link to="/terms" className="text-cyan-400 hover:text-cyan-300 transition-colors">Terms</Link>
                                        {' '}and{' '}
                                        <Link to="/privacy" className="text-cyan-400 hover:text-cyan-300 transition-colors">Privacy Policy</Link>
                                    </label>
                                </div>

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full group relative overflow-hidden rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 py-4 font-semibold text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    <span className="relative z-10 flex items-center justify-center gap-2">
                                        {loading ? (
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                Create account
                                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </span>
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </button>
                            </form>

                            {/* Footer */}
                            <div className="mt-8 pt-6 border-t border-white/10 text-center">
                                <p className="text-sm text-slate-400">
                                    Already have an account?{' '}
                                    <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">
                                        Sign in
                                    </Link>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>
        </div>
    );
};

export default RegisterPage;
