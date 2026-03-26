import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Phone, LogOut, ChevronDown, Mail,
  Menu, X, Search, MapPin, Award, ChevronRight, Clock, Home
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import logo from '../assets/logo.png';

const WHATSAPP_NUMBER = '917718039345';

const RECENT_KEY = 'cb_recent_searches';

export function saveRecentSearch(query) {
  if (!query || query.trim().length < 2) return;
  try {
    const existing = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    const filtered = existing.filter(q => q.toLowerCase() !== query.trim().toLowerCase());
    const updated = [query.trim(), ...filtered].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  } catch { }
}

export function getRecentSearches() {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); }
  catch { return []; }
}

export function clearRecentSearches() {
  try { localStorage.removeItem(RECENT_KEY); } catch { }
}

const ALL_COURSES = [
  { label: 'B.Tech', path: '/colleges?type=Engineering&c=btech', key: 'btech' },
  { label: 'MBA', path: '/colleges?type=Management&c=mba', key: 'mba' },
  { label: 'M.Tech', path: '/colleges?type=Engineering&c=mtech', key: 'mtech' },
  { label: 'MBBS', path: '/colleges?type=Medical&c=mbbs', key: 'mbbs' },
  { label: 'B.Com', path: '/colleges?type=Arts+%26+Science&c=bcom', key: 'bcom' },
  { label: 'B.Sc', path: '/colleges?type=Arts+%26+Science&c=bsc', key: 'bsc' },
  { label: 'BA LLB', path: '/colleges?type=Law&c=ballb', key: 'ballb' },
  { label: 'BBA', path: '/colleges?type=Management&c=bba', key: 'bba' },
  { label: 'MCA', path: '/colleges?type=Engineering&c=mca', key: 'mca' },
  { label: 'B.Arch', path: '/colleges?type=Engineering&c=barch', key: 'barch' },
  { label: 'B.Ed', path: '/colleges?type=Arts+%26+Science&c=bed', key: 'bed' },
  { label: 'B.Pharm', path: '/colleges?type=Medical&c=bpharm', key: 'bpharm' },
  { label: 'BAMS', path: '/colleges?type=Medical&c=bams', key: 'bams' },
  { label: 'LLB', path: '/colleges?type=Law&c=llb', key: 'llb' },
  { label: 'LLM', path: '/colleges?type=Law&c=llm', key: 'llm' },
  { label: 'M.Sc', path: '/colleges?type=Arts+%26+Science&c=msc', key: 'msc' },
  { label: 'MA', path: '/colleges?type=Arts+%26+Science&c=ma', key: 'ma' },
  { label: 'B.Sc (Nursing)', path: '/colleges?type=Medical&c=bscnursing', key: 'bscnursing' },
  { label: 'BCA', path: '/colleges?type=Engineering&c=bca', key: 'bca' },
  { label: 'Diploma', path: '/colleges?level=Diploma', key: 'diploma' },
  { label: 'PGDM', path: '/colleges?type=Management&c=pgdm', key: 'pgdm' },
  { label: 'PGDM (Operations)', path: '/colleges?type=Management&c=pgdm-operations', key: 'pgdm-operations' },
  { label: 'PGDM (IT)', path: '/colleges?type=Management&c=pgdm-it', key: 'pgdm-it' },
  { label: 'PGDM (International Business)', path: '/colleges?type=Management&c=pgdm-ib', key: 'pgdm-ib' },
  { label: 'PGDM (Business Analytics)', path: '/colleges?type=Management&c=pgdm-ba', key: 'pgdm-ba' },
  { label: 'PGDM (Rural Management)', path: '/colleges?type=Management&c=pgdm-rm', key: 'pgdm-rm' },
  { label: 'PGDM (Agri Business)', path: '/colleges?type=Management&c=pgdm-agri', key: 'pgdm-agri' },
];

