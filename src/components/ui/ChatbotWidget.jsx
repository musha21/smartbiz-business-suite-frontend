import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, RotateCcw, Send, Sparkles, Maximize2, Minimize2, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { aiService } from '../../api/ai.service';
import { useTheme } from '../../context/ThemeContext';

const WELCOME_MESSAGE = {
    role: 'bot',
    content: "Hi! I'm SmartBiz AI 👋 Ask me about your invoices, sales, customers, stock, or how to grow your business.",
    intent: 'GENERAL',
};

const QUICK_REPLIES = [
    'Show unpaid invoices',
    "Today's sales",
    'Low stock products',
    'How to improve my business',
];

const TypingIndicator = ({ isDarkMode }) => (
    <div className="flex items-end gap-2 mb-3">
        <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${isDarkMode ? 'bg-violet-700' : 'bg-violet-600'}`}>
            <Bot size={14} className="text-white" />
        </div>
        <div className={`px-4 py-3 rounded-2xl rounded-bl-none ${isDarkMode ? 'bg-[#1e1f26]' : 'bg-gray-100'}`}>
            <div className="flex gap-1 items-center h-4">
                <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
        </div>
    </div>
);

const ChatMessage = ({ msg, isDarkMode, onNavigate }) => {
    const isBot = msg.role === 'bot';

    if (isBot) {
        return (
            <div className="flex items-end gap-2 mb-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${isDarkMode ? 'bg-violet-700' : 'bg-violet-600'}`}>
                    <Bot size={14} className="text-white" />
                </div>
                <div className="max-w-[75%] flex flex-col gap-1.5">
                    <div className={`px-4 py-2.5 rounded-2xl rounded-bl-none text-sm leading-relaxed whitespace-pre-wrap
                        ${isDarkMode ? 'bg-[#1e1f26] text-slate-200' : 'bg-gray-100 text-slate-800'}`}>
                        {msg.content}
                    </div>
                    {msg.actionLink && (
                        <button
                            onClick={() => onNavigate(msg.actionLink)}
                            className={`self-start flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors
                                ${isDarkMode
                                    ? 'bg-violet-600/20 text-violet-300 hover:bg-violet-600/40 border border-violet-600/30'
                                    : 'bg-violet-50 text-violet-700 hover:bg-violet-100 border border-violet-200'
                                }`}
                        >
                            <ExternalLink size={11} />
                            {msg.actionLabel || 'View'}
                        </button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="flex justify-end mb-3">
            <div className="max-w-[75%] px-4 py-2.5 rounded-2xl rounded-br-none text-sm leading-relaxed whitespace-pre-wrap bg-violet-600 text-white">
                {msg.content}
            </div>
        </div>
    );
};

