import React from 'react';
import { Target, Eye, CheckCircle2, Award, Users, ShieldCheck, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const About = () => {
  const navigate = useNavigate();

  const stats = [
    { label: 'Years of Experience', value: '10+', icon: Award },
    { label: 'Students Guided', value: '10k+', icon: Users },
    { label: 'Trusted Colleges', value: '500+', icon: ShieldCheck },
    { label: 'Success Rate', value: '98%', icon: Zap },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* --- Minimal Hero Section --- */}
      <section className="bg-[#0F172A] py-24 text-center relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <h1 className="text-4xl md:text-6xl font-semibold text-white mb-6 tracking-tight">
            Our Story. Our <span className="text-blue-500">Mission.</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto font-light leading-relaxed">
            Helping students navigate the complex world of higher education with clarity, data, and honest counseling.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white to-transparent"></div>
      </section>

      {/* --- Stats Section (Fills the gap) --- */}
      <section className="max-w-6xl mx-auto px-4 -mt-12 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white p-8 rounded-[2rem] shadow-xl shadow-gray-100 border border-gray-50 text-center transition-transform hover:-translate-y-1">
              <stat.icon className="h-6 w-6 text-blue-600 mx-auto mb-4" />
              <p className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* --- Main Content Section --- */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4">
          <div className="space-y-8 text-gray-600 leading-relaxed text-lg font-light">
            <p>
              <strong className="font-semibold text-gray-900">College Batao</strong> is a trusted admission consultancy and an advanced digital portal designed to help students discover the best colleges and universities suited to their goals.
            </p>
            <p>
              With over a decade of experience, we have successfully bridged the gap between academic dreams and reality. Our strength lies in combining human empathy with data-driven insights, ensuring that every decision made is confident and informed.
            </p>
            <p>
              We don't just process admissions; we map career trajectories. From shortlisting institutions to navigating entrance exams, we stand by our students at every single step of their journey.
            </p>
          </div>
        </div>
      </section>

      {/* --- Mission & Vision (New Side-by-Side Clean Layout) --- */}
      <section className="py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-8">
          {/* Mission */}
          <div className="bg-white p-10 rounded-[3rem] border border-gray-100">
            <div className="bg-blue-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-8">
              <Target className="h-7 w-7 text-blue-600" />
            </div>
            <h2 className="text-3xl font-semibold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-gray-500 mb-8 font-light leading-relaxed">
              To simplify higher education decisions by providing transparent, reliable, and personalized admission guidance.
            </p>
            <ul className="space-y-4">
              {[
                'Identify right colleges based on merit & interest',
                'Bridge the gap with student-first counseling',
                'Ensure no student misses an opportunity'
              ].map((point, i) => (
                <li key={i} className="flex items-center gap-3 text-gray-700 text-sm font-medium">
                  <CheckCircle2 className="h-5 w-5 text-green-500" /> {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Vision */}
          <div className="bg-white p-10 rounded-[3rem] border border-gray-100">
            <div className="bg-purple-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-8">
              <Eye className="h-7 w-7 text-purple-600" />
            </div>
            <h2 className="text-3xl font-semibold text-gray-900 mb-4">Our Vision</h2>
            <p className="text-gray-500 mb-8 font-light leading-relaxed">
              To become India's most trusted education platform, empowering students from every background to access quality education.
            </p>
            <ul className="space-y-4">
              {[
                'Clarity over confusion for every student',
                'Seamless digital ecosystem for searches',
                'Setting new standards of transparency'
              ].map((point, i) => (
                <li key={i} className="flex items-center gap-3 text-gray-700 text-sm font-medium">
                  <CheckCircle2 className="h-5 w-5 text-blue-500" /> {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* --- Closing & CTA --- */}
      <section className="py-24 text-center px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-semibold text-gray-900 mb-8 tracking-tight">
            Because the right guidance can <span className="text-blue-600">change a life.</span>
          </h2>
          <button
            onClick={() => navigate('/counselling')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-2xl font-bold text-lg shadow-xl shadow-blue-100 transition-all hover:scale-105"
          >
            Get Free Counselling Today
          </button>
        </div>
      </section>
    </div>
  );
};

export default About;