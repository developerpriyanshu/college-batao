import React, { useState, useEffect, useCallback, memo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
    MapPin, Star, TrendingUp, IndianRupee, Award, Globe,
    ArrowLeft, BookOpen, Building2, GraduationCap,
    CheckCircle2, Loader2, Lock, UserPlus, LogIn,
    Phone, Mail, ExternalLink, Share2, MessageCircle,
    ChevronRight, BadgeCheck
} from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

// ── Constants ──────────────────────────────────────────────────
const GRADIENTS = {
    Engineering: 'from-blue-800 via-blue-700 to-blue-600',
    Medical: 'from-red-800 via-red-700 to-rose-600',
    Management: 'from-emerald-800 via-emerald-700 to-teal-600',
    Law: 'from-purple-800 via-purple-700 to-purple-600',
    'Arts & Science': 'from-amber-700 via-amber-600 to-yellow-600',
    Other: 'from-slate-700 via-slate-600 to-gray-600',
};

const FALLBACK_GRADIENTS = [
    'from-blue-800 via-blue-700 to-blue-600',
    'from-teal-800 via-teal-700 to-teal-600',
    'from-indigo-800 via-indigo-700 to-indigo-600',
    'from-violet-800 via-violet-700 to-violet-600',
    'from-cyan-800 via-cyan-700 to-cyan-600',
    'from-emerald-800 via-emerald-700 to-emerald-600',
];

const TYPE_BADGE = {
    Engineering: 'bg-blue-100 text-blue-800 border-blue-200',
    Medical: 'bg-red-100 text-red-800 border-red-200',
    Management: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Law: 'bg-purple-100 text-purple-800 border-purple-200',
    'Arts & Science': 'bg-amber-100 text-amber-800 border-amber-200',
    Other: 'bg-gray-100 text-gray-700 border-gray-200',
};

const ACCENT_CLASSES = {
    purple: 'bg-purple-50 border-purple-100 text-purple-700',
    amber: 'bg-amber-50 border-amber-100 text-amber-700',
    green: 'bg-green-50 border-green-100 text-green-700',
    blue: 'bg-blue-50 border-blue-100 text-blue-700',
    gray: 'bg-gray-50 border-gray-100 text-gray-600',
};

const getInitials = (name = '') =>
    name.split(' ').filter(w => w.length > 2).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

const WHATSAPP_BASE = 'https://api.whatsapp.com/send?phone=917718039345&text=';

