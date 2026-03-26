import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MapPin, Star, TrendingUp, IndianRupee, Award, ArrowRight, PhoneCall } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const GRADIENTS = [
  'from-blue-700 to-blue-900',
  'from-indigo-600 to-indigo-900',
  'from-violet-600 to-violet-900',
  'from-teal-600 to-teal-900',
  'from-cyan-600 to-cyan-900',
  'from-emerald-600 to-emerald-900',
];

const TYPE_COLORS = {
  'Engineering': { bg: 'bg-blue-100', text: 'text-blue-800' },
  'Medical': { bg: 'bg-red-100', text: 'text-red-800' },
  'Management': { bg: 'bg-green-100', text: 'text-green-800' },
  'Law': { bg: 'bg-purple-100', text: 'text-purple-800' },
  'Arts & Science': { bg: 'bg-amber-100', text: 'text-amber-800' },
};

const getInitials = (name = '') =>
  name.split(' ').filter(w => w.length > 2).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

const CollegeCard = ({ college }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [imgError, setImgError] = useState(false);

  const gradient = GRADIENTS[(college.name?.charCodeAt(0) || 0) % GRADIENTS.length];
  const initials = getInitials(college.name);
  const typeStyle = TYPE_COLORS[college.type] || { bg: 'bg-gray-100', text: 'text-gray-700' };
  const loc = [college.city, college.state].filter(Boolean).join(', ');
  const showImage = college.image_url && !imgError;

  const goToDetail = () => navigate(`/colleges/${college._id}`);

  const goToEnquiry = (e) => {
    e.stopPropagation();
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    navigate(`/counselling?college=${encodeURIComponent(college.name)}`);
  };

  return (
    <div className="group bg-white rounded-2xl border border-gray-200 hover:border-blue-200 hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col">

      {/* Banner */}
      <div
        onClick={goToDetail}
        className={`relative bg-gradient-to-br ${gradient} h-48 flex items-center justify-center overflow-hidden cursor-pointer`}
      >
        {showImage ? (
          <img
            src={college.image_url}
            alt={college.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="absolute inset-0 opacity-5"
              style={{ backgroundImage: 'repeating-linear-gradient(45deg,#fff 0,#fff 1px,transparent 0,transparent 50%)', backgroundSize: '12px 12px' }} />
            <span className="text-6xl font-black text-white/20 select-none tracking-widest">{initials}</span>
          </div>
        )}

        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />

        {college.ranking && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-white/95 backdrop-blur-sm text-gray-800 text-xs font-bold px-2.5 py-1.5 rounded-full shadow-md">
            <Award className="h-3 w-3 text-yellow-500" />
            #{college.ranking} Rank
          </div>
        )}
        {college.type && (
          <div className={`absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm ${typeStyle.bg} ${typeStyle.text}`}>
            {college.type}
          </div>
        )}
        {college.institution_type && (
          <div className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full">
            {college.institution_type}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">

        <h3 onClick={goToDetail}
          className="text-base font-bold text-gray-900 mb-1 line-clamp-2 leading-snug group-hover:text-blue-900 transition-colors cursor-pointer">
          {college.name}
        </h3>

        {loc && (
          <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-4">
            <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
            <span className="truncate">{loc}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 mb-4">
          {college.rating && (
            <div className="bg-amber-50 rounded-xl p-3 text-center border border-amber-100">
              <div className="flex items-center justify-center gap-1 mb-0.5">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="text-sm font-bold text-gray-900">{college.rating}/5</span>
              </div>
              <p className="text-xs text-gray-500">Rating</p>
            </div>
          )}
          {college.placement_percentage && (
            <div className="bg-green-50 rounded-xl p-3 text-center border border-green-100">
              <div className="flex items-center justify-center gap-1 mb-0.5">
                <TrendingUp className="h-3.5 w-3.5 text-green-600" />
                <span className="text-sm font-bold text-gray-900">{college.placement_percentage}%</span>
              </div>
              <p className="text-xs text-gray-500">Placed</p>
            </div>
          )}
        </div>

        {college.fees_range && (
          <div className="flex items-center gap-2.5 bg-gray-50 rounded-xl px-3.5 py-2.5 mb-4 border border-gray-100">
            <div className="h-7 w-7 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
              <IndianRupee className="h-3.5 w-3.5 text-blue-700" />
            </div>
            <div>
              <p className="text-xs text-gray-400 leading-none mb-0.5">Annual Fees</p>
              <p className="text-sm font-bold text-gray-800">{college.fees_range}</p>
            </div>
          </div>
        )}

        {college.courses_offered?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {college.courses_offered.slice(0, 3).map((c, i) => (
              <span key={i} className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2.5 py-1 rounded-lg font-medium">{c}</span>
            ))}
            {college.courses_offered.length > 3 && (
              <span className="text-xs text-gray-400 py-1 font-medium">+{college.courses_offered.length - 3} more</span>
            )}
          </div>
        )}

        <div className="mt-auto pt-4 border-t border-gray-100 grid grid-cols-2 gap-2.5">
          <button onClick={goToDetail}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border-2 border-blue-800 text-blue-800 text-xs font-bold hover:bg-blue-800 hover:text-white transition-all duration-200 group/btn">
            View Details
            <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </button>
          <button onClick={goToEnquiry}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-blue-900 text-white text-xs font-bold hover:bg-blue-700 active:scale-95 transition-all duration-200 shadow-sm">
            <PhoneCall className="h-3.5 w-3.5" />
            Enquiry Now
          </button>
        </div>

      </div>
    </div>
  );
};

export default CollegeCard;