'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, RefreshCw, AlertCircle } from 'lucide-react';

export default function LoginPage() {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password }),
            });

            if (res.ok) {
                router.push('/');
                router.refresh();
            } else {
                const data = await res.json();
                setError(data.message || 'Senha incorreta');
            }
        } catch (err) {
            setError('Erro ao conectar com o servidor');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-jalapao-terra flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-black tracking-tight text-jalapao-primary uppercase">Jalapão Monitor</h1>
                    <p className="text-jalapao-text/60 mt-2 font-medium">Hub de Acesso Restrito</p>
                </div>

                <div className="bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-2xl border border-jalapao-border">
                    <div className="w-16 h-16 bg-jalapao-secondary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-jalapao-secondary">
                        <Lock className="w-8 h-8" />
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-jalapao-text/40 uppercase tracking-widest ml-1">Senha de Acesso</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoFocus
                                className="w-full bg-white border-2 border-jalapao-border rounded-2xl px-5 py-4 text-lg font-bold text-jalapao-text focus:border-jalapao-secondary focus:ring-4 focus:ring-jalapao-secondary/10 outline-none transition-all placeholder:text-jalapao-text/20"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold animate-in fade-in slide-in-from-top-2">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-jalapao-primary hover:bg-jalapao-primary/90 text-white font-black py-4 rounded-2xl shadow-xl shadow-jalapao-primary/20 transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
                        >
                            {loading ? <RefreshCw className="w-6 h-6 animate-spin" /> : 'ENTRAR NO HUB'}
                        </button>
                    </form>
                </div>

                <div className="mt-8 text-center text-xs text-jalapao-text/40 font-mono">
                    JALAPÃO MONITOR V2.0 | UFT & FAPT/SEPLAN
                </div>
            </div>
        </div>
    );
}
