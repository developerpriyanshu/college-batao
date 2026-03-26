import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, AlertCircle, Loader2, Sparkles, Filter } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import CollegeCard from '../components/CollegeCard';
import api from '../lib/api';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryFromUrl = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(queryFromUrl);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Sync input field with URL query (e.g., if user clicks back/forward)
  useEffect(() => {
    setSearchQuery(queryFromUrl);
    if (queryFromUrl.trim()) {
      performSearch(queryFromUrl);
    } else {
      setResults([]); // Clear results if query is empty
    }
  }, [queryFromUrl]);

  const performSearch = async (query) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/api/colleges/search', {
        params: { q: query, limit: 30 }
      });

      if (data.success) {
        setResults(data.results || []);
        if (data.results?.length === 0) {
          setError('No colleges found. Try broader keywords like "Engineering" or "Mumbai".');
        }
      } else {
        setError(data.message || 'Search failed');
      }
    } catch (err) {
      setError('Connection error. Please check your internet and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    // Sirf URL change karein, useEffect apne aap search handle kar lega
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const SUGGESTIONS = ['Engineering', 'MBA in Pune', 'Medical', 'Top IITs'];

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {/* Search Header Section */}
      <div className="bg-white border-b sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search colleges, courses, or locations..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-12 h-14 text-lg border-gray-200 shadow-sm focus:ring-2 focus:ring-blue-900/10 rounded-2xl transition-all"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="h-14 px-10 bg-blue-900 hover:bg-blue-800 text-white rounded-2xl font-bold text-base shadow-lg shadow-blue-900/10"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Find Colleges'}
            </Button>
          </form>

          {/* Quick Suggestions */}
          <div className="mt-4 flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1 shrink-0">
              <Sparkles className="h-3 w-3" /> Trending:
            </span>
            {SUGGESTIONS.map(q => (
              <button
                key={q}
                onClick={() => navigate(`/search?q=${encodeURIComponent(q)}`)}
                className="px-4 py-1.5 bg-gray-100 hover:bg-blue-50 text-gray-600 hover:text-blue-700 text-xs font-semibold rounded-full border border-transparent hover:border-blue-200 transition-all shrink-0"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Results Info */}
        {!loading && queryFromUrl && (
          <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-gray-900">
                {results.length > 0 ? 'Discovery Results' : 'No matches found'}
              </h2>
              <p className="text-gray-500 font-medium">
                Showing {results.length} colleges for <span className="text-blue-900 italic">"{queryFromUrl}"</span>
              </p>
            </div>
            {results.length > 0 && (
              <Button variant="outline" className="rounded-xl border-gray-200 text-gray-600 gap-2 font-bold">
                <Filter className="h-4 w-4" /> Filter
              </Button>
            )}
          </div>
        )}

        {/* Loading State - Skeletons (Conceptual) */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-80 bg-gray-200/50 rounded-3xl animate-pulse border border-gray-100" />
            ))}
          </div>
        )}

        {/* Error / No Results State */}
        {error && !loading && (
          <div className="bg-white rounded-3xl border border-dashed border-gray-300 p-12 text-center max-w-2xl mx-auto mt-10">
            <div className="h-20 w-20 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="h-10 w-10 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Search Limitation</h3>
            <p className="text-gray-500 mb-8 leading-relaxed">{error}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={() => navigate('/search?q=Engineering')} className="bg-blue-900 rounded-xl">Browse Engineering</Button>
              <Button onClick={() => navigate('/')} variant="ghost" className="rounded-xl">Back to Home</Button>
            </div>
          </div>
        )}

        {/* Results Grid */}
        {!loading && results.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {results.map(college => (
              <CollegeCard key={college._id || college.id} college={college} />
            ))}
          </div>
        )}

        {/* Empty State (Before search) */}
        {!loading && !queryFromUrl && (
          <div className="text-center py-24 bg-white rounded-[40px] border border-gray-100 shadow-sm">
            <div className="h-24 w-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="h-12 w-12 text-blue-900" />
            </div>
            <h2 className="text-3xl font-black text-gray-900 mb-3">Find Your Future College</h2>
            <p className="text-gray-500 max-w-md mx-auto mb-10 font-medium">
              Start typing to search through 5000+ top-rated institutions across India.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-left w-64">
                <p className="font-bold text-gray-900 mb-1">By City</p>
                <p className="text-xs text-gray-500">Mumbai, Delhi, Bangalore...</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-left w-64">
                <p className="font-bold text-gray-900 mb-1">By Course</p>
                <p className="text-xs text-gray-500">B.Tech, MBBS, MBA, Law...</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResults;