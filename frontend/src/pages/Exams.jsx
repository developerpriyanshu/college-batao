import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar, Building2, CheckCircle, ArrowRight,
  BookOpen, Clock, Target, MessageCircle, Search
} from 'lucide-react';

const CATEGORY_META = {
  'Engineering': { bg: 'bg-blue-600', text: 'text-blue-700' },
  'Medical': { bg: 'bg-rose-600', text: 'text-rose-700' },
  'Management': { bg: 'bg-emerald-600', text: 'text-emerald-700' },
  'Law': { bg: 'bg-violet-600', text: 'text-violet-700' },
  'Arts & Science': { bg: 'bg-amber-500', text: 'text-amber-700' },
};

const exams = [
  {
    id: 1, name: 'JEE Main', fullName: 'Joint Entrance Examination (Main)',
    category: 'Engineering', conductedBy: 'NTA',
    examDate: 'Jan & April', eligibility: '12th (PCM), 75%',
    mode: 'Online (CBT)', questions: 90, duration: '3 Hours',
    colleges: 'NITs, IIITs, GFTIs'
  },
  {
    id: 2, name: 'JEE Advanced', fullName: 'Joint Entrance Examination (Advanced)',
    category: 'Engineering', conductedBy: 'IITs',
    examDate: 'May / June', eligibility: 'JEE Main Qualified',
    mode: 'Online (CBT)', questions: 54, duration: '6 Hours',
    colleges: '23 IITs'
  },
  {
    id: 3, name: 'NEET UG', fullName: 'National Eligibility cum Entrance Test',
    category: 'Medical', conductedBy: 'NTA',
    examDate: 'May', eligibility: '12th (PCB), 17+ Age',
    mode: 'Pen & Paper', questions: 200, duration: '3h 20m',
    colleges: '700+ Medical Colleges'
  },
  {
    id: 4, name: 'CAT', fullName: 'Common Admission Test',
    category: 'Management', conductedBy: 'IIMs',
    examDate: 'November', eligibility: "Graduation (50%)",
    mode: 'Online (CBT)', questions: 66, duration: '2 Hours',
    colleges: '20 IIMs + Top B-Schools'
  },
  {
    id: 5, name: 'CLAT', fullName: 'Common Law Admission Test',
    category: 'Law', conductedBy: 'NLUs',
    examDate: 'December', eligibility: '12th Any Stream',
    mode: 'Offline', questions: 120, duration: '2 Hours',
    colleges: '22 NLUs'
  },
  {
    id: 6, name: 'CUET', fullName: 'Common University Entrance Test',
    category: 'Arts & Science', conductedBy: 'NTA',
    examDate: 'May / June', eligibility: '12th Any Stream',
    mode: 'Online (CBT)', questions: 200, duration: '3 Hours',
    colleges: '250+ Universities'
  }
];

const ExamCard = ({ exam }) => {
  const meta = CATEGORY_META[exam.category] || CATEGORY_META['Engineering'];
  const WHATSAPP_NUMBER = "7718039345";

  const handleWhatsApp = () => {
    const message = `Hi, I'm interested in the ${exam.name} exam. Can you help me with the application process?`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleSearchSyllabus = () => {
    const query = `${exam.name} ${new Date().getFullYear()} official syllabus exam pattern pdf`;
    window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank');
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 hover:border-blue-100 shadow-sm transition-all duration-300 flex flex-col overflow-hidden group">
      {/* Sleek Minimal Header */}
      <div className={`${meta.bg} h-14 p-4 flex items-center justify-between`}>
        <div className="bg-white/10 backdrop-blur-md p-2 rounded-lg border border-white/10">
          <BookOpen className="h-4 w-4 text-white" />
        </div>
        <span className="text-[10px] font-medium uppercase text-white tracking-widest bg-black/5 px-2.5 py-1 rounded">
          {exam.category}
        </span>
      </div>

      <div className="p-6 flex flex-col flex-1">
        {/* Simple Font Title */}
        <h3 className="text-xl font-semibold text-gray-900 mb-1">{exam.name}</h3>
        <p className="text-[11px] text-gray-400 font-medium mb-6 uppercase tracking-tight">{exam.fullName}</p>

        {/* Info Grid */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          {[
            { label: 'Time', value: exam.duration },
            { label: 'Ques.', value: exam.questions },
            { label: 'Date', value: exam.examDate },
          ].map((item) => (
            <div key={item.label} className="bg-gray-50/50 rounded-xl py-2 px-1 text-center border border-gray-100/50">
              <p className="text-[9px] text-gray-400 uppercase font-medium mb-0.5">{item.label}</p>
              <p className="text-[11px] font-semibold text-gray-700">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Simple Details List */}
        <div className="space-y-3.5 mb-8">
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <Building2 className="h-4 w-4 text-gray-300" />
            <span>Conducted by <span className="text-gray-900 font-medium">{exam.conductedBy}</span></span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <CheckCircle className="h-4 w-4 text-gray-300" />
            <span className="truncate">{exam.eligibility}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-auto space-y-2.5">
          <button
            onClick={handleSearchSyllabus}
            className="w-full flex items-center justify-center gap-2 py-3 bg-gray-50 text-gray-700 rounded-xl text-xs font-medium hover:bg-blue-50 hover:text-blue-600 transition-all border border-gray-100 hover:border-blue-200"
          >
            <Search className="h-3.5 w-3.5" /> Check Official Syllabus
          </button>

          <button
            onClick={handleWhatsApp}
            className="w-full flex items-center justify-center gap-2 py-3 bg-[#25D366] text-white rounded-xl text-xs font-semibold hover:bg-[#1fb355] transition-all shadow-md shadow-green-100"
          >
            <MessageCircle className="h-4 w-4 fill-current" /> Consult Expert
          </button>
        </div>
      </div>
    </div>
  );
};

const Exams = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = activeCategory === 'All' ? exams : exams.filter(e => e.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#FBFBFC]">
      {/* Minimal Hero */}
      <section className="bg-[#0F172A] py-20 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-semibold text-white mb-4">Exam Guide 2026</h1>
          <p className="text-gray-400 text-lg font-light max-w-xl mx-auto">Detailed information on upcoming entrance examinations.</p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Simple Pill Filters */}
        <div className="flex items-center gap-2 mb-12 overflow-x-auto pb-2 scrollbar-hide justify-center md:justify-start">
          {['All', 'Engineering', 'Medical', 'Management', 'Law', 'Arts & Science'].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2 rounded-full text-xs font-medium transition-all whitespace-nowrap border ${activeCategory === cat
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-gray-500 border-gray-100 hover:border-gray-300'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map(exam => <ExamCard key={exam.id} exam={exam} />)}
        </div>
      </main>

      {/* Simplified Footer CTA */}
      <section className="max-w-5xl mx-auto px-4 pb-20">
        <div className="bg-white border border-gray-100 rounded-[2.5rem] p-12 text-center shadow-sm">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Need a personalized strategy?</h2>
          <p className="text-gray-500 mb-8 font-light">Connect with our counselors to build your exam roadmap.</p>
          <button
            onClick={() => navigate('/counselling')}
            className="bg-blue-600 text-white px-10 py-3.5 rounded-2xl font-medium hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center gap-2 mx-auto"
          >
            Get Free Counselling <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
};

export default Exams;