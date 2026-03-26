import React, { useState, useEffect, useCallback, useRef, useMemo, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Award, TrendingUp, MapPin, X, Phone, Search } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import CollegeCard from '../components/CollegeCard';
import TestimonialCard from '../components/TestimonialCard';
import api from '../lib/api';
import { getCached, setCached } from '../lib/apiCache';
import { useFetch, useDebounce, useIntersection, useOutsideClick, useLocalStorage } from '../hooks/useApi';
import { clearRecentSearches } from '../components/Navbar';

// ── Constants ──────────────────────────────────────────────────
const WHATSAPP_NUMBER = '917718039345';
const WHATSAPP_MSG = encodeURIComponent('Hi! I need help finding the right college. Please guide me.');

const WA_ICON = (
  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white flex-shrink-0">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const STATS = [
  { icon: BookOpen, label: 'Colleges', value: '13,000+' },
  { icon: Award, label: 'Courses', value: '500+' },
  { icon: TrendingUp, label: 'Success Stories', value: '50,000+' },
];

const STUDY_GOALS = [
  { icon: '⚙️', label: 'Engineering', courses: ['BE/B.Tech', 'ME/M.Tech', 'Diploma', 'B.Arch'], color: 'hover:border-blue-400 hover:bg-blue-50', stream: 'Engineering' },
  { icon: '📊', label: 'Management', courses: ['MBA/PGDM', 'BBA/BMS', 'Executive MBA'], color: 'hover:border-green-400 hover:bg-green-50', stream: 'Management' },
  { icon: '🛒', label: 'Commerce', courses: ['B.Com', 'M.Com', 'CA Foundation'], color: 'hover:border-amber-400 hover:bg-amber-50', stream: 'Arts & Science' },
  { icon: '🎨', label: 'Arts', courses: ['BA', 'MA', 'B.Ed', 'BSW'], color: 'hover:border-purple-400 hover:bg-purple-50', stream: 'Arts & Science' },
  { icon: '⚕️', label: 'Medical', courses: ['MBBS', 'BDS', 'BAMS', 'B.Pharm'], color: 'hover:border-red-400 hover:bg-red-50', stream: 'Medical' },
  { icon: '⚖️', label: 'Law', courses: ['LLB', 'BA LLB', 'LLM'], color: 'hover:border-indigo-400 hover:bg-indigo-50', stream: 'Law' },
];

const CARD_GRADIENTS = [
  'from-blue-600 to-blue-800', 'from-indigo-600 to-indigo-800',
  'from-teal-600 to-teal-800', 'from-violet-600 to-violet-800',
  'from-cyan-600 to-cyan-800', 'from-emerald-600 to-emerald-800',
];

const HOW_IT_WORKS = [
  { id: 1, title: 'Search Colleges', description: 'Use our smart search to find colleges based on location, course, fees, and ranking.' },
  { id: 2, title: 'Compare Options', description: 'Compare colleges side-by-side on key parameters like placements, fees, and rankings.' },
  { id: 3, title: 'Get Counselling', description: 'Book a free session with our expert counsellors to get personalized guidance.' },
  { id: 4, title: 'Secure Admission', description: 'Apply with confidence and get full support through the admission process.' },
];

// ── WhatsApp Float Button ──────────────────────────────────────
const WhatsAppFloat = () => (
  <a
    href={`https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${WHATSAPP_MSG}`}
    target="_blank"
    rel="noopener noreferrer"
    className="fixed bottom-24 right-6 z-50 flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
  >
    {WA_ICON}
    <span className="text-sm font-semibold">WhatsApp Us</span>
  </a>
);

