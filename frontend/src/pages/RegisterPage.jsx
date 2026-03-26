import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
    Eye, EyeOff, Loader2, User, Mail, Lock, Phone,
    ShieldCheck, RefreshCw, ArrowLeft, CheckCircle2, GraduationCap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
    const { sendOTP, verifyOTP, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || '/';

    useEffect(() => {
        if (user) navigate(from, { replace: true });
    }, [user, navigate, from]);

    const [step, setStep] = useState('form'); // 'form' | 'otp' | 'success'
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [resendTimer, setResendTimer] = useState(0);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
    const otpRefs = useRef([]);

    const startResendTimer = () => {
        setResendTimer(30);
        const interval = setInterval(() => {
            setResendTimer(t => {
                if (t <= 1) { clearInterval(interval); return 0; }
                return t - 1;
            });
        }, 1000);
    };

    const handleSendOTP = async (e) => {
        e.preventDefault();
        setError('');
        if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
        if (!/^[6-9]\d{9}$/.test(phone.replace(/\s|-/g, ''))) {
            setError('Enter a valid 10-digit Indian mobile number');
            return;
        }
        setLoading(true);
        const res = await sendOTP(name, email, phone, password);
        if (res.success) {
            setStep('otp');
            setOtpValues(['', '', '', '', '', '']);
            startResendTimer();
        } else {
            setError(res.message);
        }
        setLoading(false);
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        const otp = otpValues.join('');
        if (otp.length < 6) { setError('Please enter the complete 6-digit OTP'); return; }
        setError('');
        setLoading(true);
        const res = await verifyOTP(email, otp);
        if (res.success) {
            setStep('success');
            setTimeout(() => navigate(from, { replace: true }), 1800);
        } else {
            setError(res.message);
        }
        setLoading(false);
    };

    const handleResendOTP = async () => {
        if (resendTimer > 0) return;
        setError('');
        setLoading(true);
        const res = await sendOTP(name, email, phone, password);
        if (res.success) {
            setOtpValues(['', '', '', '', '', '']);
            startResendTimer();
        } else {
            setError(res.message);
        }
        setLoading(false);
    };

    const handleOtpChange = (index, value) => {
        if (!/^\d*$/.test(value)) return;
        const newOtp = [...otpValues];
        newOtp[index] = value.slice(-1);
        setOtpValues(newOtp);
        if (value && index < 5) otpRefs.current[index + 1]?.focus();
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otpValues[index] && index > 0)
            otpRefs.current[index - 1]?.focus();
    };

    const handleOtpPaste = (e) => {
        e.preventDefault();
        const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
        const newOtp = [...otpValues];
        paste.split('').forEach((char, i) => { newOtp[i] = char; });
        setOtpValues(newOtp);
        otpRefs.current[Math.min(paste.length, 5)]?.focus();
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

                {/* Success */}
                {step === 'success' && (
                    <div className="text-center space-y-4 py-4">
                        <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                            <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Account Created!</h2>
                            <p className="text-gray-500 text-sm mt-1">Welcome to CollegeBatao, {name}! Redirecting…</p>
                        </div>
                        <Loader2 className="h-5 w-5 animate-spin text-blue-500 mx-auto" />
                    </div>
                )}

                {/* Form */}
                {step === 'form' && (
                    <>
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">Create account</h2>
                            <p className="text-gray-500 text-sm mt-1">We'll send a verification code to your email.</p>
                        </div>

                        {error && (
                            <div className="mb-5 flex items-start gap-2.5 px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600">
                                <span className="mt-0.5 flex-shrink-0">⚠</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleSendOTP} className="space-y-4">
                            {/* Name */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input type="text" placeholder="Your full name"
                                        value={name} onChange={e => setName(e.target.value)}
                                        required autoFocus
                                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all" />
                                </div>
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input type="email" placeholder="you@email.com"
                                        value={email} onChange={e => setEmail(e.target.value)}
                                        required
                                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all" />
                                </div>
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Mobile Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <span className="absolute left-10 top-1/2 -translate-y-1/2 text-sm text-gray-400 border-r border-gray-200 pr-2.5">+91</span>
                                    <input type="tel" placeholder="10-digit number"
                                        value={phone}
                                        onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                        required
                                        className="w-full pl-[4.5rem] pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all" />
                                </div>
                            </div>

                            {/* Password */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input type={showPw ? 'text' : 'password'} placeholder="Min 6 characters"
                                        value={password} onChange={e => setPassword(e.target.value)}
                                        required
                                        className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all" />
                                    <button type="button" onClick={() => setShowPw(p => !p)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                        {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>

                            <button type="submit" disabled={loading}
                                className="w-full py-3 bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2">
                                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending OTP…</> : 'Send Verification Code'}
                            </button>
                        </form>

                        <p className="text-center text-sm text-gray-500 mt-5">
                            Already have an account?{' '}
                            <Link to="/login" className="text-blue-700 font-semibold hover:underline">Sign in</Link>
                        </p>
                    </>
                )}

                {/* OTP */}
                {step === 'otp' && (
                    <>
                        <button onClick={() => { setStep('form'); setError(''); }}
                            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors">
                            <ArrowLeft className="h-4 w-4" /> Back
                        </button>

                        <div className="text-center mb-6">
                            <div className="h-14 w-14 rounded-2xl bg-blue-100 flex items-center justify-center mx-auto mb-3">
                                <ShieldCheck className="h-7 w-7 text-blue-700" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Verify your email</h2>
                            <p className="text-gray-500 text-sm mt-1">
                                We sent a 6-digit code to <span className="font-semibold text-gray-700">{email}</span>
                            </p>
                        </div>

                        {error && (
                            <div className="mb-5 flex items-start gap-2.5 px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600">
                                <span className="mt-0.5 flex-shrink-0">⚠</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleVerifyOTP} className="space-y-5">
                            <div className="flex gap-2 justify-center" onPaste={handleOtpPaste}>
                                {otpValues.map((val, i) => (
                                    <input key={i}
                                        ref={el => otpRefs.current[i] = el}
                                        type="text" inputMode="numeric" maxLength={1}
                                        value={val}
                                        onChange={e => handleOtpChange(i, e.target.value)}
                                        onKeyDown={e => handleOtpKeyDown(i, e)}
                                        style={{ height: '52px', width: '44px' }}
                                        className={`text-center text-xl font-bold border-2 rounded-xl transition-all focus:outline-none
                                            ${val ? 'border-blue-500 bg-blue-50 text-blue-900' : 'border-gray-200 bg-gray-50'}
                                            focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20`}
                                    />
                                ))}
                            </div>

                            <button type="submit" disabled={loading || otpValues.join('').length < 6}
                                className="w-full py-3 bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2">
                                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Verifying…</> : 'Verify & Create Account'}
                            </button>
                        </form>

                        <p className="text-center text-sm text-gray-500 mt-4">
                            Didn't receive the code?{' '}
                            {resendTimer > 0 ? (
                                <span className="text-gray-400">Resend in {resendTimer}s</span>
                            ) : (
                                <button type="button" onClick={handleResendOTP} disabled={loading}
                                    className="text-blue-700 font-semibold hover:underline inline-flex items-center gap-1">
                                    <RefreshCw className="h-3 w-3" /> Resend OTP
                                </button>
                            )}
                        </p>
                    </>
                )}
            </div>

            {step !== 'success' && (
                <Link to="/" className="mt-6 text-xs text-gray-400 hover:text-gray-600 inline-flex items-center gap-1">
                    <ArrowLeft className="h-3 w-3" /> Back to home
                </Link>
            )}
        </div>
    );
};

export default RegisterPage;