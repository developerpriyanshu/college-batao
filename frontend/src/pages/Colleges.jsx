import React, { useState, useEffect, useCallback, useRef, useMemo, memo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search, SlidersHorizontal, X, Loader2, GraduationCap,
  LayoutGrid, List, Star, TrendingUp, IndianRupee, MapPin,
  ChevronDown, Award
} from 'lucide-react';
import { Button } from '../components/ui/button';
import api from '../lib/api';
import { getCached, setCached } from '../lib/apiCache';
import { useDebounce, useOutsideClick } from '../hooks/useApi';

// ── Constants ──────────────────────────────────────────────────
const STREAMS = ['Engineering', 'Medical', 'Management', 'Arts & Science', 'Law'];
const INSTITUTION_TYPES = ['Government', 'Private', 'Deemed', 'Autonomous'];
const LEVELS = ['UG', 'PG', 'Diploma'];
const PAGE_LIMIT = 20;

// Course key → label (same as Navbar)
const COURSE_LABEL_MAP = {
  'btech': 'B.Tech', 'mba': 'MBA', 'mtech': 'M.Tech', 'mbbs': 'MBBS',
  'bcom': 'B.Com', 'bsc': 'B.Sc', 'ballb': 'BA LLB', 'bba': 'BBA',
  'mca': 'MCA', 'barch': 'B.Arch', 'bed': 'B.Ed', 'bpharm': 'B.Pharm',
  'bams': 'BAMS', 'llb': 'LLB', 'llm': 'LLM', 'msc': 'M.Sc',
  'ma': 'MA', 'bscnursing': 'B.Sc (Nursing)', 'bca': 'BCA',
  'pgdm': 'PGDM',
};

const TYPE_COLORS = {
  Engineering: 'bg-blue-100 text-blue-700',
  Medical: 'bg-red-100 text-red-700',
  Management: 'bg-green-100 text-green-700',
  Law: 'bg-purple-100 text-purple-700',
  'Arts & Science': 'bg-amber-100 text-amber-700',
};

const AVATAR_GRADIENTS = [
  'from-blue-500 to-blue-700', 'from-teal-500 to-teal-700',
  'from-indigo-500 to-indigo-700', 'from-violet-500 to-violet-700',
  'from-cyan-500 to-cyan-700', 'from-emerald-500 to-emerald-700',
];

const getInitials = (name = '') =>
  name.split(' ').filter(w => w.length > 2).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