// ── Partner Card ───────────────────────────────────────────────
const PartnerCard = memo(({ partner, idx }) => {
  const navigate = useNavigate();
  const gradient = CARD_GRADIENTS[idx % CARD_GRADIENTS.length];
  const programs = useMemo(() => partner.programs || [], [partner.programs]);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 hover:border-blue-300 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group">
      <div className={`bg-gradient-to-br ${gradient} h-20 flex items-center px-5 gap-4`}>
        <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0 border border-white/30">
          <span className="text-white font-black text-xl">{partner.name?.[0]}</span>
        </div>
        <span className="text-xs font-bold bg-white/20 text-white px-3 py-1 rounded-full">Partner Institution</span>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="text-base font-bold text-gray-900 mb-1 leading-snug group-hover:text-blue-900 transition-colors line-clamp-2">
          {partner.name}
        </h3>
        <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-4">
          <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
          <span>{[partner.city, partner.state].filter(Boolean).join(', ')}</span>
        </div>
        <div className="space-y-1.5 mb-5 flex-1">
          {programs.slice(0, 3).map((p, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
              <span className="text-xs text-gray-600">{p}</span>
            </div>
          ))}
          {programs.length > 3 && (
            <p className="text-xs text-blue-500 font-semibold pl-3.5">+{programs.length - 3} more programs</p>
          )}
        </div>
        <div className="flex gap-2 mt-auto pt-4 border-t border-gray-100">
          <Button
            onClick={() => navigate(`/partners/${partner._id}`)}
            className="flex-1 bg-blue-900 hover:bg-blue-800 text-white text-xs h-9"
          >
            View Details
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate('/counselling')}
            className="flex-1 border-blue-900 text-blue-900 hover:bg-blue-900 hover:text-white text-xs h-9"
          >
            Enquire Now
          </Button>
        </div>
      </div>
    </div>
  );
});

