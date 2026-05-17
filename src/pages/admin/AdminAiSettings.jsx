import React, { useState, useEffect } from 'react';
import { Key, Save, Eye, EyeOff, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../../api/axios';

const AdminAiSettings = () => {
    const [maskedKey, setMaskedKey] = useState('');
    const [hasDbKey, setHasDbKey] = useState(false);
    const [newKey, setNewKey] = useState('');
    const [showKey, setShowKey] = useState(false);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const fetchCurrentKey = async () => {
        setFetching(true);
        try {
            const res = await api.get('/admin/settings/openai-key');
            setMaskedKey(res.data.maskedKey);
            setHasDbKey(res.data.hasDbKey === 'true');
        } catch {
            setError('Failed to load current key.');
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        fetchCurrentKey();
    }, []);

    const handleSave = async () => {
        if (!newKey.trim()) {
            setError('API key cannot be empty.');
            return;
        }
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            await api.put('/admin/settings/openai-key', { apiKey: newKey.trim() });
            setSuccess('API key updated successfully. Takes effect immediately.');
            setNewKey('');
            fetchCurrentKey();
        } catch (err) {
            setError(err?.response?.data?.error || 'Failed to update API key.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-2xl">
            <div className="mb-8">
                <h1 className="text-2xl font-black text-white mb-1">AI Settings</h1>
                <p className="text-slate-400 text-sm">Manage the OpenAI API key used by the SmartBiz AI chatbot and AI features.</p>
            </div>

            {/* Current Key Card */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-lg bg-violet-600/20 border border-violet-500/30 flex items-center justify-center">
                        <Key size={16} className="text-violet-400" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-white">Current Active Key</p>
                        <p className="text-xs text-slate-500">{hasDbKey ? 'Stored in database' : 'Using application.properties default'}</p>
                    </div>
                    <button
                        onClick={fetchCurrentKey}
                        className="ml-auto text-slate-500 hover:text-slate-300 transition-colors"
                        title="Refresh"
                    >
                        <RefreshCw size={14} className={fetching ? 'animate-spin' : ''} />
                    </button>
                </div>
                <div className="bg-black/30 rounded-xl px-4 py-3 font-mono text-sm text-slate-300 border border-white/5">
                    {fetching ? (
                        <span className="text-slate-500">Loading...</span>
                    ) : (
                        maskedKey
                    )}
                </div>
            </div>

            {/* Update Key Card */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <p className="text-sm font-bold text-white mb-1">Update API Key</p>
                <p className="text-xs text-slate-500 mb-4">
                    Paste your new OpenAI API key below. It will be saved to the database and take effect immediately — no restart required.
                </p>

                <div className="relative mb-4">
                    <input
                        type={showKey ? 'text' : 'password'}
                        value={newKey}
                        onChange={(e) => { setNewKey(e.target.value); setError(''); setSuccess(''); }}
                        placeholder="sk-proj-..."
                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 pr-12 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-violet-500 font-mono transition-colors"
                    />
                    <button
                        onClick={() => setShowKey(v => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                        tabIndex={-1}
                    >
                        {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                </div>

                {success && (
                    <div className="flex items-center gap-2 text-emerald-400 text-sm mb-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3">
                        <CheckCircle size={15} />
                        {success}
                    </div>
                )}
                {error && (
                    <div className="flex items-center gap-2 text-red-400 text-sm mb-4 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                        <AlertCircle size={15} />
                        {error}
                    </div>
                )}

                <button
                    onClick={handleSave}
                    disabled={loading || !newKey.trim()}
                    className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-colors"
                >
                    <Save size={14} />
                    {loading ? 'Saving...' : 'Save Key'}
                </button>
            </div>

            {/* Info box */}
            <div className="mt-4 bg-amber-500/5 border border-amber-500/20 rounded-xl px-4 py-3">
                <p className="text-xs text-amber-400/80">
                    <strong>Security note:</strong> The key is stored in the database. Only admins can view or update it. The key is never exposed in full to the frontend.
                </p>
            </div>
        </div>
    );
};

export default AdminAiSettings;