const COURSE_SHORTCUTS = [
  { label: 'B.Tech', path: '/colleges?type=Engineering&c=btech', key: 'btech' },
  { label: 'MBA', path: '/colleges?type=Management&c=mba', key: 'mba' },
  { label: 'M.Tech', path: '/colleges?type=Engineering&c=mtech', key: 'mtech' },
  { label: 'MBBS', path: '/colleges?type=Medical&c=mbbs', key: 'mbbs' },
  { label: 'PGDM', path: '/colleges?type=Management&c=pgdm', key: 'pgdm' },
  { label: 'B.Com', path: '/colleges?type=Arts+%26+Science&c=bcom', key: 'bcom' },
  { label: 'B.Sc', path: '/colleges?type=Arts+%26+Science&c=bsc', key: 'bsc' },
  { label: 'BA LLB', path: '/colleges?type=Law&c=ballb', key: 'ballb' },
  { label: 'BBA', path: '/colleges?type=Management&c=bba', key: 'bba' },
  { label: 'MCA', path: '/colleges?type=Engineering&c=mca', key: 'mca' },
];

const TOP_NAV_LINKS = [
  { path: '/', label: 'Home', icon: true },
  { path: '/partners', label: 'Partners' },
  { path: '/exams', label: 'Exams' },
  { path: '/about', label: 'About Us' },
  { path: '/contact', label: 'Contact' },
];

// ── Search Bar ─────────────────────────────────────────────────────────
const SearchBar = ({ onNavigate, large = false, transparent = false }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const ref = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => { setQuery(''); setResults([]); setOpen(false); }, [location.pathname, location.search]);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/api/colleges', { params: { search: query.trim(), limit: 8, sort: 'name' } });
        if (data.success) { setResults(data.results); setOpen(true); }
      } catch { setResults([]); }
      finally { setLoading(false); }
    }, 250);
    return () => clearTimeout(timerRef.current);
  }, [query]);

  const handleFocus = () => {
    const recent = getRecentSearches();
    setRecentSearches(recent);
    if (!query.trim() && recent.length > 0) setOpen(true);
    else if (results.length > 0) setOpen(true);
  };

  const handleSelect = (college) => {
    saveRecentSearch(college.name);
    setQuery(''); setOpen(false);
    navigate(`/colleges/${college._id}`);
    onNavigate?.();
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    if (!query.trim()) return;
    saveRecentSearch(query.trim());
    setOpen(false);
    navigate(`/colleges?search=${encodeURIComponent(query.trim())}`);
    onNavigate?.();
  };

  const handleRecentClick = (q) => {
    saveRecentSearch(q);
    setOpen(false);
    navigate(`/colleges?search=${encodeURIComponent(q)}`);
    onNavigate?.();
  };

  const getInitials = (name = '') =>
    name.split(' ').filter(w => w.length > 2).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

  const inputClass = transparent
    ? `w-full pl-11 pr-8 h-11 border border-white/40 rounded-lg text-base font-medium focus:outline-none focus:border-white focus:ring-1 focus:ring-white/50 bg-white/20 text-white placeholder:text-white/70 backdrop-blur-sm transition-all`
    : `w-full pl-11 pr-8 h-11 border border-gray-300 rounded-lg text-base font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-gray-50 focus:bg-white transition-all`;

  const iconColor = transparent ? 'text-white/70' : 'text-gray-400';

  return (
    <div className="relative w-full" ref={ref}>
      <form onSubmit={handleSearch}>
        <div className="relative">
          {loading
            ? <div className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 border-2 ${transparent ? 'border-white' : 'border-blue-500'} border-t-transparent rounded-full animate-spin`} />
            : <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 ${iconColor}`} />
          }
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={handleFocus}
            placeholder="Search for Colleges, Exams, Courses and More..."
            className={inputClass}
          />
          {query && (
            <button type="button" onClick={() => { setQuery(''); setResults([]); setOpen(false); }}
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 ${transparent ? 'text-white/60 hover:text-white' : 'text-gray-400 hover:text-gray-600'}`}>
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-2xl z-[100] overflow-hidden">
          {!query.trim() && recentSearches.length > 0 && (
            <div>
              <div className="flex items-center justify-between px-4 pt-3 pb-1.5">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Recent Searches</p>
                <button onClick={() => { clearRecentSearches(); setRecentSearches([]); setOpen(false); }}
                  className="text-[10px] text-red-400 hover:text-red-600 font-semibold">Clear</button>
              </div>
              {recentSearches.map((q, i) => (
                <button key={i} onClick={() => handleRecentClick(q)}
                  className="w-full text-left px-4 py-2.5 hover:bg-gray-50 transition-colors flex items-center gap-3 border-b border-gray-50 last:border-0">
                  <Clock className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  <span className="text-sm font-medium text-gray-700">{q}</span>
                </button>
              ))}
            </div>
          )}
          {query.trim() && results.length > 0 && (
            <>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-4 pt-3 pb-1.5">
                Colleges matching "{query}"
              </p>
              {results.map((college) => (
                <button key={college._id} onClick={() => handleSelect(college)}
                  className="w-full text-left px-4 py-2.5 hover:bg-blue-50 transition-colors flex items-center gap-3 border-b border-gray-50 last:border-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-900 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-[10px] font-bold">{getInitials(college.name)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{college.name}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <span className="flex items-center gap-0.5">
                        <MapPin className="h-3 w-3" />{[college.city, college.state].filter(Boolean).join(', ')}
                      </span>
                      {college.type && (
                        <span className="bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-medium">{college.type}</span>
                      )}
                    </div>
                  </div>
                  {college.ranking && (
                    <span className="text-xs text-purple-600 font-bold flex items-center gap-0.5 flex-shrink-0">
                      <Award className="h-3 w-3" />#{college.ranking}
                    </span>
                  )}
                </button>
              ))}
              <button onClick={handleSearch}
                className="w-full text-center px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 transition-colors border-t border-gray-100">
                See all results for "{query.trim()}" →
              </button>
            </>
          )}
          {query.trim() && results.length === 0 && !loading && (
            <div className="px-4 py-4 text-center text-sm text-gray-400">No colleges found for "{query}"</div>
          )}
        </div>
      )}
    </div>
  );
};

// ── All Courses Panel ──────────────────────────────────────────────────
const AllCoursesPanel = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [courseSearch, setCourseSearch] = useState('');
  const filtered = courseSearch.trim()
    ? ALL_COURSES.filter(c => c.label.toLowerCase().includes(courseSearch.toLowerCase()))
    : ALL_COURSES;

  const handleCourse = (path) => { onClose(); setCourseSearch(''); navigate(path); };

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose} />}
      <div className={`fixed top-0 left-0 h-full w-72 bg-white z-50 shadow-2xl transform transition-transform duration-300 ease-in-out ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-900">All Courses</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
        </div>
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input type="text" value={courseSearch} onChange={e => setCourseSearch(e.target.value)}
              placeholder="Search All Courses"
              className="w-full pl-9 pr-3 h-9 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" />
          </div>
        </div>
        <div className="overflow-y-auto h-[calc(100%-120px)]">
          {filtered.map((course) => (
            <button key={course.key} onClick={() => handleCourse(course.path)}
              className="w-full flex items-center justify-between px-5 py-3.5 text-sm font-semibold text-gray-800 hover:bg-blue-50 hover:text-blue-900 transition-colors border-b border-gray-50 last:border-0 text-left">
              {course.label}
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </button>
          ))}
        </div>
      </div>
    </>
  );
};

