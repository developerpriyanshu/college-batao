import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import {
  CheckCircle2, Phone, Mail, Clock, Loader2,
  GraduationCap, Star, Users, Award, ArrowRight, Shield, LogIn
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

const BENEFITS = [
  { icon: '🎯', text: 'Personalized college recommendations based on your profile' },
  { icon: '📊', text: 'Expert guidance from experienced counsellors' },
  { icon: '🗺️', text: 'Complete career path assessment and planning' },
  { icon: '📝', text: 'End-to-end admission process support' },
  { icon: '💰', text: 'Scholarship and financial aid information' },
  { icon: '✅', text: '100% Free — no hidden charges ever' },
];

const STATS = [
  { icon: Users, value: '50,000+', label: 'Students Guided' },
  { icon: GraduationCap, value: '1,200+', label: 'Colleges Covered' },
  { icon: Star, value: '4.9/5', label: 'Student Rating' },
  { icon: Award, value: '8+ Yrs', label: 'Experience' },
];

const COURSES = ['Engineering', 'Medical', 'Management', 'Arts', 'Science', 'Law', 'Commerce', 'Design', 'Other'];

const Counselling = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', courseInterest: '', message: ''
  });

  // Pre-fill college name from query param
  useEffect(() => {
    const college = searchParams.get('college');
    if (college) {
      setFormData(prev => ({
        ...prev,
        message: `I'm interested in getting more information about ${college}.`
      }));
    }
  }, [searchParams]);

  // Pre-fill user data if logged in
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ── Login required to submit ──
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/api/counselling', formData);
      if (data.success) {
        setSubmitted(true);
        setFormData({ name: '', email: '', phone: '', courseInterest: '', message: '' });
      }
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Hero ── */}
      <section className="bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #60a5fa 0%, transparent 50%), radial-gradient(circle at 20% 80%, #a78bfa 0%, transparent 50%)' }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-5">
              <Shield className="h-4 w-4 text-blue-300" />
              <span className="text-blue-100 text-sm font-medium">100% Free · No Hidden Charges</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight">
              Get Free Expert<br />
              <span className="text-blue-300">Career Counselling</span>
            </h1>
            <p className="text-blue-100 text-lg max-w-2xl mx-auto leading-relaxed">
              Book a free session with our expert counsellors and get personalized guidance for your college journey.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {STATS.map(({ icon: Icon, value, label }) => (
              <div key={label} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 text-center">
                <Icon className="h-5 w-5 text-blue-300 mx-auto mb-2" />
                <p className="text-2xl font-black text-white">{value}</p>
                <p className="text-blue-200 text-xs mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Main Content ── */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">

            {/* Left – Benefits + Contact */}
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Star className="h-4 w-4 text-blue-700" />
                  </div>
                  Why Choose Us?
                </h2>
                <div className="space-y-4">
                  {BENEFITS.map((b, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="text-xl flex-shrink-0 mt-0.5">{b.icon}</span>
                      <p className="text-sm text-gray-700 leading-relaxed">{b.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { Icon: Phone, title: 'Call Us', text: '+91 7718039345', sub: 'Mon–Sat: 9 AM – 7 PM', color: 'blue' },
                  { Icon: Mail, title: 'Email Us', text: 'collegebatao137@gmail.com', sub: 'Responds within 24 hours', color: 'indigo' },
                  { Icon: Clock, title: 'Working Hours', text: 'Monday – Saturday', sub: '9:00 AM – 7:00 PM (IST)', color: 'violet' },
                ].map(({ Icon, title, text, sub, color }) => (
                  <div key={title} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
                    <div className={`h-11 w-11 rounded-xl bg-${color}-100 flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`h-5 w-5 text-${color}-700`} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-0.5">{title}</p>
                      <p className="text-sm font-bold text-gray-900">{text}</p>
                      <p className="text-xs text-gray-500">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right – Form */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

                <div className="bg-gradient-to-r from-blue-900 to-blue-700 px-8 py-6">
                  <h2 className="text-xl font-bold text-white mb-1">Book Your Free Session</h2>
                  <p className="text-blue-200 text-sm">Fill in your details and our counsellor will contact you within 24 hours.</p>
                </div>

                <div className="p-8">
                  {submitted ? (
                    <div className="text-center py-12">
                      <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
                        <CheckCircle2 className="h-10 w-10 text-green-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">Request Submitted!</h3>
                      <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                        Our counsellor will contact you within 24 hours. Check your email for confirmation.
                      </p>
                      <button
                        onClick={() => setSubmitted(false)}
                        className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-900 text-white text-sm font-semibold rounded-xl hover:bg-blue-800 transition-colors"
                      >
                        Submit Another Request <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">

                      {/* Login nudge — shown only when not logged in */}
                      {!user && (
                        <div className="flex items-center justify-between bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                          <p className="text-sm text-blue-700 font-medium">Sign in to submit your request</p>
                          <button
                            type="button"
                            onClick={() => navigate('/login', { state: { from: location } })}
                            className="flex items-center gap-1.5 text-xs font-bold text-white bg-blue-900 hover:bg-blue-800 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            <LogIn className="h-3.5 w-3.5" /> Sign In
                          </button>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name <span className="text-red-500">*</span></label>
                          <Input
                            type="text" placeholder="Your full name"
                            value={formData.name} onChange={e => handleChange('name', e.target.value)}
                            required className="h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address <span className="text-red-500">*</span></label>
                          <Input
                            type="email" placeholder="you@email.com"
                            value={formData.email} onChange={e => handleChange('email', e.target.value)}
                            required className="h-11 border-gray-200 focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number <span className="text-red-500">*</span></label>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 font-medium border-r border-gray-200 pr-2.5">+91</span>
                            <Input
                              type="tel" placeholder="10-digit number"
                              value={formData.phone}
                              onChange={e => handleChange('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                              required className="h-11 pl-14 border-gray-200 focus:border-blue-500"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Course Interest <span className="text-red-500">*</span></label>
                          <Select value={formData.courseInterest} onValueChange={v => handleChange('courseInterest', v)} required>
                            <SelectTrigger className="h-11 border-gray-200">
                              <SelectValue placeholder="Select stream" />
                            </SelectTrigger>
                            <SelectContent>
                              {COURSES.map(c => (
                                <SelectItem key={c} value={c.toLowerCase()}>{c}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Message <span className="text-gray-400 font-normal">(Optional)</span></label>
                        <Textarea
                          placeholder="Tell us about your goals, preferred colleges, or any specific questions..."
                          value={formData.message} onChange={e => handleChange('message', e.target.value)}
                          rows={4} className="border-gray-200 focus:border-blue-500 resize-none"
                        />
                      </div>

                      <div className="flex items-center gap-3 pt-1">
                        <div className="flex-1 flex items-center gap-2 text-xs text-gray-400">
                          <Shield className="h-4 w-4 text-green-500 flex-shrink-0" />
                          Your information is secure and will never be shared.
                        </div>
                      </div>

                      <button
                        type="submit" disabled={loading}
                        className="w-full h-12 bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 text-base shadow-sm hover:shadow-md"
                      >
                        {loading
                          ? <><Loader2 className="h-5 w-5 animate-spin" /> Submitting…</>
                          : <><ArrowRight className="h-5 w-5" /> Book Free Counselling Session</>
                        }
                      </button>

                      <p className="text-center text-xs text-gray-400">
                        By submitting, you agree to be contacted by our counselling team.
                      </p>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Counselling;