// ── Compare Tool ───────────────────────────────────────────────
const CompareColleges = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showDrop, setShowDrop] = useState(false);
  const dropRef = useRef(null);
  const debouncedQuery = useDebounce(query, 350);

  useOutsideClick(dropRef, () => setShowDrop(false));

  useEffect(() => {
    if (!debouncedQuery.trim()) { setResults([]); setShowDrop(false); return; }

    const cacheKey = `compare:${debouncedQuery}`;
    const cached = getCached(cacheKey);
    if (cached) {
      setResults(cached.filter(r => !selected.find(s => s._id === r._id)));
      setShowDrop(true);
      return;
    }

    setSearching(true);
    api.get('/api/colleges', { params: { search: debouncedQuery, limit: 8 } })
      .then(({ data }) => {
        if (data.success) {
          setCached(cacheKey, data.results);
          setResults(data.results.filter(r => !selected.find(s => s._id === r._id)));
          setShowDrop(true);
        }
      })
      .catch(() => setResults([]))
      .finally(() => setSearching(false));
  }, [debouncedQuery, selected]);

  const addCollege = useCallback((college) => {
    if (selected.length >= 3) return;
    setSelected(prev => [...prev, college]);
    setQuery('');
    setShowDrop(false);
  }, [selected.length]);

  const removeCollege = useCallback((id) => {
    setSelected(prev => prev.filter(c => c._id !== id));
  }, []);

  const getInitials = useCallback((name = '') =>
    name.split(' ').filter(w => w.length > 2).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?', []);

  const ROWS = useMemo(() => [
    { label: 'Location', icon: '📍', render: c => [c.city, c.state].filter(Boolean).join(', ') || '—' },
    { label: 'Type', icon: '🏛️', render: c => c.type || '—' },
    { label: 'NIRF Rank', icon: '🏆', render: c => c.ranking ? `#${c.ranking}` : '—' },
    { label: 'Rating', icon: '⭐', render: c => c.rating ? `${c.rating}/5` : '—' },
    { label: 'Annual Fees', icon: '💰', render: c => c.fees_range || '—' },
    { label: 'Placement', icon: '📈', render: c => c.placement_percentage ? `${c.placement_percentage}%` : '—' },
    { label: 'Courses', icon: '📚', render: c => c.courses_offered?.slice(0, 2).join(', ') || '—' },
    { label: 'Level', icon: '🎓', render: c => c.level || '—' },
  ], []);

  return (
    <section className="py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider mb-4 shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
            </svg>
            Compare Tool
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Compare Colleges Side by Side</h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">Select up to 3 colleges and compare fees, rankings, placements, and more.</p>
        </div>

        <div className="max-w-2xl mx-auto mb-8" ref={dropRef}>
          <div className="relative">
            <div className="flex items-center gap-3 bg-white border-2 border-gray-200 rounded-2xl px-4 py-3 shadow-sm focus-within:border-blue-900 transition-colors">
              {searching
                ? <div className="w-5 h-5 border-2 border-blue-900 border-t-transparent rounded-full animate-spin flex-shrink-0" />
                : <Search className="h-5 w-5 text-gray-400 flex-shrink-0" />
              }
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={selected.length >= 3 ? '✓ Max 3 colleges selected' : `Search college to compare... (${selected.length}/3)`}
                disabled={selected.length >= 3}
                className="flex-1 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none bg-transparent disabled:cursor-not-allowed"
              />
              {selected.length > 0 && (
                <span className="text-xs bg-blue-900 text-white px-2.5 py-1 rounded-full font-semibold">{selected.length}/3</span>
              )}
            </div>

            {showDrop && results.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-2xl shadow-2xl z-50 overflow-hidden">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 pt-3 pb-1">Search Results</p>
                {results.map(college => (
                  <button
                    key={college._id}
                    onClick={() => addCollege(college)}
                    className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors flex items-center gap-3 border-b border-gray-50 last:border-0"
                  >
                    <div className="w-9 h-9 rounded-xl bg-blue-900 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-bold">{getInitials(college.name)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm truncate">{college.name}</p>
                      <p className="text-xs text-gray-500">{[college.city, college.state].filter(Boolean).join(', ')} · {college.type}</p>
                    </div>
                    <span className="text-xs text-blue-600 font-semibold">+ Add</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {selected.length === 0 && (
          <div className="max-w-2xl mx-auto bg-white rounded-3xl border-2 border-dashed border-gray-200 p-12 text-center">
            <div className="flex justify-center gap-4 mb-6">
              {[0, 1, 2].map(i => (
                <div key={i} className="w-16 h-16 rounded-2xl bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center">
                  <span className="text-2xl text-gray-300">+</span>
                </div>
              ))}
            </div>
            <p className="text-gray-700 font-bold text-lg mb-1">Start Comparing</p>
            <p className="text-gray-400 text-sm mb-5">Search and add 2–3 colleges to see a detailed comparison</p>
            <div className="flex flex-wrap justify-center gap-2">
              {['IIT Bombay', 'IIM Ahmedabad', 'AIIMS Delhi'].map(name => (
                <button
                  key={name}
                  onClick={() => setQuery(name)}
                  className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full font-medium hover:bg-blue-100 transition-colors"
                >
                  Try "{name}"
                </button>
              ))}
            </div>
          </div>
        )}

        {selected.length === 1 && (
          <div className="max-w-2xl mx-auto mt-4 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-3 flex items-center gap-3">
            <span className="text-amber-500 text-lg">💡</span>
            <p className="text-amber-700 text-sm font-medium">Add 1 more college to start comparing!</p>
          </div>
        )}

        {selected.length > 0 && (
          <div className="flex flex-wrap justify-center gap-3 mb-8 mt-4">
            {selected.map((college, idx) => (
              <div key={college._id} className="flex items-center gap-3 bg-white border-2 border-gray-200 rounded-2xl px-4 py-2.5 shadow-sm">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${CARD_GRADIENTS[idx]} flex items-center justify-center flex-shrink-0`}>
                  <span className="text-white text-xs font-bold">{getInitials(college.name)}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate max-w-[160px]">{college.name}</p>
                  <p className="text-xs text-gray-400">{college.city}</p>
                </div>
                <button
                  onClick={() => removeCollege(college._id)}
                  className="ml-1 w-5 h-5 rounded-full bg-gray-100 hover:bg-red-100 hover:text-red-500 flex items-center justify-center text-gray-400 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {selected.length >= 2 && (
          <div className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
            <div className="grid border-b border-gray-100" style={{ gridTemplateColumns: `200px repeat(${selected.length}, 1fr)` }}>
              <div className="p-5 bg-gray-50 border-r border-gray-100">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Parameter</p>
              </div>
              {selected.map((college, idx) => (
                <div key={college._id} className="p-5 border-r border-gray-100 last:border-r-0">
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${CARD_GRADIENTS[idx]} flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white text-sm font-black">{getInitials(college.name)}</span>
                    </div>
                    <p className="font-bold text-gray-900 text-sm line-clamp-2 flex-1">{college.name}</p>
                  </div>
                  <button
                    onClick={() => navigate(`/colleges/${college._id}`)}
                    className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
                  >
                    View Full Details →
                  </button>
                </div>
              ))}
            </div>

            {ROWS.map((row, i) => (
              <div
                key={row.label}
                className={`grid border-b border-gray-100 last:border-0 hover:bg-blue-50/40 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}`}
                style={{ gridTemplateColumns: `200px repeat(${selected.length}, 1fr)` }}
              >
                <div className="p-4 border-r border-gray-100 flex items-center gap-2 bg-gray-50/80">
                  <span className="text-base">{row.icon}</span>
                  <span className="text-sm font-bold text-gray-600">{row.label}</span>
                </div>
                {selected.map(college => (
                  <div key={college._id} className="p-4 border-r border-gray-100 last:border-r-0 flex items-center justify-center">
                    <span className={`text-sm font-semibold text-center ${row.render(college) === '—' ? 'text-gray-300' : 'text-gray-800'}`}>
                      {row.render(college)}
                    </span>
                  </div>
                ))}
              </div>
            ))}

            <div
              className="grid bg-gray-50 border-t border-gray-200 p-4 gap-3"
              style={{ gridTemplateColumns: `200px repeat(${selected.length}, 1fr)` }}
            >
              <div className="flex items-center">
                <p className="text-xs text-gray-400 font-medium">Quick Actions</p>
              </div>
              {selected.map(college => (
                <div key={college._id} className="flex gap-2">
                  <button
                    onClick={() => navigate('/counselling')}
                    className="flex-1 text-xs font-semibold bg-blue-900 text-white px-3 py-2 rounded-xl hover:bg-blue-800 transition-colors"
                  >
                    Apply Now
                  </button>
                  <button
                    onClick={() => navigate(`/colleges/${college._id}`)}
                    className="flex-1 text-xs font-semibold border border-blue-900 text-blue-900 px-3 py-2 rounded-xl hover:bg-blue-50 transition-colors"
                  >
                    Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

// ── Lazy Section Wrapper ───────────────────────────────────────
const LazySection = ({ children }) => {
  const ref = useRef(null);
  const visible = useIntersection(ref);
  return <div ref={ref}>{visible ? children : <div className="h-64" />}</div>;
};

// ── Hero Search Bar ────────────────────────────────────────────
const HeroSearchBar = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/colleges?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mb-8">
      <div className="flex items-center gap-3 px-5 py-4 rounded-2xl border border-white/30 backdrop-blur-md bg-white/10 shadow-lg focus-within:shadow-[0_0_25px_5px_rgba(99,179,255,0.4)] focus-within:border-blue-400 transition-all duration-300">
        <Search className="h-5 w-5 text-white/70 flex-shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Search colleges, courses, exams..."
          className="flex-1 bg-transparent text-white placeholder:text-white/50 text-sm focus:outline-none"
        />
        <button
          onClick={handleSearch}
          className="bg-blue-500 hover:bg-blue-400 active:scale-95 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all duration-200"
        >
          Search
        </button>
      </div>
    </div>
  );
};

// ── Main Home ──────────────────────────────────────────────────
const Home = () => {
  const navigate = useNavigate();
  const [streamCounts, setStreamCounts] = useState({});
  const [recentSearches, setRecentSearches] = useLocalStorage('cb_recent_searches', []);

  const { data: featuredData } = useFetch('/api/colleges/featured', {}, { cacheKey: 'featured_colleges' });
  const { data: partnersData } = useFetch('/api/partners', {}, { cacheKey: 'all_partners' });
  const { data: testimonialsData } = useFetch('/api/testimonials', {}, { cacheKey: 'testimonials' });

  const featuredColleges = useMemo(() => featuredData?.results || [], [featuredData]);
  const partners = useMemo(() => partnersData?.results || [], [partnersData]);
  const testimonials = useMemo(() => testimonialsData?.results || [], [testimonialsData]);

  useEffect(() => {
    const cacheKey = 'stream_counts';
    const cached = getCached(cacheKey);
    if (cached) { setStreamCounts(cached); return; }

    const streams = ['Engineering', 'Management', 'Arts & Science', 'Medical', 'Law'];
    Promise.all(
      streams.map(s =>
        api.get('/api/colleges', { params: { type: s, limit: 1 } })
          .then(({ data }) => ({ stream: s, count: data.total || 0 }))
          .catch(() => ({ stream: s, count: 0 }))
      )
    ).then(results => {
      const counts = Object.fromEntries(results.map(r => [r.stream, r.count]));
      setCached(cacheKey, counts);
      setStreamCounts(counts);
    });
  }, []);

  const handleRecentSearch = useCallback((q) => {
    navigate(`/colleges?search=${encodeURIComponent(q)}`);
  }, [navigate]);

  const clearRecent = useCallback(() => {
    clearRecentSearches();
    setRecentSearches([]);
  }, [setRecentSearches]);

  return (
    <div className="min-h-screen">

      {/* ── Hero ── */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1622604647545-0cada2f34470?auto=format&fit=crop&w=1920&q=80"
            alt="College campus"
            className="w-full h-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900/70 via-blue-900/60 to-gray-800/70" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 backdrop-blur rounded-full px-4 py-1.5 mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-white/90 text-xs font-medium">India's #1 College Discovery Platform</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Find the Right College for{' '}
              <span className="text-blue-300">Your Future</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-100 font-medium mb-10">
              Explore 13,000+ colleges, courses, and entrance exams. Get expert counselling to make the right choice.
            </p>

            {/* ── Glass Search Bar ── */}
            <HeroSearchBar />

            {/* ── Buttons ── */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
              <button
                onClick={() => navigate('/counselling')}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-colors"
              >
                Get Free Counselling <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={`https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${WHATSAPP_MSG}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-colors"
              >
                {WA_ICON} WhatsApp Us
              </a>
              <a
                href="tel:+917718039345"
                className="flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-colors backdrop-blur"
              >
                <Phone className="h-4 w-4" /> +91 7718039345
              </a>
            </div>

            <div className="grid grid-cols-3 gap-3 md:gap-6 max-w-3xl mx-auto">
              {STATS.map(({ icon: Icon, label, value }) => (
                <div key={label} className="text-center p-4 md:p-6 bg-white/95 backdrop-blur-md rounded-xl shadow-xl">
                  <Icon className="h-7 w-7 md:h-10 md:w-10 text-blue-600 mx-auto mb-2" />
                  <p className="text-xl md:text-3xl font-bold text-gray-900 mb-0.5">{value}</p>
                  <p className="text-xs md:text-sm text-gray-600">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Recent Searches ── */}
      {recentSearches.length > 0 && (
        <section className="bg-white border-b border-gray-100 py-3">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-3 flex-wrap">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Recent:</span>
            {recentSearches.slice(0, 3).map((q, i) => (
              <button
                key={i}
                onClick={() => handleRecentSearch(q)}
                className="text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-full transition-colors border border-blue-100"
              >
                {q}
              </button>
            ))}
            <button onClick={clearRecent} className="text-xs text-gray-400 hover:text-red-500 transition-colors ml-auto">
              Clear
            </button>
          </div>
        </section>
      )}

      {/* ── Study Goals ── */}
      <section className="py-12 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Select Your Study Goal</h2>
            <p className="text-gray-500">Find colleges by your preferred stream</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {STUDY_GOALS.map((goal) => {
              const count = streamCounts[goal.stream];
              return (
                <button
                  key={goal.label}
                  onClick={() => navigate(`/colleges?type=${encodeURIComponent(goal.stream)}`)}
                  className={`bg-white border-2 border-gray-100 rounded-2xl p-4 text-left transition-all duration-200 hover:shadow-lg hover:-translate-y-1 group ${goal.color}`}
                >
                  <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-200">{goal.icon}</div>
                  <p className="font-bold text-gray-900 text-sm mb-0.5">{goal.label}</p>
                  <p className={`text-xs font-semibold mb-2 ${count ? 'text-blue-600' : 'text-gray-300'}`}>
                    {count ? `${count.toLocaleString('en-IN')} Colleges` : '...'}
                  </p>
                  <div className="space-y-0.5">
                    {goal.courses.slice(0, 2).map(c => (
                      <p key={c} className="text-xs text-gray-500">{c}</p>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Featured Colleges ── */}
      {featuredColleges.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Popular Colleges</h2>
              <p className="text-lg text-gray-600">Explore top-ranked colleges across India</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredColleges.map(college => (
                <CollegeCard key={college._id} college={college} />
              ))}
            </div>
            <div className="text-center mt-10">
              <Button
                onClick={() => navigate('/colleges')}
                variant="outline"
                className="border-2 border-blue-900 text-blue-900 hover:bg-blue-900 hover:text-white"
              >
                View All Colleges <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* ── Compare Tool ── */}
      <CompareColleges />

      {/* ── Partner Institutions ── */}
      {partners.length > 0 && (
        <LazySection>
          <section className="py-16 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Our Partner Institutions</h2>
                <p className="text-lg text-gray-600">Trusted academic partners we work with</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {partners.map((partner, idx) => (
                  <PartnerCard key={partner._id} partner={partner} idx={idx} />
                ))}
              </div>
              <div className="text-center mt-10">
                <Button
                  onClick={() => navigate('/partners')}
                  variant="outline"
                  className="border-2 border-blue-900 text-blue-900 hover:bg-blue-900 hover:text-white"
                >
                  View All Partners <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </section>
        </LazySection>
      )}

      {/* ── How It Works ── */}
      <LazySection>
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">How CollegeBatao Works</h2>
              <p className="text-lg text-gray-600">Your journey to the perfect college in 4 simple steps</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {HOW_IT_WORKS.map((step, index) => (
                <Card key={step.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-blue-900 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                      {index + 1}
                    </div>
                    <h3 className="font-bold text-lg text-gray-900 mb-2">{step.title}</h3>
                    <p className="text-sm text-gray-600">{step.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </LazySection>

      {/* ── Testimonials ── */}
      {testimonials.length > 0 && (
        <LazySection>
          <section className="py-16 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Success Stories</h2>
                <p className="text-lg text-gray-600">Hear from students who found their dream colleges with us</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {testimonials.map(t => (
                  <TestimonialCard key={t._id} testimonial={t} />
                ))}
              </div>
            </div>
          </section>
        </LazySection>
      )}

      {/* ── CTA ── */}
      <section className="py-16 bg-blue-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Start Your Journey?</h2>
          <p className="text-lg mb-8 text-blue-100">Get personalized guidance from our expert counsellors. Book your free session today!</p>
          <div className="flex flex-wrap justify-center items-center gap-4">
            <button
              onClick={() => navigate('/counselling')}
              className="inline-flex items-center gap-2 bg-white text-blue-900 hover:bg-gray-100 px-8 h-14 rounded-xl text-base font-bold transition-colors"
            >
              Book Free Counselling <ArrowRight className="h-5 w-5" />
            </button>
            <a
              href={`https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${WHATSAPP_MSG}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-8 h-14 rounded-xl text-base font-bold transition-colors"
            >
              {WA_ICON} WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      <WhatsAppFloat />
    </div>
  );
};

export default Home;