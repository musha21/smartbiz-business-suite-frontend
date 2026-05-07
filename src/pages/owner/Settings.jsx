import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
    Building2,
    Receipt,
    Percent,
    Palette,
    Save,
    ArrowLeft,
    Globe,
    Bell,
    Lock
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const TABS = [
    { id: 'business', label: 'Business', icon: Building2 },
    { id: 'invoice', label: 'Invoices', icon: Receipt },
    { id: 'tax', label: 'Tax & Currency', icon: Percent },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
];

const Settings = () => {
    const { profile, updateProfileState } = useAuth();
    const { isDarkMode, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('business');
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        businessName: profile?.businessName || '',
        ownerName: profile?.ownerName || '',
        email: profile?.email || '',
        phone: profile?.phone || '',
        address: profile?.address || '',
        country: profile?.country || '',
        currency: profile?.currency || 'LKR',
        invoicePrefix: profile?.invoicePrefix || 'INV',
        paymentTerms: profile?.paymentTerms || 'Net 30',
        taxRate: profile?.taxRate || 0,
        brandColor: profile?.brandColor || '#6366f1',
        brandTone: profile?.brandTone || 'professional',
        language: profile?.language || 'en',
        emailNotifications: profile?.emailNotifications ?? true,
        stockAlerts: profile?.stockAlerts ?? true,
    });

    const update = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

    const handleSave = async () => {
        setSaving(true);
        // Simulate API call
        await new Promise(r => setTimeout(r, 800));
        updateProfileState?.({ ...profile, ...form });
        setSaving(false);
    };

    const renderTab = () => {
        switch (activeTab) {
            case 'business':
                return (
                    <div className="space-y-8">
                        <h3 className={`text-xl font-black italic uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Business Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Business Name</label>
                                <Input value={form.businessName} onChange={update('businessName')} placeholder="Your Business Name" />
                            </div>
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Owner Name</label>
                                <Input value={form.ownerName} onChange={update('ownerName')} placeholder="Owner / Manager Name" />
                            </div>
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Email</label>
                                <Input type="email" value={form.email} onChange={update('email')} placeholder="business@example.com" />
                            </div>
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Phone</label>
                                <Input value={form.phone} onChange={update('phone')} placeholder="+94 71 234 5678" />
                            </div>
                            <div className="md:col-span-2 space-y-2">
                                <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Address</label>
                                <textarea
                                    value={form.address}
                                    onChange={update('address')}
                                    rows={3}
                                    className={`w-full px-4 py-3 rounded-[18px] border text-sm font-bold outline-none resize-none ${
                                        isDarkMode
                                            ? 'bg-white/5 border-white/5 text-white placeholder:text-slate-700 focus:ring-1 focus:ring-indigo-500/30'
                                            : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-1 focus:ring-indigo-500/30'
                                    }`}
                                    placeholder="123 Main Street, City, Country"
                                />
                            </div>
                        </div>
                    </div>
                );

            case 'invoice':
                return (
                    <div className="space-y-8">
                        <h3 className={`text-xl font-black italic uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Invoice Defaults</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Invoice Prefix</label>
                                <Input value={form.invoicePrefix} onChange={update('invoicePrefix')} placeholder="INV" />
                            </div>
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Payment Terms</label>
                                <select
                                    value={form.paymentTerms}
                                    onChange={update('paymentTerms')}
                                    className={`w-full px-4 py-3 rounded-[18px] border text-sm font-bold outline-none ${
                                        isDarkMode
                                            ? 'bg-white/5 border-white/5 text-white'
                                            : 'bg-slate-50 border-slate-200 text-slate-900'
                                    }`}
                                >
                                    <option>Due on Receipt</option>
                                    <option>Net 7</option>
                                    <option>Net 14</option>
                                    <option>Net 30</option>
                                    <option>Net 60</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Brand Color</label>
                                <div className="flex items-center gap-3">
                                    <input type="color" value={form.brandColor} onChange={update('brandColor')} className="w-12 h-12 rounded-xl cursor-pointer border-0 p-0" />
                                    <Input value={form.brandColor} onChange={update('brandColor')} placeholder="#6366f1" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Brand Tone</label>
                                <select
                                    value={form.brandTone}
                                    onChange={update('brandTone')}
                                    className={`w-full px-4 py-3 rounded-[18px] border text-sm font-bold outline-none ${
                                        isDarkMode
                                            ? 'bg-white/5 border-white/5 text-white'
                                            : 'bg-slate-50 border-slate-200 text-slate-900'
                                    }`}
                                >
                                    <option>Professional</option>
                                    <option>Friendly</option>
                                    <option>Modern</option>
                                    <option>Classic</option>
                                </select>
                            </div>
                        </div>
                    </div>
                );

            case 'tax':
                return (
                    <div className="space-y-8">
                        <h3 className={`text-xl font-black italic uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Tax & Currency</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Default Currency</label>
                                <select
                                    value={form.currency}
                                    onChange={update('currency')}
                                    className={`w-full px-4 py-3 rounded-[18px] border text-sm font-bold outline-none ${
                                        isDarkMode
                                            ? 'bg-white/5 border-white/5 text-white'
                                            : 'bg-slate-50 border-slate-200 text-slate-900'
                                    }`}
                                >
                                    <option value="LKR">LKR (Rs) — Sri Lankan Rupee</option>
                                    <option value="USD">USD ($) — US Dollar</option>
                                    <option value="EUR">EUR (€) — Euro</option>
                                    <option value="GBP">GBP (£) — British Pound</option>
                                    <option value="INR">INR (₹) — Indian Rupee</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Tax Rate (%)</label>
                                <Input type="number" value={form.taxRate} onChange={update('taxRate')} placeholder="0" />
                            </div>
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Country</label>
                                <Input value={form.country} onChange={update('country')} placeholder="Sri Lanka" />
                            </div>
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Language</label>
                                <select
                                    value={form.language}
                                    onChange={update('language')}
                                    className={`w-full px-4 py-3 rounded-[18px] border text-sm font-bold outline-none ${
                                        isDarkMode
                                            ? 'bg-white/5 border-white/5 text-white'
                                            : 'bg-slate-50 border-slate-200 text-slate-900'
                                    }`}
                                >
                                    <option value="en">English</option>
                                    <option value="si">Sinhala</option>
                                    <option value="ta">Tamil</option>
                                </select>
                            </div>
                        </div>
                    </div>
                );

            case 'appearance':
                return (
                    <div className="space-y-8">
                        <h3 className={`text-xl font-black italic uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Appearance</h3>
                        <div className={`p-6 rounded-[28px] border ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className={`text-sm font-black uppercase tracking-wide ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Dark Mode</p>
                                    <p className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Toggle between light and dark theme</p>
                                </div>
                                <button
                                    onClick={toggleTheme}
                                    className={`relative w-14 h-8 rounded-full transition-colors ${isDarkMode ? 'bg-indigo-600' : 'bg-slate-300'}`}
                                >
                                    <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-transform ${isDarkMode ? 'translate-x-7' : 'translate-x-1'}`} />
                                </button>
                            </div>
                        </div>
                    </div>
                );

            case 'notifications':
                return (
                    <div className="space-y-8">
                        <h3 className={`text-xl font-black italic uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Notification Preferences</h3>
                        <div className="space-y-4">
                            {[
                                { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive updates via email' },
                                { key: 'stockAlerts', label: 'Stock Alerts', desc: 'Get notified when inventory is low' },
                            ].map(item => (
                                <div key={item.key} className={`flex items-center justify-between p-5 rounded-[24px] border ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                                    <div>
                                        <p className={`text-sm font-black uppercase tracking-wide ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{item.label}</p>
                                        <p className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>{item.desc}</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={form[item.key]}
                                        onChange={update(item.key)}
                                        className="w-6 h-6 accent-indigo-600 cursor-pointer"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="space-y-10 pb-20">
            {/* Header */}
            <div className={`flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-200'}`}>
                <div className="space-y-2">
                    <h1 className={`text-5xl font-black tracking-tighter italic uppercase leading-none ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        Settings
                    </h1>
                    <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        Configure your business preferences
                    </p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className={`flex items-center gap-2 px-6 py-3.5 border rounded-[20px] font-black uppercase tracking-widest text-[10px] transition-all ${
                            isDarkMode
                                ? 'border-white/5 text-slate-400 hover:bg-white/5 hover:text-white'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        <ArrowLeft size={14} />
                        Dashboard
                    </button>
                    <Button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 px-6 py-3.5 bg-indigo-600 text-white rounded-[20px] font-black uppercase tracking-widest text-[10px] hover:bg-indigo-500 transition-all active:scale-95"
                    >
                        <Save size={14} />
                        {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>
            </div>

            {/* Tabs */}
            <div className={`flex flex-wrap gap-2 p-2 rounded-[24px] border ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200'}`}>
                {TABS.map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-5 py-3 rounded-[18px] text-[11px] font-black uppercase tracking-wider transition-all ${
                                isActive
                                    ? (isDarkMode ? 'bg-indigo-600 text-white' : 'bg-indigo-600 text-white')
                                    : (isDarkMode ? 'text-slate-500 hover:text-white hover:bg-white/[0.03]' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50')
                            }`}
                        >
                            <Icon size={16} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Content */}
            <div className={`p-8 md:p-10 rounded-[40px] border ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200'}`}>
                {renderTab()}
            </div>
        </div>
    );
};

export default Settings;
