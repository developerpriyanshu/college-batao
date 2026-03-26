import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen, Clock, GraduationCap, ArrowRight,
  CheckCircle, Users, Briefcase, Award, Layers
} from 'lucide-react';

const UG_COURSES = [
  {
    id: 1, name: 'B.Tech', fullName: 'Bachelor of Technology',
    duration: '4 Years', eligibility: '10+2 PCM + JEE Main/Advanced',
    avgSalary: '₹6–18 LPA', careers: ['Software Engineer', 'Data Scientist', 'Product Manager', 'Research Engineer'],
    description: 'India\'s most sought-after engineering degree. Opens doors to IITs, NITs, and top private colleges.',
    streams: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Chemical', 'Aerospace'],
    color: 'blue', exam: 'JEE Main / Advanced',
    collegeType: 'Engineering',
  },
  {
    id: 2, name: 'MBBS', fullName: 'Bachelor of Medicine & Surgery',
    duration: '5.5 Years', eligibility: '10+2 PCB + NEET UG',
    avgSalary: '₹8–25 LPA', careers: ['Doctor', 'Surgeon', 'Specialist', 'Medical Researcher'],
    description: 'The foundation of a medical career. One of the most respected and rewarding degrees in India.',
    streams: ['General Medicine', 'Surgery', 'Pediatrics', 'Gynecology', 'Psychiatry'],
    color: 'rose', exam: 'NEET UG',
    collegeType: 'Medical',
  },
  {
    id: 3, name: 'BBA', fullName: 'Bachelor of Business Administration',
    duration: '3 Years', eligibility: '10+2 any stream',
    avgSalary: '₹3–8 LPA', careers: ['Business Analyst', 'Marketing Manager', 'Entrepreneur', 'HR Manager'],
    description: 'Build strong business foundations. Perfect launchpad for MBA and corporate careers.',
    streams: ['Finance', 'Marketing', 'HR', 'International Business', 'Entrepreneurship'],
    color: 'emerald', exam: 'IPMAT / SET / DU JAT',
    collegeType: 'Management',
  },
  {
    id: 4, name: 'BA LLB', fullName: 'Bachelor of Arts & Law',
    duration: '5 Years', eligibility: '10+2 any stream + CLAT',
    avgSalary: '₹5–20 LPA', careers: ['Advocate', 'Corporate Lawyer', 'Judge', 'Legal Consultant'],
    description: 'Integrated law degree combining arts with legal expertise. Opens doors to NLUs and top law firms.',
    streams: ['Criminal Law', 'Corporate Law', 'Constitutional Law', 'International Law'],
    color: 'violet', exam: 'CLAT / AILET / LSAT',
    collegeType: 'Law',
  },
  {
    id: 5, name: 'B.Sc', fullName: 'Bachelor of Science',
    duration: '3 Years', eligibility: '10+2 with Science',
    avgSalary: '₹3–10 LPA', careers: ['Data Analyst', 'Research Scientist', 'Lab Technician', 'Science Teacher'],
    description: 'Strong foundation in pure and applied sciences. Gateway to research, IT, and academia.',
    streams: ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'Data Science', 'Biotechnology'],
    color: 'cyan', exam: 'CUET / University Entrance',
    collegeType: 'Arts & Science',
  },
  {
    id: 6, name: 'B.Com', fullName: 'Bachelor of Commerce',
    duration: '3 Years', eligibility: '10+2 any stream',
    avgSalary: '₹3–8 LPA', careers: ['CA', 'Accountant', 'Finance Analyst', 'Tax Consultant'],
    description: 'Core commerce degree. Foundation for CA, CS, CMA, and finance careers.',
    streams: ['Accounting', 'Finance', 'Taxation', 'Banking', 'Economics', 'Business Law'],
    color: 'amber', exam: 'CUET / University Entrance',
    collegeType: 'Arts & Science',
  },
];

