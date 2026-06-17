import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../api/auth.service';
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    Sparkles,
    Zap,
    Shield,
    CheckCircle2
} from 'lucide-react';
import PlatformLogo from '../../components/ui/PlatformLogo';

const loginSchema = z.object({
    email: z.string().min(1, 'Email or username is required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

const LoginPage = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [rateLimitTimer, setRateLimitTimer] = useState(0);
    const [rateLimitMessage, setRateLimitMessage] = useState("");
    const { login: authLogin } = useAuth();
    const navigate = useNavigate();

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(loginSchema),
    });

    useEffect(() => {
        let interval;
        if (rateLimitTimer > 0) {
            interval = setInterval(() => setRateLimitTimer((prev) => prev - 1), 1000);
        } else if (rateLimitTimer === 0 && rateLimitMessage) {
            setRateLimitMessage("");
        }
        return () => clearInterval(interval);
    }, [rateLimitTimer, rateLimitMessage]);

    const onSubmit = async (data) => {
        if (rateLimitTimer > 0) return;
        setLoading(true);
        try {
            const response = await authService.login(data);
            const { hasProfile } = await authLogin(response);

            const rawRole = response.role || response.user?.role;
            const normalizedRole = rawRole === 'USER' ? 'OWNER' : rawRole;

            if (normalizedRole === 'ADMIN') {
                navigate('/admin/dashboard');
            } else if (normalizedRole === 'STAFF') {
                navigate('/dashboard');
            } else if (normalizedRole === 'OWNER' && !hasProfile) {
                navigate('/setup-profile');
            } else {
                navigate('/dashboard');
            }
        } catch (error) {
            if (error.status === 429 || error.isRateLimit) {
                setRateLimitMessage(error.message || "Too many login attempts. Please wait 1 minute.");
                setRateLimitTimer(60);
            }
            // Other Errors Handled Globally
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-[#0f0f12] font-sans overflow-hidden">
            {/* Visit Site Button - Top Right */}
            <Link 
                to="/"
                className="fixed top-6 right-6 z-50 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/20 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all backdrop-blur-sm"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                Visit Site
            </Link>

            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-cyan-500/20 rounded-full blur-[150px] animate-pulse" style={{ animationDuration: '4s' }} />
                <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/15 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '5s', animationDelay: '1s' }} />
                <div className="absolute top-[40%] left-[30%] w-[300px] h-[300px] bg-sky-400/10 rounded-full blur-[100px] animate-pulse" style={{ animationDuration: '6s', animationDelay: '2s' }} />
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
                            Welcome back to<br />
                            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
                                SmartBiz
                            </span>
                        </h1>
                        <p className="text-slate-400 text-lg leading-relaxed">
                            Manage your business with AI-powered tools designed for modern enterprises.
                        </p>
                    </div>

                    {/* Feature Grid */}
                    <div className="grid grid-cols-2 gap-4 opacity-0 animate-[fadeInUp_0.6s_ease-out_0.2s_forwards]">
                        {[
                            { icon: Shield, label: 'Enterprise Security' },
                            { icon: Zap, label: 'Real-time Analytics' },
                            { icon: Sparkles, label: 'AI Intelligence' },
                            { icon: CheckCircle2, label: '99.9% Uptime' },
                        ].map((feature, i) => (
                            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                                <feature.icon className="text-cyan-400" size={18} />
                                <span className="text-sm font-medium text-slate-300">{feature.label}</span>
                            </div>
                        ))}
                    </div>

                    {/* Stats */}
                    <div className="mt-10 pt-8 border-t border-white/10 flex items-center gap-6 opacity-0 animate-[fadeInUp_0.6s_ease-out_0.3s_forwards]">
                        <div className="flex -space-x-3">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="w-10 h-10 rounded-full border-2 border-[#0f0f12] bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white overflow-hidden">
                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 20}`} alt="user" />
                                </div>
                            ))}
                        </div>
                        <div>
                            <p className="text-white font-bold">2,000+</p>
                            <p className="text-xs text-slate-500">Active businesses</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Authentication Form */}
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
                                <h2 className="text-2xl font-bold text-white mb-2">Sign in to your account</h2>
                                <p className="text-slate-400 text-sm">Enter your credentials to access your dashboard</p>
                            </div>

                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                                {/* Email / Username Input */}
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Email or Username</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                                        <input
                                            type="text"
                                            placeholder="you@company.com or username"
                                            {...register('email')}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all"
                                        />
                                    </div>
                                    {errors.email && (
                                        <p className="text-xs text-red-400 ml-1">{errors.email.message}</p>
                                    )}
                                </div>

                                {/* Password Input */}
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

                                {/* Options */}
                                <div className="flex items-center justify-between">
                                    <label className="flex items-center gap-2.5 cursor-pointer group">
                                        <div className="relative">
                                            <input type="checkbox" className="peer sr-only" />
                                            <div className="w-5 h-5 rounded-md border border-white/20 bg-white/5 peer-checked:bg-cyan-500 peer-checked:border-cyan-500 transition-all" />
                                            <CheckCircle2 className="absolute inset-0 m-auto text-white scale-0 peer-checked:scale-100 transition-transform" size={14} />
                                        </div>
                                        <span className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors">Remember me</span>
                                    </label>
                                    <Link to="/forgot-password" className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors font-medium">
                                        Forgot password?
                                    </Link>
                                </div>

                                {/* Rate Limit Message */}
                                {rateLimitMessage && (
                                    <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20 text-center">
                                        <p className="text-sm text-orange-400">{rateLimitMessage}</p>
                                    </div>
                                )}

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={loading || rateLimitTimer > 0}
                                    className="w-full group relative overflow-hidden rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 py-4 font-semibold text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    <span className="relative z-10 flex items-center justify-center gap-2">
                                        {loading ? (
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : rateLimitTimer > 0 ? (
                                            `Try again in ${rateLimitTimer}s`
                                        ) : (
                                            <>
                                                Sign in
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
                                    Don't have an account?{' '}
                                    <Link to="/register" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">
                                        Create account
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

export default LoginPage;
