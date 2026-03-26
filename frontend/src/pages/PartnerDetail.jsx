import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
    MapPin, ArrowLeft, GraduationCap, Globe,
    Phone, Mail, Loader2, CheckCircle2, BookOpen,
    Building2, ExternalLink, LogIn, ShieldCheck
} from 'lucide-react';
import { Button } from '../components/ui/button';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

const CATEGORY_GRADIENTS = {
    'Management': 'from-blue-600 to-blue-800',
    'Engineering': 'from-orange-500 to-orange-700',
    'Science': 'from-teal-600 to-teal-800',
    'Medical': 'from-red-500 to-red-700',
    'Law': 'from-purple-600 to-purple-800',
    'Arts': 'from-amber-500 to-amber-700',
};

const getInitials = (name = '') =>
    name.split(' ').filter(w => w.length > 2).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

const PartnerDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    const [partner, setPartner] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // 1. Production Essential: Always start at top of page
        window.scrollTo(0, 0);

        api.get(`/api/partners/${id}`)
            .then(({ data }) => {
                if (data.success) {
                    setPartner(data.result);
                    // 2. SEO Friendly Title
                    document.title = `${data.result.name} | CollegeBatao`;
                }
                else setError('Partner not found');
            })
            .catch(() => setError('Failed to load partner details'))
            .finally(() => setLoading(false));

        // Cleanup title when leaving page
        return () => { document.title = "CollegeBatao"; };
    }, [id]);

    const handleAction = () => {
        if (!user) {
            navigate('/login', { state: { from: location } });
            return;
        }
        // 3. UX Improvement: Pass partner name to fill form automatically
        navigate('/counselling', {
            state: { preferredCollege: partner.name, partnerId: id }
        });
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-white">
            <div className="text-center">
                <Loader2 className="h-12 w-12 animate-spin text-blue-900 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">Fetching details...</p>
            </div>
        </div>
    );

    if (error || !partner) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="text-center max-w-sm">
                <div className="bg-red-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <GraduationCap className="h-10 w-10 text-red-500" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{error || 'Partner not found'}</h2>
                <p className="text-gray-500 mb-6">The institution you are looking for might have been moved or removed.</p>
                <Button onClick={() => navigate('/partners')} className="w-full bg-blue-900 hover:bg-blue-800">
                    Back to Partners
                </Button>
            </div>
        </div>
    );

    const gradient = CATEGORY_GRADIENTS[partner.category] || 'from-blue-600 to-blue-800';
    const initials = getInitials(partner.name);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navigation Header */}
            <div className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b px-4 py-3">
                <div className="max-w-6xl mx-auto flex justify-between items-center">
                    <button
                        onClick={() => navigate('/partners')}
                        className="flex items-center gap-2 text-gray-600 hover:text-blue-900 text-sm font-bold transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back
                    </button>
                    <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-100">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verified Partner Institution
                    </div>
                </div>
            </div>

            {/* Hero Section */}
            <div className={`bg-gradient-to-br ${gradient} py-16 relative overflow-hidden`}>
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_50%_120%,#fff,transparent)]" />
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                    <div className="flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left">
                        {/* Avatar/Logo */}
                        <div className="w-24 h-24 rounded-3xl bg-white/10 backdrop-blur-xl flex items-center justify-center flex-shrink-0 border-2 border-white/30 shadow-2xl">
                            <span className="text-4xl font-black text-white">{initials}</span>
                        </div>

                        {/* Info Header */}
                        <div className="flex-1">
                            <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-3">
                                {partner.category && (
                                    <span className="text-[10px] uppercase tracking-widest font-black px-3 py-1 rounded-md bg-white/20 text-white backdrop-blur-sm">
                                        {partner.category}
                                    </span>
                                )}
                            </div>

                            <h1 className="text-3xl md:text-5xl font-black text-white mb-3 leading-tight">{partner.name}</h1>

                            <div className="flex items-center justify-center md:justify-start gap-1.5 text-white/90 font-medium mb-6">
                                <MapPin className="h-4 w-4 text-blue-200" />
                                <span>{partner.location}</span>
                            </div>

                            <div className="flex flex-wrap justify-center md:justify-start gap-3">
                                <Button
                                    onClick={handleAction}
                                    className="bg-white text-blue-900 hover:bg-gray-100 font-bold px-8 h-12 rounded-xl shadow-lg border-0"
                                >
                                    {!user && <LogIn className="mr-2 h-4 w-4" />}
                                    Enquire Now
                                </Button>
                                <Button
                                    onClick={handleAction}
                                    variant="outline"
                                    className="border-white/40 text-white hover:bg-white/10 font-bold px-8 h-12 rounded-xl backdrop-blur-sm"
                                >
                                    Get Free Counselling
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Layout */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Side: Institution Details */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Programs Card */}
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-4 opacity-5">
                                <BookOpen className="h-24 w-24 text-blue-900" />
                            </div>
                            <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-3">
                                <span className="h-8 w-1.5 bg-blue-900 rounded-full" />
                                Programs Offered
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {partner.programs.map((program, i) => (
                                    <div key={i} className="flex items-center gap-3 bg-gray-50 rounded-2xl px-5 py-4 border border-gray-100 hover:border-blue-200 transition-colors group">
                                        <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:text-blue-600">
                                            <CheckCircle2 className="h-4 w-4 text-blue-600" />
                                        </div>
                                        <span className="text-sm font-bold text-gray-700">{program}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Why Choose Card */}
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                            <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-3">
                                <span className="h-8 w-1.5 bg-blue-900 rounded-full" />
                                Why Choose This Institution?
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                                {[
                                    'AICTE / UGC Approved Programs',
                                    'Highly Experienced Faculty',
                                    'Strong Industry Connections',
                                    'dedicated Placement Support',
                                    'State-of-the-Art Infrastructure',
                                    'Student Development Workshops',
                                ].map((point, i) => (
                                    <div key={i} className="flex items-center gap-3 text-sm font-medium text-gray-600">
                                        <div className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                                        {point}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Sidebar */}
                    <div className="space-y-6">
                        {/* Quick Stats Sidebar */}
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
                            <h3 className="font-black text-gray-400 text-xs uppercase tracking-widest mb-6">Quick Overview</h3>
                            <div className="space-y-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-900">
                                        <Building2 className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter leading-none mb-1">Stream</p>
                                        <p className="text-sm font-bold text-gray-900">{partner.category || 'General'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600">
                                        <MapPin className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter leading-none mb-1">Campus</p>
                                        <p className="text-sm font-bold text-gray-900">{partner.location}</p>
                                    </div>
                                </div>
                                {partner.website && (
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                                            <Globe className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter leading-none mb-1">Online</p>
                                            <a href={partner.website} target="_blank" rel="noopener noreferrer"
                                                className="text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1">
                                                Official Link <ExternalLink className="h-3 w-3" />
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Counselling CTA Box */}
                        <div className="bg-blue-950 rounded-3xl p-8 text-white relative overflow-hidden group">
                            <div className="absolute top-0 right-0 h-32 w-32 bg-white/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110" />
                            <GraduationCap className="h-10 w-10 text-blue-400 mb-4" />
                            <h3 className="font-black text-xl mb-3 leading-tight">Expert Admission Guidance</h3>
                            <p className="text-blue-200/80 text-sm mb-6 leading-relaxed">
                                Our counsellors provide detailed information about fee structures, eligibility, and scholarship programs.
                            </p>
                            <Button
                                onClick={handleAction}
                                className="w-full bg-blue-500 hover:bg-blue-400 text-white font-black h-12 rounded-xl shadow-lg border-0"
                            >
                                Book Free Session
                            </Button>
                        </div>

                        {/* Contact Support */}
                        <div className="bg-gray-900 rounded-3xl p-6 text-white/90">
                            <h3 className="font-black text-xs uppercase tracking-widest mb-4 text-gray-400">Direct Support</h3>
                            <div className="space-y-4">
                                <a href="tel:+917718039345" className="flex items-center gap-3 text-sm font-bold hover:text-blue-400 transition-colors">
                                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                                        <Phone className="h-3.5 w-3.5" />
                                    </div>
                                    +91 7718039345
                                </a>
                                <a href="mailto:collegebatao137@gmail.com" className="flex items-center gap-3 text-sm font-bold hover:text-blue-400 transition-colors">
                                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                                        <Mail className="h-3.5 w-3.5" />
                                    </div>
                                    collegebatao137@gmail.com
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PartnerDetail;