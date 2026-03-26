import React, { useState, useRef } from 'react';
import { X, Eye, EyeOff, Loader2, GraduationCap, User, Mail, Lock, Phone, ShieldCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const InputField = ({ icon: Icon, type, placeholder, value, onChange, rightEl, prefix }) => (
  <div className="relative">
    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
    {prefix && (
      <>
        <div className="absolute left-9 top-1/2 -translate-y-1/2 h-4 border-l border-gray-300" />
        <span className="absolute left-11 top-1/2 -translate-y-1/2 text-sm text-gray-500 font-medium">{prefix}</span>
      </>
    )}
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      required
      className={`w-full ${prefix ? 'pl-20' : 'pl-10'} pr-10 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white`}
    />
    {rightEl && (
      <button type="button" onClick={rightEl.onClick} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
        {rightEl.icon}
      </button>
    )}
  </div>
);

const AuthModal = ({ onClose, defaultTab = 'signin' }) => {
  const { sendOTP, verifyOTP, signin } = useAuth();
  const [tab, setTab] = useState(defaultTab);
  const [step, setStep] = useState('form'); // 'form' | 'otp'
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  // Sign In
  const [siEmail, setSiEmail] = useState('');
  const [siPw, setSiPw] = useState('');

  // Sign Up
  const [suName, setSuName] = useState('');
  const [suEmail, setSuEmail] = useState('');
  const [suPhone, setSuPhone] = useState('');
  const [suPw, setSuPw] = useState('');

  // OTP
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

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await signin(siEmail, siPw);
    if (res.success) onClose();
    else setError(res.message);
    setLoading(false);
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    if (suPw.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (!/^[6-9]\d{9}$/.test(suPhone.replace(/\s|-/g, ''))) {
      setError('Enter a valid 10-digit Indian mobile number');
      return;
    }
    setLoading(true);
    const res = await sendOTP(suName, suEmail, suPhone, suPw);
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
    const res = await verifyOTP(suEmail, otp);
    if (res.success) onClose();
    else setError(res.message);
    setLoading(false);
  };

  const handleResendOTP = async () => {
    if (resendTimer > 0) return;
    setError('');
    setLoading(true);
    const res = await sendOTP(suName, suEmail, suPhone, suPw);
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
    if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOtp = [...otpValues];
    paste.split('').forEach((char, i) => { newOtp[i] = char; });
    setOtpValues(newOtp);
    otpRefs.current[Math.min(paste.length, 5)]?.focus();
  };

  const switchTab = (t) => { setTab(t); setStep('form'); setError(''); setShowPw(false); };

  const eyeEl = {
    onClick: () => setShowPw(p => !p),
    icon: showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />,
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ backdropFilter: 'blur(4px)', backgroundColor: 'rgba(0,0,0,0.45)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="bg-gradient-to-br from-blue-900 to-blue-700 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-white" />
            <span className="text-white font-bold text-lg">College<span className="text-blue-200">Batao</span></span>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        {step === 'form' && (
          <div className="flex border-b border-gray-100">
            {['signin', 'signup'].map(t => (
              <button key={t} onClick={() => switchTab(t)}
                className={`flex-1 py-3 text-sm font-semibold transition-all duration-200 ${tab === t
                  ? 'text-blue-700 border-b-2 border-blue-700 bg-blue-50/50'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}>
                {t === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>
        )}

        <div className="px-6 py-6">
          {/* Error */}
          {error && (
            <div className="mb-4 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Sign In */}
          {tab === 'signin' && step === 'form' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <p className="text-gray-800 font-semibold text-base mb-1">Welcome back!</p>
                <p className="text-gray-500 text-sm mb-4">Sign in to continue your college journey</p>
              </div>
              <InputField icon={Mail} type="email" placeholder="Email address" value={siEmail} onChange={e => setSiEmail(e.target.value)} />
              <InputField icon={Lock} type={showPw ? 'text' : 'password'} placeholder="Password" value={siPw} onChange={e => setSiPw(e.target.value)} rightEl={eyeEl} />
              <button type="submit" disabled={loading}
                className="w-full py-2.5 bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : 'Sign In'}
              </button>
              <p className="text-center text-sm text-gray-500">
                Don't have an account?{' '}
                <button type="button" onClick={() => switchTab('signup')} className="text-blue-700 font-semibold hover:underline">Sign up free</button>
              </p>
            </form>
          )}

          {/* Sign Up Form */}
          {tab === 'signup' && step === 'form' && (
            <form onSubmit={handleSendOTP} className="space-y-3">
              <div>
                <p className="text-gray-800 font-semibold text-base mb-1">Create your account</p>
                <p className="text-gray-500 text-sm mb-4">We'll send a verification code to your email</p>
              </div>
              <InputField icon={User} type="text" placeholder="Full name" value={suName} onChange={e => setSuName(e.target.value)} />
              <InputField icon={Mail} type="email" placeholder="Email address" value={suEmail} onChange={e => setSuEmail(e.target.value)} />
              <InputField icon={Phone} type="tel" placeholder="Mobile number" value={suPhone}
                onChange={e => setSuPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                prefix="+91"
              />
              <InputField icon={Lock} type={showPw ? 'text' : 'password'} placeholder="Password (min 6 characters)" value={suPw} onChange={e => setSuPw(e.target.value)} rightEl={eyeEl} />
              <button type="submit" disabled={loading}
                className="w-full py-2.5 bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending OTP…</> : 'Send Verification Code'}
              </button>
              <p className="text-center text-sm text-gray-500">
                Already have an account?{' '}
                <button type="button" onClick={() => switchTab('signin')} className="text-blue-700 font-semibold hover:underline">Sign in</button>
              </p>
            </form>
          )}

          {/* OTP Step */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOTP} className="space-y-5">
              <div className="text-center">
                <div className="h-14 w-14 rounded-2xl bg-blue-100 flex items-center justify-center mx-auto mb-3">
                  <ShieldCheck className="h-7 w-7 text-blue-700" />
                </div>
                <p className="text-gray-800 font-semibold text-base">Verify your email</p>
                <p className="text-gray-500 text-sm mt-1">
                  We sent a 6-digit code to <span className="font-semibold text-gray-700">{suEmail}</span>
                </p>
              </div>

              <div className="flex gap-2 justify-center" onPaste={handleOtpPaste}>
                {otpValues.map((val, i) => (
                  <input
                    key={i}
                    ref={el => otpRefs.current[i] = el}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={val}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => handleOtpKeyDown(i, e)}
                    className={`w-11 text-center text-xl font-bold border-2 rounded-xl transition-all duration-200 focus:outline-none
                      ${val ? 'border-blue-500 bg-blue-50 text-blue-900' : 'border-gray-200 bg-gray-50'}
                      focus:border-blue-500 focus:bg-white`}
                    style={{ height: '52px' }}
                  />
                ))}
              </div>

              <button type="submit" disabled={loading || otpValues.join('').length < 6}
                className="w-full py-2.5 bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Verifying…</> : 'Verify & Create Account'}
              </button>

              <div className="text-center">
                <p className="text-sm text-gray-500">Didn't receive the code?{' '}
                  {resendTimer > 0 ? (
                    <span className="text-gray-400">Resend in {resendTimer}s</span>
                  ) : (
                    <button type="button" onClick={handleResendOTP} disabled={loading}
                      className="text-blue-700 font-semibold hover:underline inline-flex items-center gap-1">
                      <RefreshCw className="h-3 w-3" /> Resend OTP
                    </button>
                  )}
                </p>
              </div>

              <button type="button" onClick={() => { setStep('form'); setError(''); }}
                className="w-full text-sm text-gray-400 hover:text-gray-600 py-1 transition-colors">
                ← Change details
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;