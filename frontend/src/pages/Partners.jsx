import React, { useState, useEffect, useMemo } from 'react';
import { MapPin, GraduationCap, Loader2, Search, X, Building2, MessageCircle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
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

const CATEGORY_BADGE = {
  'Management': 'bg-blue-100 text-blue-700',
  'Engineering': 'bg-orange-100 text-orange-700',
  'Science': 'bg-teal-100 text-teal-700',
  'Medical': 'bg-red-100 text-red-700',
  'Law': 'bg-purple-100 text-purple-700',
  'Arts': 'bg-amber-100 text-amber-700',
};

const getInitials = (name = '') =>
  name.split(' ').filter(w => w.length > 2).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

const Partners = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');

  const WHATSAPP_NUMBER = "917718039345";

  useEffect(() => {
    setLoading(true);
    api.get('/api/partners')
      .then(({ data }) => {
        if (data.success) {
          setPartners(data.results);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return partners.filter(p => {
      const matchesCity = selectedCity === 'All' || p.city === selectedCity;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q ||
        p.name.toLowerCase().includes(q) ||
        p.location?.toLowerCase().includes(q) ||
        p.programs?.some(prog => prog.toLowerCase().includes(q));

      return matchesCity && matchesSearch;
    });
  }, [partners, selectedCity, searchQuery]);

  const cities = useMemo(() => {
    return ['All', ...new Set(partners.map(p => p.city).filter(Boolean))];
  }, [partners]);

  const clearFilters = () => { setSearchQuery(''); setSelectedCity('All'); };

  const handleEnquire = (e, collegeId) => {
    e.stopPropagation();
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    navigate('/counselling', { state: { collegeId } });
  };

  const handleWhatsApp = (e, collegeName) => {
    e.stopPropagation();
    const msg = encodeURIComponent(`Hi, I'm interested in ${collegeName}. Can I get more details?`);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* ── Hero ── */}
      <section className="bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 pt-20 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle at 80% 30%, #60a5fa 0%, transparent 50%), radial-gradient(circle at 20% 70%, #a78bfa 0%, transparent 50%)' }} />

        <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-6 backdrop-blur-sm">
            <Building2 className="h-4 w-4 text-blue-300" />
            <span className="text-blue-100 text-sm font-medium">{partners.length}+ Trusted Partners</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight">
            Our <span className="text-blue-400">Partner Colleges</span>
          </h1>

          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl shadow-2xl p-2 flex flex-col md:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Which college or course are you looking for?"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 h-14 bg-gray-50 border-none rounded-xl text-gray-800 focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Main Content ── */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2 scrollbar-hide">
          <div className="flex gap-2">
            {cities.map(city => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all border ${selectedCity === city
                  ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                  }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-32"><Loader2 className="animate-spin text-blue-600" size={40} /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((college) => {
              const gradient = CATEGORY_GRADIENTS[college.category] || 'from-blue-600 to-blue-800';
              const badgeColor = CATEGORY_BADGE[college.category] || 'bg-gray-100 text-gray-700';

              return (
                <div key={college._id} className="group bg-white rounded-[2rem] border border-gray-100 hover:border-blue-100 shadow-sm hover:shadow-xl transition-all flex flex-col overflow-hidden">
                  <div className={`bg-gradient-to-br ${gradient} p-6 h-32 relative`}>
                    <div className="absolute top-6 right-6">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-sm ${badgeColor}`}>
                        {college.category}
                      </span>
                    </div>
                    <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center mt-4">
                      <span className="text-white font-black text-2xl">{getInitials(college.name)}</span>
                    </div>
                  </div>

                  <div className="p-7 flex flex-col flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 min-h-[3.5rem] leading-tight">
                      {college.name}
                    </h3>
                    <div className="flex items-center gap-2 text-gray-500 text-sm mb-6 bg-gray-50 p-2 rounded-lg w-fit">
                      <MapPin className="h-4 w-4 text-blue-500" />
                      <span className="font-medium">{college.location}</span>
                    </div>

                    <div className="mb-8 flex-1">
                      <div className="flex flex-wrap gap-2">
                        {college.programs?.slice(0, 3).map((program, i) => (
                          <span key={i} className="px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-md border border-blue-100">
                            {program}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* --- FIXED BUTTON BAR (No Overflow) --- */}
                    <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => navigate(`/partners/${college._id}`)}
                        className="flex-1 py-3 rounded-xl bg-gray-900 text-white text-[10px] font-black uppercase hover:bg-blue-600 transition-all text-center"
                      >
                        Profile
                      </button>
                      <button
                        onClick={(e) => handleEnquire(e, college._id)}
                        className="flex-1 py-3 rounded-xl border-2 border-blue-600 text-blue-600 text-[10px] font-black uppercase hover:bg-blue-600 hover:text-white transition-all text-center"
                      >
                        Apply
                      </button>
                      <button
                        onClick={(e) => handleWhatsApp(e, college.name)}
                        className="w-12 h-12 flex items-center justify-center rounded-xl bg-green-500 text-white hover:bg-green-600 transition-all shrink-0"
                        title="Chat on WhatsApp"
                      >
                        <MessageCircle size={20} fill="currentColor" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* --- FLOATING WHATSAPP BUTTON --- */}
      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-green-500 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform active:scale-95 flex items-center justify-center border-4 border-white"
      >
        <MessageCircle size={28} fill="currentColor" />
      </a>
    </div>
  );
};

export default Partners;