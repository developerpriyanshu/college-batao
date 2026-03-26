import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Mail, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
    const { forgotPassword } = useAuth();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const data = await forgotPassword(email);
        if (data.success) {
            setSent(true);
        } else {
            toast.error(data.message || 'Something went wrong');
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 flex items-center justify-center px-4">
            <div className="w-full max-w-md">

                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <GraduationCap className="h-9 w-9 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">CollegeBatao</h1>
                    <p className="text-gray-400 text-sm mt-1">Admin Panel</p>
                </div>

                <div className="bg-white rounded-2xl shadow-2xl p-8">

                    {/* Success State */}
                    {sent ? (
                        <div className="text-center space-y-4">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle2 className="h-8 w-8 text-green-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Check your email</h2>
                                <p className="text-gray-500 text-sm mt-2 leading-relaxed">
                                    If <strong>{email}</strong> is registered, a password reset link has been sent. Check your inbox.
                                </p>
                                <p className="text-gray-400 text-xs mt-2">Link expires in 15 minutes.</p>
                            </div>
                            <Link
                                to="/login"
                                className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
                            >
                                <ArrowLeft className="h-4 w-4" /> Back to Sign In
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="mb-6">
                                <h2 className="text-xl font-bold text-gray-900">Forgot Password</h2>
                                <p className="text-gray-500 text-sm mt-1">Enter your admin email and we'll send you a reset link.</p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="admin@collegebatao.com"
                                            required
                                            className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-600 transition-colors"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-blue-900 hover:bg-blue-800 text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</> : 'Send Reset Link'}
                                </button>
                            </form>

                            <div className="mt-5 text-center">
                                <Link
                                    to="/login"
                                    className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                                >
                                    <ArrowLeft className="h-4 w-4" /> Back to Sign In
                                </Link>
                            </div>
                        </>
                    )}
                </div>

                <p className="text-center text-gray-500 text-xs mt-6">
                    CollegeBatao Admin Panel © {new Date().getFullYear()}
                </p>
            </div>
        </div>
    );
};

export default ForgotPassword;