// ── WhatsApp Float ─────────────────────────────────────────────
const WhatsAppFloat = memo(({ msg }) => (
    <a
        href={`${WHATSAPP_BASE}${msg}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-24 right-6 z-50 flex items-center gap-2.5 bg-green-500 hover:bg-green-600 active:scale-95 text-white pl-4 pr-5 py-3 rounded-full shadow-lg shadow-green-500/30 transition-all duration-200"
    >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white flex-shrink-0">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
        <span className="text-sm font-bold">WhatsApp Us</span>
    </a>
));

// ── Stat Pill — equal fixed width ──────────────────────────────
// FIX: added w-28 so all pills are the same width
const StatPill = memo(({ label, value }) => (
    <div className="w-28 bg-white/15 backdrop-blur-sm border border-white/20 rounded-2xl px-3 py-4 text-center flex-shrink-0">
        <p className="text-white font-bold text-xl leading-none truncate">{value}</p>
        <p className="text-white/60 text-xs mt-1.5">{label}</p>
    </div>
));

// ── Highlight Card — equal height grid cells ───────────────────
// FIX: `h-full flex flex-col` so every card stretches to row height
// FIX: only rendered when value exists — caller filters the list
const HighlightCard = memo(({ icon: Icon, label, value, accent }) => (
    <div className={`rounded-xl p-4 border h-full flex flex-col items-center justify-center text-center ${ACCENT_CLASSES[accent] || ACCENT_CLASSES.gray}`}>
        <Icon className="h-5 w-5 mb-2 opacity-60 flex-shrink-0" />
        <p className="text-[11px] font-semibold uppercase tracking-wide opacity-60 mb-1">{label}</p>
        <p className="text-sm font-bold leading-snug">{value}</p>
    </div>
));

// ── Info Row ───────────────────────────────────────────────────
const InfoRow = memo(({ icon: Icon, label, value, href }) => {
    if (!value) return null;
    return (
        <div className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                <Icon className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</p>
                {href ? (
                    <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 truncate mt-0.5"
                    >
                        <span className="truncate">{value}</span>
                        <ExternalLink className="h-3 w-3 flex-shrink-0" />
                    </a>
                ) : (
                    <p className="text-sm font-semibold text-gray-800 mt-0.5 truncate">{value}</p>
                )}
            </div>
        </div>
    );
});

// ── Course Chip ────────────────────────────────────────────────
const CourseChip = memo(({ name }) => (
    <div className="flex items-center gap-2.5 bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5">
        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
        <span className="text-sm font-medium text-blue-800">{name}</span>
    </div>
));

// ── Section Card wrapper ───────────────────────────────────────
const SectionCard = ({ children, className = '' }) => (
    <div className={`bg-white rounded-2xl border border-gray-100 p-6 shadow-sm ${className}`}>
        {children}
    </div>
);

// ── Section Title ──────────────────────────────────────────────
const SectionTitle = ({ icon: Icon, children }) => (
    <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Icon className="h-[18px] w-[18px] text-blue-600 flex-shrink-0" />
        {children}
    </h2>
);

// ── Main Component ─────────────────────────────────────────────
const CollegeDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    const [college, setCollege] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        setLoading(true);
        setError(null);
        api.get(`/api/colleges/${id}`)
            .then(({ data }) => {
                if (data.success) setCollege(data.result);
                else setError('College not found');
            })
            .catch(() => setError('Failed to load college details'))
            .finally(() => setLoading(false));
    }, [id]);

    const handleShare = useCallback(() => {
        if (navigator.share) navigator.share({ title: college?.name, url: window.location.href });
        else navigator.clipboard.writeText(window.location.href);
    }, [college?.name]);

    // ── Loading ──
    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center space-y-3">
                <Loader2 className="h-10 w-10 animate-spin text-blue-900 mx-auto" />
                <p className="text-gray-500 text-sm">Loading college details...</p>
            </div>
        </div>
    );

    // ── Error ──
    if (error || !college) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center space-y-4">
                <GraduationCap className="h-16 w-16 text-gray-200 mx-auto" />
                <p className="text-gray-700 font-semibold">{error || 'College not found'}</p>
                <button
                    onClick={() => navigate('/colleges')}
                    className="px-5 py-2.5 bg-blue-900 text-white text-sm font-bold rounded-xl hover:bg-blue-800 transition-colors"
                >
                    Back to Colleges
                </button>
            </div>
        </div>
    );

    const gradient = GRADIENTS[college.type] || FALLBACK_GRADIENTS[(college.name?.charCodeAt(0) || 0) % FALLBACK_GRADIENTS.length];
    const initials = getInitials(college.name);
    const typeBadge = TYPE_BADGE[college.type] || TYPE_BADGE.Other;
    const waMsg = encodeURIComponent(`Hi! I need information about ${college.name}. Please help me with admission details.`);

    const TABS = [
        { id: 'overview', label: 'Overview' },
        { id: 'courses', label: `Courses${college.courses_offered?.length ? ` (${college.courses_offered.length})` : ''}` },
        { id: 'placement', label: 'Placements' },
        { id: 'contact', label: 'Contact' },
    ];

    // ── Auth Gate ──
    if (!user) return (
        <>
            <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 max-w-sm w-full overflow-hidden">
                    <div className={`bg-gradient-to-br ${gradient} px-8 py-10 text-center`}>
                        <div className="h-14 w-14 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-4">
                            <Lock className="h-7 w-7 text-white" />
                        </div>
                        <h2 className="text-xl font-bold text-white mb-1">Sign In to View</h2>
                        <p className="text-white/70 text-sm">Full details available after sign in</p>
                    </div>
                    <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-xl bg-blue-900 flex items-center justify-center flex-shrink-0">
                                <span className="text-white text-xs font-black">{initials}</span>
                            </div>
                            <div className="min-w-0">
                                <p className="font-semibold text-gray-900 text-sm truncate">{college.name}</p>
                                <p className="text-xs text-gray-500">{[college.city, college.state].filter(Boolean).join(', ')}</p>
                            </div>
                        </div>
                    </div>
                    <div className="px-6 py-5 space-y-2.5">
                        <button
                            onClick={() => navigate('/login', { state: { from: location } })}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-blue-900 hover:bg-blue-800 text-white font-bold rounded-xl transition-colors text-sm"
                        >
                            <LogIn className="h-4 w-4" /> Sign In
                        </button>
                        <button
                            onClick={() => navigate('/register', { state: { from: location } })}
                            className="w-full flex items-center justify-center gap-2 py-3 border-2 border-blue-900 text-blue-900 font-bold rounded-xl hover:bg-blue-50 transition-colors text-sm"
                        >
                            <UserPlus className="h-4 w-4" /> Create Free Account
                        </button>
                        <button
                            onClick={() => navigate(-1)}
                            className="w-full text-sm text-gray-400 hover:text-gray-600 py-2 transition-colors"
                        >
                            ← Go Back
                        </button>
                    </div>
                </div>
            </div>
            <WhatsAppFloat msg={waMsg} />
        </>
    );

    const counsellingUrl = `/counselling?college=${encodeURIComponent(college.name)}`;

    // FIX: build highlight cards array and filter nulls — ensures grid has no holes
    const highlights = [
        college.ranking && { icon: Award, label: 'NIRF Rank', value: `#${college.ranking}`, accent: 'purple' },
        college.rating && { icon: Star, label: 'Rating', value: `${college.rating} / 5.0`, accent: 'amber' },
        college.placement_percentage && { icon: TrendingUp, label: 'Placement', value: `${college.placement_percentage}%`, accent: 'green' },
        college.fees_range && { icon: IndianRupee, label: 'Annual Fees', value: college.fees_range, accent: 'blue' },
        college.institution_type && { icon: Building2, label: 'Institution', value: college.institution_type, accent: 'gray' },
        college.level && { icon: GraduationCap, label: 'Level', value: college.level, accent: 'gray' },
    ].filter(Boolean);

    return (
        <div className="min-h-screen bg-gray-50 pb-24">

            {/* ── Topbar ── */}
            <div className="bg-white border-b border-gray-100 sticky top-16 z-20">
                <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-900 font-medium transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                    <button
                        onClick={handleShare}
                        className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-blue-700 font-medium transition-colors"
                    >
                        <Share2 className="h-3.5 w-3.5" /> Share
                    </button>
                </div>
            </div>

            {/* ── Hero ── */}
            <div className={`bg-gradient-to-br ${gradient} relative overflow-hidden`}>
                <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/5 pointer-events-none" />
                <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-white/5 pointer-events-none" />

                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
                    <div className="flex flex-col md:flex-row gap-6 items-start">

                        {/* Logo / Avatar */}
                        <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-white/20 border-2 border-white/30 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-lg">
                            {college.image_url ? (
                                <img src={college.image_url} alt={college.name} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-3xl md:text-4xl font-bold text-white">{initials}</span>
                            )}
                        </div>

                        {/* Main Info */}
                        <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap gap-2 mb-3">
                                {college.type && (
                                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${typeBadge}`}>
                                        {college.type}
                                    </span>
                                )}
                                {college.institution_type && (
                                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/20 text-white border border-white/20">
                                        {college.institution_type}
                                    </span>
                                )}
                                {college.level && (
                                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/10 text-white/90 border border-white/10">
                                        {college.level}
                                    </span>
                                )}
                                {college.ranking && (
                                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-yellow-400/90 text-yellow-900 flex items-center gap-1">
                                        <Award className="h-3 w-3" /> NIRF #{college.ranking}
                                    </span>
                                )}
                            </div>

                            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white leading-tight mb-2">
                                {college.name}
                            </h1>

                            <div className="flex items-center gap-1.5 text-white/70 text-sm mb-4">
                                <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                                <span>{[college.area, college.city, college.state].filter(Boolean).join(', ')}</span>
                            </div>

                            {college.rating && (
                                <div className="flex items-center gap-2 mb-5">
                                    <div className="flex items-center gap-1 bg-amber-400 text-amber-900 text-sm font-bold px-2.5 py-1 rounded-lg">
                                        <Star className="h-3.5 w-3.5 fill-amber-900" />
                                        {college.rating}
                                    </div>
                                    <span className="text-white/50 text-xs">out of 5.0</span>
                                </div>
                            )}

                            <div className="flex flex-wrap gap-2.5">
                                <button
                                    onClick={() => navigate(counsellingUrl)}
                                    className="bg-orange-500 hover:bg-orange-400 active:scale-95 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-orange-500/30"
                                >
                                    Apply Now
                                </button>
                                <button
                                    onClick={() => navigate('/counselling')}
                                    className="bg-white/15 hover:bg-white/25 border border-white/30 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all"
                                >
                                    Free Counselling
                                </button>
                                <a
                                    href={`${WHATSAPP_BASE}${waMsg}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-green-500 hover:bg-green-400 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-all flex items-center gap-1.5"
                                >
                                    <MessageCircle className="h-4 w-4" /> WhatsApp
                                </a>
                                {college.website && (
                                    <a
                                        href={college.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-white/10 hover:bg-white/20 border border-white/20 text-white/80 hover:text-white font-medium px-4 py-2.5 rounded-xl text-sm transition-all flex items-center gap-1.5"
                                    >
                                        <Globe className="h-4 w-4" /> Website
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* FIX: Stat Pills — equal width, column layout on md+ */}
                        {(college.ranking || college.placement_percentage || college.fees_range) && (
                            <div className="flex md:flex-col gap-2 flex-shrink-0 flex-wrap">
                                {college.ranking && <StatPill label="NIRF Rank" value={`#${college.ranking}`} />}
                                {college.placement_percentage && <StatPill label="Placed" value={`${college.placement_percentage}%`} />}
                                {college.fees_range && <StatPill label="Annual Fee" value={college.fees_range} />}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Tabs ── */}
            <div className="bg-white border-b border-gray-100 sticky top-[112px] z-10 shadow-sm">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex overflow-x-auto no-scrollbar">
                        {TABS.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-5 py-4 text-sm font-bold border-b-2 whitespace-nowrap transition-all duration-200 ${activeTab === tab.id
                                    ? 'border-blue-900 text-blue-900 bg-blue-50/50'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Content ── */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* ── Main ── */}
                    <div className="lg:col-span-2 space-y-5">

                        {/* OVERVIEW */}
                        {activeTab === 'overview' && (
                            <>
                                {college.description && (
                                    <SectionCard>
                                        <SectionTitle icon={BookOpen}>About {college.name}</SectionTitle>
                                        <p className="text-gray-600 text-sm leading-relaxed">{college.description}</p>
                                    </SectionCard>
                                )}

                                {/* FIX: Key Highlights — equal height cards using filtered array */}
                                {highlights.length > 0 && (
                                    <SectionCard>
                                        <SectionTitle icon={BadgeCheck}>Key Highlights</SectionTitle>
                                        {/* FIX: `items-stretch` ensures all cards in a row are equal height */}
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-stretch">
                                            {highlights.map(({ icon, label, value, accent }) => (
                                                <HighlightCard
                                                    key={label}
                                                    icon={icon}
                                                    label={label}
                                                    value={value}
                                                    accent={accent}
                                                />
                                            ))}
                                        </div>
                                    </SectionCard>
                                )}

                                {college.courses_offered?.length > 0 && (
                                    <SectionCard>
                                        <div className="flex items-center justify-between mb-4">
                                            <SectionTitle icon={BookOpen}>Popular Courses</SectionTitle>
                                            <button
                                                onClick={() => setActiveTab('courses')}
                                                className="text-xs text-blue-600 font-bold hover:text-blue-800 flex items-center gap-0.5 transition-colors -mt-4"
                                            >
                                                View all <ChevronRight className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {college.courses_offered.slice(0, 6).map((c, i) => (
                                                <span key={i} className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1.5 rounded-lg font-semibold">
                                                    {c}
                                                </span>
                                            ))}
                                            {college.courses_offered.length > 6 && (
                                                <button
                                                    onClick={() => setActiveTab('courses')}
                                                    className="text-xs text-gray-400 hover:text-blue-600 px-3 py-1.5 font-medium transition-colors"
                                                >
                                                    +{college.courses_offered.length - 6} more
                                                </button>
                                            )}
                                        </div>
                                    </SectionCard>
                                )}
                            </>
                        )}

                        {/* COURSES */}
                        {activeTab === 'courses' && (
                            <SectionCard>
                                <SectionTitle icon={BookOpen}>
                                    All Courses ({college.courses_offered?.length || 0})
                                </SectionTitle>
                                {college.courses_offered?.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                        {college.courses_offered.map((course, i) => (
                                            <CourseChip key={i} name={course} />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-10">
                                        <BookOpen className="h-10 w-10 text-gray-200 mx-auto mb-3" />
                                        <p className="text-gray-400 text-sm">Course information not updated yet.</p>
                                        <button
                                            onClick={() => navigate(counsellingUrl)}
                                            className="mt-3 text-sm text-blue-600 font-bold hover:underline"
                                        >
                                            Contact us for course details →
                                        </button>
                                    </div>
                                )}
                            </SectionCard>
                        )}

                        {/* PLACEMENT */}
                        {activeTab === 'placement' && (
                            <SectionCard>
                                <SectionTitle icon={TrendingUp}>Placement Statistics</SectionTitle>
                                {college.placement_percentage ? (
                                    <>
                                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 rounded-2xl p-6 mb-5 flex items-center justify-between gap-4">
                                            <div>
                                                <p className="text-sm text-green-700 font-semibold mb-1">Placement Success Rate</p>
                                                <p className="text-5xl font-black text-green-800 leading-none">{college.placement_percentage}%</p>
                                                <p className="text-xs text-green-600 mt-2">of students successfully placed</p>
                                            </div>
                                            <div className="h-20 w-20 rounded-full bg-green-100 border-4 border-green-200 flex items-center justify-center flex-shrink-0">
                                                <TrendingUp className="h-8 w-8 text-green-500" />
                                            </div>
                                        </div>
                                        <div className="mb-6">
                                            <div className="flex justify-between text-xs text-gray-500 mb-2">
                                                <span>Placement Rate</span>
                                                <span className="font-bold text-green-700">{college.placement_percentage}%</span>
                                            </div>
                                            <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                                                <div
                                                    className="bg-gradient-to-r from-green-400 to-emerald-500 h-3 rounded-full transition-all duration-700"
                                                    style={{ width: `${Math.min(college.placement_percentage, 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center py-10">
                                        <TrendingUp className="h-10 w-10 text-gray-200 mx-auto mb-3" />
                                        <p className="text-gray-400 text-sm">Placement data not available for this college.</p>
                                    </div>
                                )}
                                <button
                                    onClick={() => navigate(counsellingUrl)}
                                    className="w-full py-3 bg-blue-900 hover:bg-blue-800 text-white font-bold rounded-xl transition-colors text-sm"
                                >
                                    Get Detailed Placement Report
                                </button>
                            </SectionCard>
                        )}

                        {/* CONTACT */}
                        {activeTab === 'contact' && (
                            <div className="space-y-5">
                                <SectionCard>
                                    <SectionTitle icon={Building2}>College Information</SectionTitle>
                                    <InfoRow icon={MapPin} label="Campus Address" value={[college.area, college.city, college.state].filter(Boolean).join(', ')} />
                                    <InfoRow icon={Globe} label="Official Website" value={college.website} href={college.website} />
                                    <InfoRow icon={Building2} label="Institution Type" value={college.institution_type} />
                                    <InfoRow icon={GraduationCap} label="Degree Level" value={college.level} />
                                    {college.aicte_id && <InfoRow icon={BadgeCheck} label="AICTE ID" value={college.aicte_id} />}
                                </SectionCard>

                                <SectionCard>
                                    <SectionTitle icon={Phone}>Contact CollegeBatao</SectionTitle>
                                    <div className="space-y-3">
                                        <a
                                            href="tel:+917718039345"
                                            className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors group"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0">
                                                <Phone className="h-4 w-4 text-white" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-blue-600 font-medium">Call Us · Mon–Sat 9AM–7PM</p>
                                                <p className="text-sm font-bold text-blue-900 group-hover:text-blue-700">+91 7718039345</p>
                                            </div>
                                        </a>
                                        <a
                                            href={`${WHATSAPP_BASE}${waMsg}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-3 p-4 bg-green-50 rounded-xl hover:bg-green-100 transition-colors group"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0">
                                                <MessageCircle className="h-4 w-4 text-white" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-green-600 font-medium">WhatsApp · Quick Response</p>
                                                <p className="text-sm font-bold text-green-800">Chat with us on WhatsApp</p>
                                            </div>
                                        </a>
                                        <a
                                            href="mailto:collegebatao137@gmail.com"
                                            className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-gray-600 flex items-center justify-center flex-shrink-0">
                                                <Mail className="h-4 w-4 text-white" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500 font-medium">Email · Reply in 24 hrs</p>
                                                <p className="text-sm font-bold text-gray-800">collegebatao137@gmail.com</p>
                                            </div>
                                        </a>
                                    </div>
                                </SectionCard>
                            </div>
                        )}
                    </div>

                    {/* ── Sidebar ── */}
                    <div className="space-y-5">

                        {/* Quick Facts */}
                        <SectionCard>
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Quick Facts</h3>
                            <InfoRow icon={Building2} label="Type" value={college.institution_type} />
                            <InfoRow icon={GraduationCap} label="Degree" value={college.level} />
                            <InfoRow icon={IndianRupee} label="Annual Fee" value={college.fees_range || 'Contact for info'} />
                            <InfoRow icon={Award} label="NIRF Rank" value={college.ranking ? `#${college.ranking}` : 'N/A'} />
                            {college.rating && <InfoRow icon={Star} label="Rating" value={`${college.rating} / 5.0`} />}
                            {college.placement_percentage && <InfoRow icon={TrendingUp} label="Placement" value={`${college.placement_percentage}%`} />}
                            <InfoRow icon={MapPin} label="Location" value={[college.city, college.state].filter(Boolean).join(', ')} />
                            {college.website && <InfoRow icon={Globe} label="Website" value="Visit Official Site" href={college.website} />}
                        </SectionCard>

                        {/* CTA Card */}
                        <div className={`bg-gradient-to-br ${gradient} rounded-2xl p-5 text-white shadow-lg`}>
                            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                                <GraduationCap className="h-5 w-5 text-white" />
                            </div>
                            <h3 className="font-bold text-lg mb-1">Get Admission Help</h3>
                            <p className="text-white/70 text-sm mb-4 leading-relaxed">
                                Free guidance for admission to {college.name.split(' ').slice(0, 3).join(' ')}...
                            </p>
                            <button
                                onClick={() => navigate(counsellingUrl)}
                                className="w-full py-2.5 bg-white text-blue-900 font-bold rounded-xl hover:bg-gray-50 transition-colors text-sm mb-2.5"
                            >
                                Book Free Counselling
                            </button>
                            <a
                                href={`${WHATSAPP_BASE}${waMsg}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full py-2.5 bg-green-500 hover:bg-green-400 text-white font-bold rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
                            >
                                <MessageCircle className="h-4 w-4" /> WhatsApp Now
                            </a>
                        </div>

                        {/* Help Card */}
                        <SectionCard>
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Need Help?</h3>
                            <a
                                href="tel:+917718039345"
                                className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors mb-2"
                            >
                                <Phone className="h-4 w-4 text-blue-700 flex-shrink-0" />
                                <div>
                                    <p className="text-[10px] text-blue-500 font-medium uppercase">Call</p>
                                    <p className="text-sm font-bold text-blue-900">+91 7718039345</p>
                                </div>
                            </a>
                            <a
                                href="mailto:collegebatao137@gmail.com"
                                className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                            >
                                <Mail className="h-4 w-4 text-gray-500 flex-shrink-0" />
                                <div>
                                    <p className="text-[10px] text-gray-400 font-medium uppercase">Email</p>
                                    <p className="text-xs font-bold text-gray-700">collegebatao137@gmail.com</p>
                                </div>
                            </a>
                        </SectionCard>
                    </div>
                </div>
            </div>

            <WhatsAppFloat msg={waMsg} />
        </div>
    );
};

export default CollegeDetail;