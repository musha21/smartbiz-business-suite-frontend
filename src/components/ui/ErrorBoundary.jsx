import React from 'react';
import { AlertTriangle, RefreshCcw, Home } from 'lucide-react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error:", error, errorInfo);
        // You could send this to an error reporting service here
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null });
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-[#0c0d10] flex items-center justify-center p-6 text-center">
                    <div className="max-w-md w-full space-y-8 animate-in fade-in zoom-in duration-500">
                        <div className="relative">
                            <div className="w-24 h-24 rounded-3xl bg-rose-500/20 border-2 border-rose-500/40 flex items-center justify-center mx-auto relative z-10">
                                <AlertTriangle size={48} className="text-rose-500" />
                            </div>
                            <div className="absolute inset-0 bg-rose-500/20 blur-3xl rounded-full scale-150 animate-pulse" />
                        </div>

                        <div className="space-y-3">
                            <h1 className="text-4xl font-black text-white italic uppercase tracking-tighter">System Error</h1>
                            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs leading-relaxed">
                                Something went wrong while rendering this page. Our team has been notified.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3">
                            <button
                                onClick={this.handleReset}
                                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-2"
                            >
                                <RefreshCcw size={18} /> Reload Application
                            </button>
                            <a
                                href="/"
                                className="w-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                            >
                                <Home size={18} /> Back to Home
                            </a>
                        </div>
                        
                        {process.env.NODE_ENV === 'development' && (
                            <div className="mt-8 p-4 bg-black/40 border border-white/5 rounded-2xl text-left overflow-auto max-h-40">
                                <p className="text-[10px] font-mono text-rose-400 leading-relaxed whitespace-pre">
                                    {this.state.error?.stack}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
