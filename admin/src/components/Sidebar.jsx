import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    GraduationCap,
    Building2,
    MessageSquare,
    Phone,
    LogOut,
    Star
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.png';

const NAV = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/colleges', icon: GraduationCap, label: 'Colleges' },
    { to: '/partners', icon: Building2, label: 'Partners' },
    { to: '/leads', icon: Phone, label: 'Counselling Leads' },
    { to: '/messages', icon: MessageSquare, label: 'Contact Messages' },
    { to: '/testimonials', icon: Star, label: 'Testimonials' },
];

const Sidebar = () => {
    const { admin, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <aside className="w-64 min-h-screen bg-gray-900 flex flex-col fixed left-0 top-0 z-40">

            {/* ───────── LOGO ───────── */}
            <div className="px-6 py-5 border-b border-gray-800">
                <div className="flex items-center gap-3">

                    {/* logo.png — only icon portion shown, text part cropped out */}
                    <div
                        className="flex-shrink-0"
                        style={{
                            width: '44px',
                            height: '44px',
                            backgroundImage: `url(${logo})`,
                            backgroundSize: 'auto 44px',
                            backgroundRepeat: 'no-repeat',
                            backgroundPosition: 'left center',
                        }}
                    />

                    {/* Text beside the icon */}
                    <div className="leading-tight">
                        <h1 className="text-white font-semibold text-base">
                            CollegeBatao
                        </h1>
                        <p className="text-gray-400 text-xs tracking-wide">
                            Admin Panel
                        </p>
                    </div>

                </div>
            </div>

            {/* ───────── NAVIGATION ───────── */}
            <nav className="flex-1 px-3 py-4 space-y-1">
                {NAV.map(({ to, icon: Icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                                isActive
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                            }`
                        }
                    >
                        <Icon className="h-4 w-4" />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* ───────── USER SECTION ───────── */}
            <div className="px-4 py-4 border-t border-gray-800">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                        <span className="text-white text-xs font-bold">
                            {admin?.name?.[0]?.toUpperCase() || 'A'}
                        </span>
                    </div>

                    <div className="min-w-0">
                        <p className="text-white text-sm font-medium truncate">
                            {admin?.name}
                        </p>
                        <p className="text-gray-500 text-xs truncate">
                            {admin?.email}
                        </p>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg text-sm transition-colors"
                >
                    <LogOut className="h-4 w-4" />
                    Logout
                </button>
            </div>

        </aside>
    );
};

export default Sidebar;