const PG_COURSES = [
  {
    id: 7, name: 'MBA', fullName: 'Master of Business Administration',
    duration: '2 Years', eligibility: "Bachelor's + CAT/XAT/GMAT",
    avgSalary: '₹12–40 LPA', careers: ['CEO/COO', 'Consultant', 'Investment Banker', 'Product Manager'],
    description: 'The gold standard of management education. IIM graduates command the highest salaries in India.',
    streams: ['Finance', 'Marketing', 'Operations', 'HR', 'Business Analytics', 'Strategy'],
    color: 'blue', exam: 'CAT / XAT / GMAT',
    collegeType: 'Management',
  },
  {
    id: 8, name: 'M.Tech', fullName: 'Master of Technology',
    duration: '2 Years', eligibility: 'B.Tech/B.E + GATE',
    avgSalary: '₹8–22 LPA', careers: ['Senior Engineer', 'R&D Scientist', 'PSU Officer', 'Professor'],
    description: 'Advanced technical specialization. GATE score also opens doors to high-paying PSU jobs.',
    streams: ['AI & ML', 'VLSI Design', 'Robotics', 'Data Science', 'Cyber Security', 'IoT'],
    color: 'indigo', exam: 'GATE',
    collegeType: 'Engineering',
  },
  {
    id: 9, name: 'MD / MS', fullName: 'Doctor of Medicine / Master of Surgery',
    duration: '3 Years', eligibility: 'MBBS + NEET PG',
    avgSalary: '₹15–50 LPA', careers: ['Specialist Doctor', 'Surgeon', 'Consultant', 'Medical Director'],
    description: 'Specialize in your chosen field of medicine. High demand, exceptional earning potential.',
    streams: ['Cardiology', 'Orthopedics', 'Neurology', 'Dermatology', 'Radiology', 'Oncology'],
    color: 'rose', exam: 'NEET PG',
    collegeType: 'Medical',
  },
  {
    id: 10, name: 'LLM', fullName: 'Master of Laws',
    duration: '1–2 Years', eligibility: 'LLB / BA LLB',
    avgSalary: '₹8–30 LPA', careers: ['Senior Advocate', 'Legal Advisor', 'International Lawyer', 'Judge'],
    description: 'Advanced legal specialization. Opens doors to international law firms and academia.',
    streams: ['Corporate Law', 'International Law', 'Human Rights', 'IP Law', 'Environmental Law'],
    color: 'violet', exam: 'University Entrance / CLAT PG',
    collegeType: 'Law',
  },
  {
    id: 11, name: 'MCA', fullName: 'Master of Computer Applications',
    duration: '2 Years', eligibility: "Bachelor's with Mathematics",
    avgSalary: '₹6–18 LPA', careers: ['Software Developer', 'System Architect', 'Cloud Engineer', 'AI Engineer'],
    description: 'Comprehensive computer science master\'s degree. Strong industry demand, excellent placements.',
    streams: ['Software Engineering', 'Data Science', 'Cyber Security', 'Cloud Computing', 'AI & ML'],
    color: 'cyan', exam: 'NIMCET / University Entrance',
    collegeType: 'Engineering',
  },
  {
    id: 12, name: 'M.Sc', fullName: 'Master of Science',
    duration: '2 Years', eligibility: 'B.Sc in relevant subject',
    avgSalary: '₹5–15 LPA', careers: ['Research Scientist', 'Data Analyst', 'Lab Director', 'Professor'],
    description: 'Deep dive into science disciplines. Gateway to research institutions and PhDs.',
    streams: ['Physics', 'Chemistry', 'Mathematics', 'Biotechnology', 'Data Science', 'Environmental Science'],
    color: 'teal', exam: 'CUET PG / IIT JAM',
    collegeType: 'Arts & Science',
  },
];