// ── Main Navbar ────────────────────────────────────────────────────────
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [coursePanelOpen, setCoursePanelOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const dropdownRef = useRef(null);

  const isHomePage = location.pathname === '/';
  const isTransparent = isHomePage && !scrolled;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path) => location.pathname === path;
  const activeKey = new URLSearchParams(location.search).get('c');

  useEffect(() => {
    const handler = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => { setIsOpen(false); setCoursePanelOpen(false); }, [location.pathname]);

  const getInitials = (name = '') =>
    name.trim().split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');

  const goToLogin = () => { setIsOpen(false); navigate('/login', { state: { from: location } }); };
  const goToRegister = () => { setIsOpen(false); navigate('/register', { state: { from: location } }); };

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-30 transition-all duration-300 ${
        isTransparent
          ? 'bg-gradient-to-b from-black/50 to-transparent shadow-none'
          : 'bg-white/95 backdrop-blur-md shadow-sm'
      }`}>

        {/* ── TOP BAR ── */}
        <div className={`border-b ${isTransparent ? 'border-white/10' : 'border-gray-100'}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/*
              Layout:
              [Logo] [SearchBar] [Nav links ... Home Partners Exams About Contact] [divider] [Phone] [divider] [User] [Free Counselling]
              Everything from Logo to Contact is left-grouped; Phone+User+Counselling pushed to the far right via ml-auto on the right group.
            */}
            <div className="flex items-center h-16 gap-0 w-full">

              {/* Logo */}
              <Link to="/" className="flex items-center flex-shrink-0 mr-3">
                <img src={logo} alt="CollegeBatao" className="h-10 w-auto object-contain" />
              </Link>

              {/* Search bar — original size */}
              <div className="hidden md:block w-[260px] lg:w-[300px] xl:w-[340px] flex-shrink-0 mr-2">
                <SearchBar onNavigate={() => setIsOpen(false)} large transparent={isTransparent} />
              </div>

              {/* Spacer — pushes nav + right group to far right */}
              <div className="flex-1" />

              {/* Nav links */}
              <div className="hidden md:flex items-center gap-0 flex-shrink-0">
                {TOP_NAV_LINKS.map(link => (
                  <Link key={link.path} to={link.path}
                    className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                      isActive(link.path)
                        ? isTransparent ? 'text-white bg-white/15' : 'text-blue-700 bg-blue-50'
                        : isTransparent ? 'text-white/85 hover:text-white hover:bg-white/10' : 'text-gray-600 hover:text-blue-900 hover:bg-gray-50'
                    }`}>
                    {link.icon && <Home className="h-3.5 w-3.5" />}
                    {link.label}
                  </Link>
                ))}
              </div>

              {/* Divider */}
              <div className={`h-5 w-px mx-1.5 hidden md:block flex-shrink-0 ${isTransparent ? 'bg-white/30' : 'bg-gray-200'}`} />

              {/* RIGHT GROUP: Phone + User + Free Counselling */}
              <div className="hidden md:flex items-center gap-1.5 flex-shrink-0">

                {/* Phone */}
                <a href="tel:+917718039345"
                  className={`hidden lg:flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${isTransparent ? 'text-white hover:text-blue-200' : 'text-gray-700 hover:text-blue-900'}`}>
                  <Phone className="h-4 w-4" /> +91 7718039345
                </a>

                <div className={`h-4 w-px hidden lg:block ${isTransparent ? 'bg-white/30' : 'bg-gray-200'}`} />

                {/* User */}
                {user ? (
                  <div className="relative" ref={dropdownRef}>
                    <button onClick={() => setDropdownOpen(p => !p)}
                      className={`flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-full border transition-all ${isTransparent ? 'border-white/40 hover:border-white/70 hover:bg-white/15' : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'}`}>
                      <div className="h-8 w-8 rounded-full bg-blue-900 text-white text-xs font-bold flex items-center justify-center select-none">
                        {getInitials(user.name)}
                      </div>
                      <span className={`text-sm font-bold max-w-[80px] truncate hidden lg:block ${isTransparent ? 'text-white' : 'text-gray-800'}`}>{user.name}</span>
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${dropdownOpen ? 'rotate-180' : ''} ${isTransparent ? 'text-white/80' : 'text-gray-500'}`} />
                    </button>
                    {dropdownOpen && (
                      <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 z-50">
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="text-sm font-bold text-gray-900 truncate">{user.name}</p>
                          <p className="text-xs text-gray-500 truncate mt-0.5">{user.email}</p>
                        </div>
                        <button onClick={() => { logout(); setDropdownOpen(false); }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors">
                          <LogOut className="h-4 w-4" /> Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button onClick={goToLogin}
                      className={`text-sm font-bold px-3 py-1.5 rounded-lg transition-colors ${isTransparent ? 'text-white hover:bg-white/15' : 'text-blue-900 hover:text-blue-700 hover:bg-blue-50'}`}>
                      Sign In
                    </button>
                    <button onClick={goToRegister}
                      className={`text-sm font-bold px-3.5 py-1.5 rounded-lg transition-all ${isTransparent ? 'text-blue-900 bg-white hover:bg-gray-100' : 'text-white bg-blue-900 hover:bg-blue-800'}`}>
                      Sign Up
                    </button>
                  </div>
                )}

                {/* Free Counselling */}
                <Link to="/counselling"
                  className="text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg transition-all flex-shrink-0 shadow-sm whitespace-nowrap">
                  Free Counselling
                </Link>
              </div>

              {/* Mobile hamburger */}
              <button onClick={() => setIsOpen(!isOpen)}
                className={`md:hidden p-1 ml-auto ${isTransparent ? 'text-white' : 'text-gray-700 hover:text-blue-900'}`}>
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── SECOND BAR: Courses LEFT aligned ── */}
        <div className={`hidden md:block border-b ${isTransparent ? 'border-white/10' : 'border-gray-100 bg-white/95'}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-start overflow-x-auto no-scrollbar">

              <button onClick={() => setCoursePanelOpen(true)}
                className={`flex items-center gap-1.5 px-4 py-3 text-sm font-bold whitespace-nowrap border-b-2 border-transparent transition-colors flex-shrink-0 ${isTransparent ? 'text-white hover:border-white/60' : 'text-gray-700 hover:text-blue-900 hover:border-blue-400'}`}>
                All Courses <ChevronDown className="h-3.5 w-3.5" />
              </button>

              <div className={`w-px h-4 mx-1 flex-shrink-0 ${isTransparent ? 'bg-white/25' : 'bg-gray-200'}`} />

              {COURSE_SHORTCUTS.map((item) => (
                <Link key={item.key} to={item.path}
                  className={`px-4 py-3 text-sm font-bold whitespace-nowrap transition-colors border-b-2 flex-shrink-0 ${
                    activeKey === item.key
                      ? isTransparent ? 'text-white border-white' : 'text-blue-700 border-blue-600'
                      : isTransparent ? 'text-white/80 border-transparent hover:text-white hover:border-white/60' : 'text-gray-600 border-transparent hover:text-blue-900 hover:border-blue-400'
                  }`}>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ── MOBILE MENU ── */}
        {isOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
            <div className="px-3 pt-3 pb-4">
              <div className="mb-3">
                <SearchBar onNavigate={() => setIsOpen(false)} large />
              </div>
              <div className="space-y-0.5 mb-3">
                {[
                  { path: '/', label: 'Home' },
                  { path: '/colleges', label: 'Colleges' },
                  { path: '/courses', label: 'Courses' },
                  { path: '/partners', label: 'Partners' },
                  { path: '/exams', label: 'Exams' },
                  { path: '/about', label: 'About Us' },
                  { path: '/contact', label: 'Contact' },
                ].map((link) => (
                  <Link key={link.path} to={link.path}
                    className={`flex items-center px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${isActive(link.path) ? 'bg-blue-50 text-blue-900' : 'text-gray-700 hover:bg-gray-50 hover:text-blue-900'}`}>
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3 px-1">
                {COURSE_SHORTCUTS.map(item => (
                  <Link key={item.key} to={item.path}
                    className={`text-xs px-3 py-1.5 rounded-full font-bold transition-colors ${activeKey === item.key ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'}`}>
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-3 space-y-2">
                <a href="tel:+917718039345"
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">
                  <Phone className="h-4 w-4 text-blue-700" /> +91 7718039345
                </a>
                <a href="mailto:collegebatao137@gmail.com"
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">
                  <Mail className="h-4 w-4 text-blue-700" /> collegebatao137@gmail.com
                </a>
                {user ? (
                  <div className="px-4 py-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-9 w-9 rounded-full bg-blue-900 text-white text-sm font-bold flex items-center justify-center">
                        {getInitials(user.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      </div>
                    </div>
                    <button onClick={logout}
                      className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold text-red-600 border border-red-200 hover:bg-red-50">
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2 px-1">
                    <button onClick={goToLogin}
                      className="flex-1 py-2.5 border-2 border-blue-900 text-blue-900 text-sm font-bold rounded-xl hover:bg-blue-50">Sign In</button>
                    <button onClick={goToRegister}
                      className="flex-1 py-2.5 bg-blue-900 text-white text-sm font-bold rounded-xl hover:bg-blue-800">Sign Up</button>
                  </div>
                )}
                <Link to="/counselling" className="block px-1">
                  <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl">
                    Get Free Counselling
                  </button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>

      <AllCoursesPanel open={coursePanelOpen} onClose={() => setCoursePanelOpen(false)} />
    </>
  );
};

export default Navbar;

// Use this in every page component at the top to push content below navbar
// <NavbarSpacer />
export const NavbarSpacer = () => (
  <div className="h-[108px]" aria-hidden="true" />
);