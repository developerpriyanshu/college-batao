import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap, Phone, Mail, MapPin,
  Instagram, Twitter, Linkedin, Facebook,
} from 'lucide-react';

const WHATSAPP_NUMBER = '917718039345';
const WHATSAPP_MSG = encodeURIComponent('Hi! I need help finding the right college.');

const QUICK_LINKS = [
  { path: '/colleges', label: 'Colleges' },
  { path: '/courses', label: 'Courses' },
  { path: '/exams', label: 'Entrance Exams' },
  { path: '/partners', label: 'Partners' },
  { path: '/counselling', label: 'Free Counselling' },
  { path: '/about', label: 'About Us' },
  { path: '/contact', label: 'Contact' },
];

const POPULAR_EXAMS = [
  'JEE Main', 'JEE Advanced', 'NEET UG', 'CAT',
  'CLAT', 'CUET', 'GATE', 'XAT',
];

const SOCIAL = [
  { href: 'https://instagram.com', Icon: Instagram, label: 'Instagram' },
  { href: 'https://twitter.com', Icon: Twitter, label: 'Twitter' },
  { href: 'https://linkedin.com', Icon: Linkedin, label: 'LinkedIn' },
  { href: 'https://facebook.com', Icon: Facebook, label: 'Facebook' },
];

const WA_ICON = (
  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white flex-shrink-0" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const Footer = memo(() => (
  <footer className="bg-gray-900 text-white">

    {/* ── Main Grid ── */}
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

        {/* Brand */}
        <div className="space-y-5">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="h-7 w-7 text-blue-400" strokeWidth={2} />
            <span className="text-xl tracking-wide">
              <span className="font-semibold">College</span>
              <span className="font-bold text-blue-400">Batao</span>
            </span>
          </Link>

          <p className="text-gray-400 text-sm leading-relaxed">
            India's trusted platform to discover the right college, course, and career path.
          </p>

          {/* Social */}
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wider mb-3">Follow Us</p>
            <div className="flex gap-2">
              {SOCIAL.map(({ href, Icon, label }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="w-9 h-9 bg-gray-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-all duration-200 hover:scale-105">
                  <Icon className="h-4 w-4 text-gray-300" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-semibold text-sm uppercase tracking-wider mb-5 border-b border-gray-700/60 pb-2">
            Quick Links
          </h3>
          <ul className="space-y-2.5">
            {QUICK_LINKS.map(({ path, label }) => (
              <li key={path}>
                <Link to={path}
                  className="text-gray-400 hover:text-blue-400 text-sm flex items-center gap-2 transition-colors">
                  <span className="w-1 h-1 rounded-full bg-gray-600 flex-shrink-0" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Exams */}
        <div>
          <h3 className="font-semibold text-sm uppercase tracking-wider mb-5 border-b border-gray-700/60 pb-2">
            Popular Exams
          </h3>
          <ul className="space-y-2.5">
            {POPULAR_EXAMS.map(exam => (
              <li key={exam}>
                <Link to="/exams"
                  className="text-gray-400 hover:text-blue-400 text-sm flex items-center gap-2 transition-colors">
                  <span className="w-1 h-1 rounded-full bg-gray-600 flex-shrink-0" />
                  {exam}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="font-semibold text-sm uppercase tracking-wider mb-5 border-b border-gray-700/60 pb-2">
            Contact Us
          </h3>
          <div className="space-y-3.5">

            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
              <p className="text-gray-400 text-sm">Mira Road, Thane, Maharashtra</p>
            </div>

            <a href="tel:+917718039345"
              className="flex items-center gap-3 text-gray-400 hover:text-blue-400 text-sm transition-colors">
              <Phone className="h-4 w-4 text-blue-400 flex-shrink-0" />
              +91 7718039345
            </a>

            <a href="mailto:collegebatao137@gmail.com"
              className="flex items-center gap-3 text-gray-400 hover:text-blue-400 text-sm transition-colors break-all">
              <Mail className="h-4 w-4 text-blue-400 flex-shrink-0" />
              collegebatao137@gmail.com
            </a>

            <p className="text-gray-500 text-xs pl-7">Mon – Sat &nbsp;|&nbsp; 9 AM – 7 PM</p>

            <a href={`https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${WHATSAPP_MSG}`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors w-full justify-center mt-1">
              {WA_ICON}
              Chat on WhatsApp
            </a>

          </div>
        </div>

      </div>
    </div>

    {/* ── Bottom Bar ── */}
    <div className="border-t border-gray-800 bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center gap-3">
        <p className="text-gray-500 text-sm">
          © {new Date().getFullYear()} CollegeBatao. All rights reserved.
        </p>
        <div className="flex items-center gap-3">
          <Link to="/privacy-policy" className="text-gray-500 hover:text-blue-400 text-sm transition-colors">
            Privacy Policy
          </Link>
          <span className="text-gray-700">|</span>
          <Link to="/terms-and-conditions" className="text-gray-500 hover:text-blue-400 text-sm transition-colors">
            Terms & Conditions
          </Link>
        </div>
      </div>
    </div>

  </footer>
));

export default Footer;