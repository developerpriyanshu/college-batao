import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import {
  MapPin, Phone, Mail, Clock, Loader2,
  CheckCircle, X, Send, MessageSquare, LogIn
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

const CONTACT_INFO = [
  {
    icon: MapPin, title: 'Visit Us', color: 'blue',
    text: 'Vasudev Sky High, Mira Road East, Thane, Maharashtra – 401107',
    link: 'https://maps.google.com/?q=Vasudev+Sky+High+Mira+Road',
    sub: 'Click to open in Maps',
  },
  {
    icon: Phone, title: 'Call Us', color: 'green',
    text: '+91 7718039345', link: 'tel:+917718039345',
    sub: 'Mon–Sat: 9 AM – 7 PM',
  },
  {
    icon: MessageSquare, title: 'WhatsApp Us', color: 'whatsapp',
    text: '+91 7718039345', link: 'https://wa.me/917718039345',
    sub: 'Instant support on chat',
  },
  {
    icon: Mail, title: 'Email Us', color: 'indigo',
    text: 'collegebatao137@gmail.com', link: 'mailto:collegebatao137@gmail.com',
    sub: 'Reply within 24 hours',
  },
];

const COLOR = {
  blue: { bg: 'bg-blue-100', text: 'text-blue-700' },
  green: { bg: 'bg-green-100', text: 'text-green-700' },
  whatsapp: { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  indigo: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
};

const Contact = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: user?.name || '', email: user?.email || '',
    phone: user?.phone || '', subject: '', message: '',
  });

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login', { state: { from: location } }); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/api/contact', formData);
      if (data.success) { setShowSuccess(true); setFormData({ ...formData, subject: '', message: '' }); }
      else { setError(data.message || 'Error occurred'); }
    } catch { setError('Failed to send message.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-950 to-blue-800 pt-20 pb-16 text-center text-white">
        <h1 className="text-4xl md:text-5xl font-black mb-4">Get In <span className="text-blue-300">Touch</span></h1>
        <p className="text-blue-100 max-w-xl mx-auto">Have questions? We'd love to hear from you.</p>
      </section>

      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Main Grid: Added items-stretch for equal height */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:items-stretch">

            {/* Left Column — Info & Map */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              <div className="grid grid-cols-1 gap-4">
                {CONTACT_INFO.map(({ icon: Icon, title, text, link, sub, color }) => (
                  <div key={title} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start gap-4">
                    <div className={`h-11 w-11 rounded-xl ${COLOR[color].bg} flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`h-5 w-5 ${COLOR[color].text}`} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase mb-0.5">{title}</p>
                      <a href={link} className="text-sm font-semibold text-gray-900 hover:text-blue-700 transition-colors">{text}</a>
                      <p className="text-xs text-gray-500 mt-0.5">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Map Box - Added flex-grow to fill remaining space */}
              <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm relative flex-grow min-h-[300px]">
                <iframe
                  title="Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3765.94123512345!2d72.86!3d19.28!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTnCsDE2JzQ4LjAiTiA3MsKwNTEnMzYuMCJF!5e0!3m2!1sen!2sin!4v1620000000000"
                  className="absolute inset-0 w-full h-full border-0"
                  allowFullScreen loading="lazy"
                />
              </div>
            </div>

            {/* Right Column — Form */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden h-full flex flex-col">
                <div className="bg-blue-900 px-8 py-6">
                  <h2 className="text-xl font-bold text-white">Send Us a Message</h2>
                  <p className="text-blue-200 text-sm">We'll get back to you shortly.</p>
                </div>

                <div className="p-8 flex-grow">
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <Input placeholder="Full Name" value={formData.name} onChange={e => handleChange('name', e.target.value)} required />
                      <Input type="email" placeholder="Email" value={formData.email} onChange={e => handleChange('email', e.target.value)} required />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <Input placeholder="Phone" value={formData.phone} onChange={e => handleChange('phone', e.target.value)} />
                      <Input placeholder="Subject" value={formData.subject} onChange={e => handleChange('subject', e.target.value)} required />
                    </div>
                    <Textarea placeholder="Your Message" rows={6} value={formData.message} onChange={e => handleChange('message', e.target.value)} required />

                    <button type="submit" disabled={loading} className="w-full h-12 bg-blue-900 text-white font-bold rounded-xl hover:bg-blue-800 flex items-center justify-center gap-2">
                      {loading ? <Loader2 className="animate-spin" /> : <Send size={18} />} Send Message
                    </button>

                    <div className="relative my-4 flex items-center"><div className="flex-grow border-t border-gray-100"></div><span className="px-3 text-gray-400 text-xs uppercase">OR</span><div className="flex-grow border-t border-gray-100"></div></div>

                    <a href="https://wa.me/917718039345" target="_blank" rel="noreferrer" className="w-full h-12 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 flex items-center justify-center gap-2">
                      <MessageSquare size={18} /> Chat on WhatsApp
                    </a>
                  </form>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;