const ChatbotWidget = () => {
    const { isDarkMode } = useTheme();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [messages, setMessages] = useState([WELCOME_MESSAGE]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [showQuickReplies, setShowQuickReplies] = useState(true);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    const autoResize = () => {
        const el = inputRef.current;
        if (!el) return;
        el.style.height = 'auto';
        const lineHeight = 20;
        const maxHeight = lineHeight * 3 + 16;
        el.style.height = Math.min(el.scrollHeight, maxHeight) + 'px';
        el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden';
    };

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, loading]);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);

    const buildHistory = (msgs) =>
        msgs
            .filter((m) => m.role === 'user' || m.role === 'bot')
            .slice(-6)
            .map((m) => ({ role: m.role === 'bot' ? 'assistant' : 'user', content: m.content }));

    const sendMessage = async (text) => {
        const trimmed = (text || input).trim();
        if (!trimmed || loading) return;

        const userMsg = { role: 'user', content: trimmed };
        const updated = [...messages, userMsg];
        setMessages(updated);
        setInput('');
        if (inputRef.current) {
            inputRef.current.style.height = 'auto';
            inputRef.current.style.overflowY = 'hidden';
        }
        setLoading(true);
        setShowQuickReplies(false);

        try {
            const data = await aiService.chat(trimmed, buildHistory(messages));
            setMessages((prev) => [...prev, {
                role: 'bot',
                content: data.reply,
                intent: data.intent,
                actionLink: data.actionLink || null,
                actionLabel: data.actionLabel || null,
            }]);
        } catch (err) {
            const status = err?.response?.status;
            const errMsg =
                status === 403
                    ? "You've reached your AI credit limit for this month. Please upgrade your plan."
                    : 'Something went wrong. Please try again.';
            setMessages((prev) => [...prev, { role: 'bot', content: errMsg, intent: 'ERROR' }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const handleReset = () => {
        setMessages([WELCOME_MESSAGE]);
        setShowQuickReplies(true);
        setInput('');
    };

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setIsOpen((v) => !v)}
                className={`fixed bottom-6 right-6 z-[9998] w-14 h-14 rounded-full shadow-2xl
                    flex items-center justify-center transition-all duration-300
                    bg-gradient-to-br from-violet-600 to-purple-700 hover:from-violet-500 hover:to-purple-600
                    ${!isOpen ? 'animate-pulse-slow' : ''}
                `}
                title="SmartBiz AI"
            >
                {isOpen ? (
                    <X size={22} className="text-white" />
                ) : (
                    <Bot size={24} className="text-white" />
                )}
            </button>

            {/* Chat Popup */}
            {isOpen && (
                <div
                    className={`fixed bottom-24 right-6 z-[9997] flex flex-col
                        ${isExpanded ? 'w-[600px] h-[700px]' : 'w-[360px] h-[520px]'}
                        rounded-2xl shadow-2xl overflow-hidden border
                        transition-all duration-300 animate-in slide-in-from-bottom-4 fade-in
                        ${isDarkMode
                            ? 'bg-[#13141a] border-[#2a2b35]'
                            : 'bg-white border-gray-200'
                        }`}
                >
                    {/* Header */}
                    <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-violet-600 to-purple-700 flex-shrink-0">
                        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                            <Bot size={18} className="text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-white font-semibold text-sm leading-none">SmartBiz AI</p>
                            <p className="text-violet-200 text-xs mt-0.5 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                                We're online...
                            </p>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={handleReset}
                                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                                title="Reset chat"
                            >
                                <RotateCcw size={14} className="text-white" />
                            </button>
                            <button
                                onClick={() => setIsExpanded((v) => !v)}
                                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                                title={isExpanded ? 'Collapse' : 'Expand'}
                            >
                                {isExpanded
                                    ? <Minimize2 size={14} className="text-white" />
                                    : <Maximize2 size={14} className="text-white" />
                                }
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                                title="Close"
                            >
                                <X size={14} className="text-white" />
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-0 scrollbar-thin">
                        {messages.map((msg, i) => (
                            <ChatMessage key={i} msg={msg} isDarkMode={isDarkMode} onNavigate={(path) => { navigate(path); setIsOpen(false); }} />
                        ))}

                        {loading && <TypingIndicator isDarkMode={isDarkMode} />}

                        {/* Quick Replies */}
                        {showQuickReplies && !loading && messages.length === 1 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                                {QUICK_REPLIES.map((qr) => (
                                    <button
                                        key={qr}
                                        onClick={() => sendMessage(qr)}
                                        className={`text-xs px-3 py-1.5 rounded-full border transition-colors
                                            ${isDarkMode
                                                ? 'border-violet-600 text-violet-300 hover:bg-violet-600/20'
                                                : 'border-violet-400 text-violet-700 hover:bg-violet-50'
                                            }`}
                                    >
                                        {qr}
                                    </button>
                                ))}
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Powered by label */}
                    <div className={`text-center py-1 text-[10px] flex items-center justify-center gap-1
                        ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                        <Sparkles size={9} />
                        Powered by SmartBiz AI · GPT-4o mini
                    </div>

                    {/* Input */}
                    <div className={`flex items-end gap-2 px-3 py-3 border-t flex-shrink-0
                        ${isDarkMode ? 'border-[#2a2b35] bg-[#13141a]' : 'border-gray-100 bg-white'}`}>
                        <textarea
                            ref={inputRef}
                            rows={1}
                            value={input}
                            onChange={(e) => { setInput(e.target.value); autoResize(); }}
                            onKeyDown={handleKeyDown}
                            placeholder="Enter message..."
                            disabled={loading}
                            className={`flex-1 text-sm px-3 py-2 rounded-xl outline-none resize-none transition-colors leading-5
                                ${isDarkMode
                                    ? 'bg-[#1e1f26] text-slate-200 placeholder-slate-500 border border-[#2a2b35] focus:border-violet-600'
                                    : 'bg-gray-100 text-slate-800 placeholder-slate-400 border border-transparent focus:border-violet-300'
                                }
                                disabled:opacity-50 scrollbar-thin`}
                            style={{ minHeight: '36px', maxHeight: '76px', overflowY: 'hidden' }}
                        />
                        <button
                            onClick={() => sendMessage()}
                            disabled={!input.trim() || loading}
                            className="w-9 h-9 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-40
                                flex items-center justify-center transition-colors flex-shrink-0"
                            title="Send"
                        >
                            <Send size={15} className="text-white" />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatbotWidget;