const COLOR_MAP = {
  blue: { bg: 'bg-blue-600', light: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
  rose: { bg: 'bg-rose-600', light: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', dot: 'bg-rose-500' },
  emerald: { bg: 'bg-emerald-600', light: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' },
  violet: { bg: 'bg-violet-600', light: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200', dot: 'bg-violet-500' },
  cyan: { bg: 'bg-cyan-600', light: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200', dot: 'bg-cyan-500' },
  amber: { bg: 'bg-amber-500', light: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
  indigo: { bg: 'bg-indigo-600', light: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', dot: 'bg-indigo-500' },
  teal: { bg: 'bg-teal-600', light: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', dot: 'bg-teal-500' },
};

// ── Course Card ────────────────────────────────────────────────
const CourseCard = ({ course }) => {
  const navigate = useNavigate();
  const c = COLOR_MAP[course.color] || COLOR_MAP.blue;

  const handleClick = () => {
    if (course.collegeType) {
      navigate(`/colleges?type=${encodeURIComponent(course.collegeType)}`);
    } else {
      navigate('/colleges');
    }
  };

  const handleViewColleges = (e) => {
    e.stopPropagation();
    handleClick();
  };

  return (
    <div
      onClick={handleClick}
      className="bg-white rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group cursor-pointer hover:-translate-y-0.5"
    >
      <div className={`h-1.5 ${c.bg}`} />
      <div className="p-6 flex flex-col flex-1">

        {/* Header */}
        <div className="flex items-start gap-4 mb-5">
          <div className={`h-14 w-14 rounded-2xl ${c.light} flex items-center justify-center flex-shrink-0`}>
            <span className={`text-xl font-black ${c.text}`}>{course.name.slice(0, 2)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-black text-gray-900 leading-tight group-hover:text-blue-900 transition-colors">{course.name}</h3>
            <p className={`text-sm font-semibold ${c.text} mt-0.5`}>{course.fullName}</p>
          </div>
        </div>

        <p className="text-sm text-gray-600 leading-relaxed mb-5">{course.description}</p>

        {/* Key stats */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {[
            { icon: Clock, label: 'Duration', value: course.duration },
            { icon: Award, label: 'Avg Salary', value: course.avgSalary },
            { icon: CheckCircle, label: 'Eligibility', value: course.eligibility },
            { icon: BookOpen, label: 'Entrance', value: course.exam },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <div className="flex items-center gap-1.5 mb-1">
                <Icon className="h-3.5 w-3.5 text-gray-400" />
                <span className="text-xs text-gray-400 font-medium">{label}</span>
              </div>
              <p className="text-xs font-bold text-gray-800 leading-snug">{value}</p>
            </div>
          ))}
        </div>

        {/* Career paths */}
        <div className="mb-5">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5" /> Career Paths
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {course.careers.map((career, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <div className={`h-1.5 w-1.5 rounded-full ${c.dot} flex-shrink-0`} />
                <span className="text-xs text-gray-700 font-medium">{career}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Specialisations */}
        <div className="mb-5">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" /> Specialisations
          </p>
          <div className="flex flex-wrap gap-1.5">
            {course.streams.slice(0, 4).map((s, i) => (
              <span key={i} className={`text-xs px-2.5 py-1 rounded-lg font-medium ${c.light} ${c.text} border ${c.border}`}>
                {s}
              </span>
            ))}
            {course.streams.length > 4 && (
              <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-gray-100 text-gray-500">
                +{course.streams.length - 4} more
              </span>
            )}
          </div>
        </div>

        {/* CTAs */}
        <div className="mt-auto pt-4 border-t border-gray-100 flex gap-2">
          <button
            onClick={handleViewColleges}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl ${c.bg} text-white text-sm font-bold hover:opacity-90 transition-opacity`}
          >
            View Colleges <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); navigate('/counselling'); }}
            className="px-3 py-2.5 rounded-xl border-2 border-gray-200 hover:border-blue-300 text-gray-600 hover:text-blue-700 transition-colors"
            title="Get Counselling"
          >
            <GraduationCap className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main Page ──────────────────────────────────────────────────
const Courses = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('ug');
  const [activeFilter, setActiveFilter] = useState('All');

  const allCourses = activeTab === 'ug' ? UG_COURSES : PG_COURSES;

  // Get unique college types for filter
  const filters = ['All', ...new Set(allCourses.map(c => c.collegeType))];

  const filteredCourses = activeFilter === 'All'
    ? allCourses
    : allCourses.filter(c => c.collegeType === activeFilter);

  const tabs = [
    { id: 'ug', label: 'UG Courses', sub: 'Undergraduate', count: UG_COURSES.length },
    { id: 'pg', label: 'PG Courses', sub: 'Postgraduate', count: PG_COURSES.length },
  ];

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-900 py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #818cf8 0%, transparent 50%), radial-gradient(circle at 20% 80%, #34d399 0%, transparent 50%)' }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-5">
            <GraduationCap className="h-4 w-4 text-blue-300" />
            <span className="text-blue-100 text-sm font-medium">12 Courses · UG & PG Programs</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight">
            Find Your <span className="text-blue-300">Perfect Course</span>
          </h1>
          <p className="text-blue-100 text-lg max-w-2xl mx-auto leading-relaxed mb-10">
            Detailed breakdown of India's top undergraduate and postgraduate programs — duration, eligibility, exams, salary, and career paths.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { icon: BookOpen, value: '12', label: 'Major Courses' },
              { icon: Briefcase, value: '40+', label: 'Career Paths' },
              { icon: Users, value: '50K+', label: 'Students Guided' },
              { icon: Award, value: 'Free', label: 'Counselling' },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 text-center">
                <Icon className="h-5 w-5 text-blue-300 mx-auto mb-2" />
                <p className="text-2xl font-black text-white">{value}</p>
                <p className="text-blue-200 text-xs mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="bg-white border-b sticky top-16 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 py-3">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => { setActiveTab(tab.id); setActiveFilter('All'); }}
                className={`flex items-center gap-3 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 ${activeTab === tab.id
                  ? 'bg-blue-900 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'}`}>
                <div className="text-left">
                  <div className="font-bold">{tab.label}</div>
                  <div className={`text-xs ${activeTab === tab.id ? 'text-blue-200' : 'text-gray-400'}`}>
                    {tab.sub} · {tab.count} programs
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Filter + Results */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Filter chips */}
          <div className="flex flex-wrap gap-2 mb-8">
            {filters.map(filter => (
              <button key={filter} onClick={() => setActiveFilter(filter)}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all ${activeFilter === filter
                  ? 'bg-blue-900 text-white border-blue-900'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:text-blue-700'}`}>
                {filter}
              </button>
            ))}
          </div>

          {/* Header row */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {activeTab === 'ug' ? 'Undergraduate Programs' : 'Postgraduate Programs'}
                {activeFilter !== 'All' && ` — ${activeFilter}`}
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">{filteredCourses.length} programs · Click a course to explore colleges</p>
            </div>

            {/* All Colleges Button */}
            <button
              onClick={() => navigate('/colleges')}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-900 hover:bg-blue-800 text-white text-sm font-bold rounded-xl transition-colors shadow-sm"
            >
              All Colleges <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map(course => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>

          {/* Empty */}
          {filteredCourses.length === 0 && (
            <div className="text-center py-16">
              <BookOpen className="h-12 w-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500">No courses found for this filter.</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-white border-t border-gray-100">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-gradient-to-br from-blue-950 to-indigo-900 rounded-3xl p-10 text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: 'radial-gradient(circle at 30% 70%, #818cf8 0%, transparent 60%)' }} />
            <div className="relative">
              <h2 className="text-3xl font-black mb-3">Not Sure Which Course is Right for You?</h2>
              <p className="text-blue-200 text-lg mb-8 max-w-xl mx-auto">
                Our counsellors will assess your interests, marks, and goals to recommend the best-fit course and college.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <button onClick={() => navigate('/counselling')}
                  className="inline-flex items-center gap-2 bg-white text-blue-900 font-bold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-colors shadow-lg">
                  Get Free Counselling <ArrowRight className="h-4 w-4" />
                </button>
                <button onClick={() => navigate('/colleges')}
                  className="inline-flex items-center gap-2 bg-white/10 border border-white/30 text-white font-bold px-8 py-3.5 rounded-xl hover:bg-white/20 transition-colors">
                  Browse All Colleges <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Courses;