// ── Filter Dropdown ────────────────────────────────────────────
const FilterDropdown = memo(({ label, options, selected, onSelect, onClear }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutsideClick(ref, () => setOpen(false));

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium transition-all ${selected
          ? 'bg-blue-600 text-white border-blue-600'
          : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
          }`}
      >
        {selected ? `${label}: ${selected}` : label}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 min-w-[180px] max-h-64 overflow-y-auto">
          {selected && (
            <button
              onClick={() => { onClear(); setOpen(false); }}
              className="w-full text-left px-4 py-2 text-xs text-red-500 font-semibold border-b hover:bg-red-50"
            >
              ✕ Clear
            </button>
          )}
          {options.map(opt => (
            <button
              key={opt}
              onClick={() => { onSelect(opt === selected ? '' : opt); setOpen(false); }}
              className={`w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 transition-colors ${selected === opt ? 'text-blue-900 font-semibold bg-blue-50' : 'text-gray-700'}`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

// ── College List Row ───────────────────────────────────────────
const CollegeListRow = memo(({ college, rank }) => {
  const navigate = useNavigate();
  const gradient = AVATAR_GRADIENTS[(college.name?.charCodeAt(0) || 0) % AVATAR_GRADIENTS.length];
  const typeColor = TYPE_COLORS[college.type] || 'bg-gray-100 text-gray-700';

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-blue-200 transition-all duration-200">
      <div className="flex gap-4">
        <div className="w-8 flex-shrink-0 text-center pt-1">
          <span className="text-xs font-bold text-gray-400">#{rank}</span>
        </div>
        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center flex-shrink-0`}>
          {college.image_url
            ? <img src={college.image_url} alt={college.name} className="w-full h-full object-cover rounded-xl" loading="lazy" />
            : <span className="text-white font-bold text-lg">{getInitials(college.name)}</span>
          }
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3
                onClick={() => navigate(`/colleges/${college._id}`)}
                className="text-base font-bold text-blue-900 hover:underline cursor-pointer truncate"
              >
                {college.name}
              </h3>
              <div className="flex items-center gap-1.5 text-gray-500 text-xs mt-0.5 mb-2">
                <MapPin className="h-3 w-3 flex-shrink-0" />
                <span>{[college.city, college.state].filter(Boolean).join(', ')}</span>
                {college.institution_type && (
                  <>
                    <span className="text-gray-300">|</span>
                    <span className="text-blue-600 font-medium">{college.institution_type}</span>
                  </>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {college.type && (
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${typeColor}`}>{college.type}</span>
                )}
                {college.level && (
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{college.level}</span>
                )}
                {college.courses_offered?.slice(0, 2).map((c, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">{c}</span>
                ))}
                {college.courses_offered?.length > 2 && (
                  <span className="text-xs text-gray-400">+{college.courses_offered.length - 2} more</span>
                )}
              </div>
            </div>
            <div className="flex gap-4 flex-shrink-0 flex-wrap">
              {college.fees_range && (
                <div className="text-center">
                  <div className="flex items-center gap-1 text-gray-800 font-bold text-sm">
                    <IndianRupee className="h-3.5 w-3.5 text-gray-500" />{college.fees_range}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">Fees</p>
                </div>
              )}
              {college.placement_percentage && (
                <div className="text-center">
                  <div className="flex items-center gap-1 text-green-700 font-bold text-sm">
                    <TrendingUp className="h-3.5 w-3.5" />{college.placement_percentage}%
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">Placement</p>
                </div>
              )}
              {college.rating && (
                <div className="text-center">
                  <div className="flex items-center gap-1 font-bold text-sm text-gray-800">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{college.rating}/5
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">Rating</p>
                </div>
              )}
              {college.ranking && (
                <div className="text-center">
                  <div className="flex items-center gap-1 font-bold text-sm text-purple-700">
                    <Award className="h-3.5 w-3.5" />#{college.ranking}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">Rank</p>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <button
              onClick={() => navigate('/counselling')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 border border-blue-200 hover:border-blue-400 px-3 py-1 rounded-full transition-colors"
            >
              → Apply Now
            </button>
            <button
              onClick={() => navigate(`/colleges/${college._id}`)}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 border border-blue-200 hover:border-blue-400 px-3 py-1 rounded-full transition-colors"
            >
              View Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

// ── College Grid Card ──────────────────────────────────────────
const CollegeGridCard = memo(({ college, rank }) => {
  const navigate = useNavigate();
  const gradient = AVATAR_GRADIENTS[(college.name?.charCodeAt(0) || 0) % AVATAR_GRADIENTS.length];
  const typeColor = TYPE_COLORS[college.type] || 'bg-gray-100 text-gray-700';

  return (
    <div
      onClick={() => navigate(`/colleges/${college._id}`)}
      className="bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col cursor-pointer"
    >
      <div className={`bg-gradient-to-br ${gradient} h-24 flex items-center justify-center relative`}>
        {college.image_url
          ? <img src={college.image_url} alt={college.name} className="w-full h-full object-cover" loading="lazy" />
          : <span className="text-5xl font-bold text-white/20 select-none">{getInitials(college.name)}</span>
        }
        <div className="absolute top-2 left-2 bg-black/20 text-white text-xs font-bold px-2 py-0.5 rounded-full">#{rank}</div>
        {college.type && (
          <div className={`absolute top-2 right-2 text-xs font-semibold px-2 py-0.5 rounded-full ${typeColor}`}>{college.type}</div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-sm font-bold text-gray-900 leading-snug mb-1 line-clamp-2">{college.name}</h3>
        <div className="flex items-center gap-1 text-gray-500 text-xs mb-3">
          <MapPin className="h-3 w-3 flex-shrink-0" />
          <span className="truncate">{[college.city, college.state].filter(Boolean).join(', ')}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-auto">
          {college.rating && (
            <div className="bg-gray-50 rounded-lg p-2 text-center">
              <div className="flex items-center justify-center gap-1">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span className="text-xs font-bold text-gray-800">{college.rating}/5</span>
              </div>
              <p className="text-xs text-gray-400">Rating</p>
            </div>
          )}
          {college.placement_percentage && (
            <div className="bg-gray-50 rounded-lg p-2 text-center">
              <span className="text-xs font-bold text-green-700">{college.placement_percentage}%</span>
              <p className="text-xs text-gray-400">Placed</p>
            </div>
          )}
        </div>
        {college.courses_offered?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {college.courses_offered.slice(0, 2).map((c, i) => (
              <span key={i} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md">{c}</span>
            ))}
            {college.courses_offered.length > 2 && (
              <span className="text-xs text-gray-400">+{college.courses_offered.length - 2}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

// ── Main Component ─────────────────────────────────────────────
const Colleges = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // ── READ c PARAM (course shortcut from navbar) ──────────────
  const courseParam = searchParams.get('c') || '';
  const courseLabel = courseParam ? (COURSE_LABEL_MAP[courseParam.toLowerCase()] || '') : '';

  // Init state from URL
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedStream, setSelectedStream] = useState(searchParams.get('type') || '');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState('list');
  const [page, setPage] = useState(1);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  const loaderRef = useRef(null);
  const debouncedQuery = useDebounce(searchQuery, 400);

  const latParam = searchParams.get('lat') || '';
  const lonParam = searchParams.get('lon') || '';

  // Sync from URL params on navigation
  useEffect(() => {
    setSelectedStream(searchParams.get('type') || '');
    setSearchQuery(searchParams.get('search') || '');
    setSelectedState('');
    setSelectedCity('');
    setSelectedType('');
    setSelectedLevel('');
    if (searchParams.get('lat') && searchParams.get('lon')) setSortBy('distance');
  }, [searchParams]);

  // Fetch dynamic states and cities
  useEffect(() => {
    const cacheKey = 'filter_options';
    const cached = getCached(cacheKey);
    if (cached) { setStates(cached.states); setCities(cached.cities); return; }

    api.get('/api/colleges', { params: { limit: 1000, sort: 'name' } })
      .then(({ data }) => {
        if (data.success) {
          const allStates = [...new Set(data.results.map(c => c.state).filter(Boolean))].sort();
          const allCities = [...new Set(data.results.map(c => c.city).filter(Boolean))].sort();
          const opts = { states: allStates.slice(0, 30), cities: allCities.slice(0, 30) };
          setCached(cacheKey, opts);
          setStates(opts.states);
          setCities(opts.cities);
        }
      })
      .catch(() => {
        setStates(['Delhi', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Uttar Pradesh', 'Kerala', 'Gujarat', 'Bihar', 'Rajasthan', 'West Bengal']);
        setCities(['New Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune', 'Kolkata', 'Noida', 'Ahmedabad']);
      });
  }, []);

  const fetchColleges = useCallback(async (pageNum = 1, append = false) => {
    if (pageNum === 1) {
      if (colleges.length === 0) setLoading(true);
      else setRefreshing(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const params = { page: pageNum, limit: PAGE_LIMIT, sort: sortBy };
      const q = debouncedQuery.trim();
      if (q) params.search = q;
      if (selectedStream) params.type = selectedStream;
      if (selectedState) params.location = selectedState;
      if (selectedCity) params.location = selectedCity;
      if (selectedType) params.institution_type = selectedType;
      if (selectedLevel) params.level = selectedLevel;
      if (latParam && lonParam) { params.lat = latParam; params.lon = lonParam; params.max_distance = 100; }

      // ── PASS c PARAM TO BACKEND ──────────────────────────────
      if (courseParam) params.c = courseParam;
      // ─────────────────────────────────────────────────────────

      const { data } = await api.get('/api/colleges', { params });
      if (data.success) {
        setColleges(prev => append ? [...prev, ...data.results] : data.results);
        setTotalCount(data.total || 0);
        setHasMore(pageNum < (data.pages || 1));
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [debouncedQuery, selectedStream, selectedState, selectedCity, selectedType, selectedLevel, sortBy, latParam, lonParam, courseParam, colleges.length]);

  useEffect(() => {
    setPage(1);
    fetchColleges(1, false);
  }, [debouncedQuery, selectedStream, selectedState, selectedCity, selectedType, selectedLevel, sortBy, courseParam]);

  useEffect(() => {
    if (page === 1) return;
    fetchColleges(page, true);
  }, [page]);

  // Infinite scroll
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !loadingMore && !loading) setPage(p => p + 1);
      },
      { threshold: 0.1, rootMargin: '0px 0px 400px 0px' }
    );
    if (loaderRef.current) obs.observe(loaderRef.current);
    return () => obs.disconnect();
  }, [hasMore, loadingMore, loading]);

  const clearAll = useCallback(() => {
    setSelectedStream('');
    setSelectedState('');
    setSelectedCity('');
    setSelectedType('');
    setSelectedLevel('');
    setSortBy('name');
    setSearchQuery('');
    navigate('/colleges', { replace: true });
  }, [navigate]);

  const activeFilterCount = useMemo(() =>
    [selectedStream, selectedState, selectedCity, selectedType, selectedLevel].filter(Boolean).length,
    [selectedStream, selectedState, selectedCity, selectedType, selectedLevel]
  );

  const hasFilters = activeFilterCount > 0 || searchQuery || courseParam;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Page Header */}
      <div className="bg-white border-b py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-xl font-bold text-gray-900">
            {courseLabel
              ? `${courseLabel} Colleges in India`
              : selectedStream
                ? `${selectedStream} Colleges in India`
                : 'Explore Colleges in India'
            }
          </h1>
          {(debouncedQuery || selectedStream || courseLabel) && (
            <p className="text-sm text-gray-500 mt-0.5">
              {debouncedQuery && `Searching for "${debouncedQuery}"`}
              {debouncedQuery && (selectedStream || courseLabel) && ' · '}
              {courseLabel && `Course: ${courseLabel}`}
              {courseLabel && selectedStream && ' · '}
              {selectedStream && `Stream: ${selectedStream}`}
            </p>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="relative max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search colleges, courses, cities..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center gap-2 flex-wrap">
            <button className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-semibold transition-all ${activeFilterCount > 0 ? 'bg-blue-900 text-white border-blue-900' : 'bg-white text-gray-700 border-gray-300'}`}>
              <SlidersHorizontal className="h-3.5 w-3.5" />
              All Filters
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Active course pill from navbar shortcut */}
            {courseLabel && (
              <span className="flex items-center gap-1 bg-blue-600 text-white text-sm font-semibold px-3 py-1.5 rounded-full">
                {courseLabel}
                <button onClick={() => navigate('/colleges', { replace: true })}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            )}

            <FilterDropdown label="Stream" options={STREAMS} selected={selectedStream} onSelect={setSelectedStream} onClear={() => setSelectedStream('')} />
            <FilterDropdown label="State" options={states} selected={selectedState} onSelect={setSelectedState} onClear={() => setSelectedState('')} />
            <FilterDropdown label="City" options={cities} selected={selectedCity} onSelect={setSelectedCity} onClear={() => setSelectedCity('')} />
            <FilterDropdown label="Type" options={INSTITUTION_TYPES} selected={selectedType} onSelect={setSelectedType} onClear={() => setSelectedType('')} />
            <FilterDropdown label="Level" options={LEVELS} selected={selectedLevel} onSelect={setSelectedLevel} onClear={() => setSelectedLevel('')} />

            {hasFilters && (
              <button onClick={clearAll} className="text-sm text-red-500 hover:text-red-700 font-semibold px-2">
                Clear All
              </button>
            )}
          </div>

          {/* Active filter pills */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 mt-2 pt-2 border-t border-gray-100">
              {[
                { val: selectedStream, clear: () => setSelectedStream('') },
                { val: selectedState, clear: () => setSelectedState('') },
                { val: selectedCity, clear: () => setSelectedCity('') },
                { val: selectedType, clear: () => setSelectedType('') },
                { val: selectedLevel, clear: () => setSelectedLevel('') },
              ].filter(f => f.val).map(({ val, clear }) => (
                <span key={val} className="flex items-center gap-1 bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full">
                  {val}
                  <button onClick={clear}><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {!loading && (
              <p className="text-base font-bold text-gray-900">
                Found <span className="text-blue-900">{totalCount.toLocaleString()}</span> Colleges
                {debouncedQuery && (
                  <span className="text-gray-500 font-normal text-sm"> for "{debouncedQuery}"</span>
                )}
              </p>
            )}
            {refreshing && <Loader2 className="h-4 w-4 animate-spin text-blue-600" />}
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-xs text-gray-500 font-medium">Sort By</span>
              {['name', 'rating', 'ranking', 'placement'].map(opt => (
                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="sort"
                    value={opt}
                    checked={sortBy === opt}
                    onChange={() => setSortBy(opt)}
                    className="accent-blue-600"
                  />
                  <span className={`text-xs font-medium capitalize ${sortBy === opt ? 'text-blue-700' : 'text-gray-600'}`}>
                    {opt}
                  </span>
                </label>
              ))}
            </div>
            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 transition-colors ${viewMode === 'list' ? 'bg-blue-900 text-white' : 'bg-white text-gray-500'}`}
              >
                <List className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-blue-900 text-white' : 'bg-white text-gray-500'}`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">

        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-blue-900 mb-3" />
            <p className="text-gray-500 text-sm">Searching colleges...</p>
          </div>
        )}

        {!loading && colleges.length > 0 && viewMode === 'list' && (
          <div className={`space-y-3 transition-opacity duration-150 ${refreshing ? 'opacity-60' : 'opacity-100'}`}>
            {colleges.map((college, i) => (
              <CollegeListRow key={college._id} college={college} rank={i + 1} />
            ))}
          </div>
        )}

        {!loading && colleges.length > 0 && viewMode === 'grid' && (
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 transition-opacity duration-150 ${refreshing ? 'opacity-60' : 'opacity-100'}`}>
            {colleges.map((college, i) => (
              <CollegeGridCard key={college._id} college={college} rank={i + 1} />
            ))}
          </div>
        )}

        {/* Infinite scroll trigger */}
        {!loading && colleges.length > 0 && (
          <div ref={loaderRef} className="mt-8 flex justify-center min-h-[60px] items-center">
            {loadingMore && (
              <div className="flex items-center gap-2 text-gray-500 text-sm">
                <Loader2 className="h-5 w-5 animate-spin text-blue-900" />
                Loading more colleges...
              </div>
            )}
            {!hasMore && (
              <p className="text-gray-400 text-sm">✓ All {totalCount.toLocaleString()} colleges loaded</p>
            )}
          </div>
        )}

        {/* Empty state */}
        {!loading && !refreshing && colleges.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <GraduationCap className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-700 font-semibold text-lg mb-1">No colleges found</p>
            <p className="text-gray-400 text-sm mb-4">
              {courseLabel
                ? `No colleges found offering ${courseLabel}`
                : debouncedQuery
                  ? `No results for "${debouncedQuery}"`
                  : 'Try different keywords or clear filters'
              }
            </p>
            <Button onClick={clearAll} className="bg-blue-900 hover:bg-blue-800 text-white text-sm">
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Colleges;