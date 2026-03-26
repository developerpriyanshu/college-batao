import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Mail, Lock, GraduationCap, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
    const { signin, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || '/';

    useEffect(() => {
        if (user) navigate(from, { replace: true });
    }, [user, navigate, from]);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSignIn = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const res = await signin(email, password);
        if (res.success) {
            setSuccess(true);
            setTimeout(() => navigate(from, { replace: true }), 1500);
        } else {
            setError(res.message);
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-12">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 mb-8">
                <div className="h-9 w-9 rounded-xl bg-blue-900 flex items-center justify-center">
                    <GraduationCap className="h-5 w-5 text-white" />
                </div>
                <span className="text-blue-900 font-bold text-xl tracking-tight">
                    College<span className="text-blue-500">Batao</span>
                </span>
            </Link>

            {/* Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 w-full max-w-md p-8">

                {success ? (
                    <div className="text-center space-y-4 py-4">
                        <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                            <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800">Welcome back!</h2>
                            <p className="text-slate-500 text-sm mt-1">Redirecting you…</p>
                        </div>
                        <Loader2 className="h-5 w-5 animate-spin text-blue-500 mx-auto" />
                    </div>
                ) : (
                    <>
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">Sign in</h2>
                            <p className="text-gray-500 text-sm mt-1">Welcome back! Enter your credentials to continue.</p>
                        </div>

                        {error && (
                            <div className="mb-5 flex items-start gap-2.5 px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600">
                                <span className="mt-0.5 flex-shrink-0">⚠</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleSignIn} className="space-y-4">
                            {/* Email */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="email"
                                        placeholder="you@email.com"
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        required
                                        autoFocus
                                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="block text-sm font-medium text-gray-700">Password</label>
                                    <Link to="/forgot-password" className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                                        Forgot password?
                                    </Link>
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type={showPw ? 'text' : 'password'}
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        required
                                        className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
                                    />
                                    <button type="button" onClick={() => setShowPw(p => !p)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                        {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>

                            <button type="submit" disabled={loading}
                                className="w-full py-3 bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2">
                                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : 'Sign In'}
                            </button>
                        </form>

                        <p className="text-center text-sm text-gray-500 mt-5">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-blue-700 font-semibold hover:underline">Create one free</Link>
                        </p>
                    </>
                )}
            </div>

            <Link to="/" className="mt-6 text-xs text-gray-400 hover:text-gray-600 inline-flex items-center gap-1">
                <ArrowLeft className="h-3 w-3" /> Back to home
            </Link>
        </div>
    );
};

export default LoginPage;