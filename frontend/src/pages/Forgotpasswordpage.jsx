import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Mail, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ForgotPasswordPage = () => {
    const { forgotPassword } = useAuth();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const res = await forgotPassword(email);
        if (res.success) {
            setSent(true);
        } else {
            setError(res.message);
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
            <div className="w-full max-w-[420px]">

                {/* Logo */}
                <div className="text-center mb-8">
                    <Link to="/" className="inline-flex items-center gap-2 justify-center">
                        <div className="h-10 w-10 rounded-2xl bg-blue-900 flex items-center justify-center">
                            <GraduationCap className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-blue-900 font-bold text-xl tracking-tight">
                            College<span className="text-blue-500">Batao</span>
                        </span>
                    </Link>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">

                    {/* Success State */}
                    {sent ? (
                        <div className="text-center space-y-4">
                            <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                                <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">Check your email</h2>
                                <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                                    If <strong>{email}</strong> is registered, a password reset link has been sent. Link expires in 15 minutes.
                                </p>
                            </div>
                            <Link to="/login"
                                className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors">
                                <ArrowLeft className="h-4 w-4" /> Back to Sign In
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="mb-6">
                                <h2 className="text-xl font-bold text-slate-800">Forgot Password?</h2>
                                <p className="text-slate-500 text-sm mt-1">Enter your email and we'll send you a reset link.</p>
                            </div>

                            {error && (
                                <div className="mb-4 flex items-start gap-2.5 px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600">
                                    <span className="mt-0.5 flex-shrink-0">⚠</span>
                                    <span>{error}</span>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                            placeholder="your@email.com"
                                            required
                                            autoFocus
                                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 focus:bg-white transition-all"
                                        />
                                    </div>
                                </div>

                                <button type="submit" disabled={loading}
                                    className="w-full py-3 bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2">
                                    {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : 'Send Reset Link'}
                                </button>
                            </form>

                            <div className="mt-5 text-center">
                                <Link to="/login"
                                    className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors">
                                    <ArrowLeft className="h-4 w-4" /> Back to Sign In
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;