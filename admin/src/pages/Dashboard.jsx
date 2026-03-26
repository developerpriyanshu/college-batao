import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    GraduationCap, Building2, Phone, MessageSquare,
    ArrowRight, ExternalLink, Plus
} from 'lucide-react';
import Header from '../components/Header';
import api from '../lib/api';

const StatCard = ({ icon: Icon, label, value, sub, color, onClick }) => (
    <div
        onClick={onClick}
        className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200 cursor-pointer group"
    >
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
                <p className="text-3xl font-bold text-gray-900">{value}</p>
                {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} group-hover:scale-110 transition-transform duration-200`}>
                <Icon className="h-6 w-6 text-white" />
            </div>
        </div>
        <div className="flex items-center gap-1 mt-4 text-xs font-semibold text-gray-400 group-hover:text-blue-600 transition-colors">
            <span>View all</span>
            <ArrowRight className="h-3 w-3" />
        </div>
    </div>
);

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        colleges: 0, partners: 0, leads: 0, messages: 0,
        newLeads: 0, unreadMessages: 0
    });
    const [recentLeads, setRecentLeads] = useState([]);
    const [recentMessages, setRecentMessages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [colleges, partners, leads, messages] = await Promise.all([
                    api.get('/api/colleges?limit=1'),
                    api.get('/api/partners?limit=1'),
                    api.get('/api/admin/leads?limit=5'),
                    api.get('/api/admin/messages?limit=5'),
                ]);
                setStats({
                    colleges: colleges.data.total || 0,
                    partners: partners.data.total || 0,
                    leads: leads.data.total || 0,
                    messages: messages.data.total || 0,
                    newLeads: leads.data.results?.filter(l => l.status === 'new').length || 0,
                    unreadMessages: messages.data.results?.filter(m => m.status === 'unread').length || 0,
                });
                setRecentLeads(leads.data.results || []);
                setRecentMessages(messages.data.results || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const STAT_CARDS = [
        { icon: GraduationCap, label: 'Total Colleges', value: stats.colleges.toLocaleString(), sub: 'In database', color: 'bg-blue-600', path: '/colleges' },
        { icon: Building2, label: 'Partner Colleges', value: stats.partners, sub: 'Active partners', color: 'bg-teal-600', path: '/partners' },
        { icon: Phone, label: 'Counselling Leads', value: stats.leads, sub: `${stats.newLeads} new`, color: 'bg-orange-500', path: '/leads' },
        { icon: MessageSquare, label: 'Messages', value: stats.messages, sub: `${stats.unreadMessages} unread`, color: 'bg-purple-600', path: '/messages' },
    ];

    return (
        <div className="flex flex-col flex-1">
            <Header title="Dashboard" />

            <main className="flex-1 p-6 space-y-6">

                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {STAT_CARDS.map(({ icon, label, value, sub, color, path }) => (
                        <StatCard
                            key={label}
                            icon={icon} label={label} value={value} sub={sub} color={color}
                            onClick={() => navigate(path)}
                        />
                    ))}
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                        { label: 'Add College', icon: Plus, path: '/colleges/new', color: 'text-blue-600 bg-blue-50 hover:bg-blue-100' },
                        { label: 'Add Partner', icon: Plus, path: '/partners/new', color: 'text-teal-600 bg-teal-50 hover:bg-teal-100' },
                        { label: 'View Leads', icon: Phone, path: '/leads', color: 'text-orange-600 bg-orange-50 hover:bg-orange-100' },
                        { label: 'View Messages', icon: MessageSquare, path: '/messages', color: 'text-purple-600 bg-purple-50 hover:bg-purple-100' },
                    ].map(({ label, icon: Icon, path, color }) => (
                        <button
                            key={label}
                            onClick={() => navigate(path)}
                            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${color}`}
                        >
                            <Icon className="h-4 w-4" />
                            {label}
                        </button>
                    ))}
                </div>

                {/* Recent Tables */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Recent Leads */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="font-bold text-gray-900">Recent Counselling Leads</h3>
                            <div className="flex items-center gap-2">
                                <span className="text-xs bg-orange-100 text-orange-600 font-semibold px-2.5 py-1 rounded-full">
                                    {stats.newLeads} New
                                </span>
                                <button
                                    onClick={() => navigate('/leads')}
                                    className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
                                >
                                    View all <ExternalLink className="h-3 w-3" />
                                </button>
                            </div>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {recentLeads.length === 0 ? (
                                <p className="text-gray-400 text-sm text-center py-8">No leads yet</p>
                            ) : recentLeads.map((lead) => (
                                <div
                                    key={lead._id}
                                    onClick={() => navigate('/leads')}
                                    className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors"
                                >
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">{lead.name}</p>
                                        <p className="text-xs text-gray-500">{lead.courseInterest} · {lead.phone}</p>
                                    </div>
                                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${lead.status === 'new' ? 'bg-green-100 text-green-700' :
                                            lead.status === 'contacted' ? 'bg-blue-100 text-blue-700' :
                                                'bg-gray-100 text-gray-600'
                                        }`}>
                                        {lead.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent Messages */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="font-bold text-gray-900">Recent Messages</h3>
                            <div className="flex items-center gap-2">
                                <span className="text-xs bg-purple-100 text-purple-600 font-semibold px-2.5 py-1 rounded-full">
                                    {stats.unreadMessages} Unread
                                </span>
                                <button
                                    onClick={() => navigate('/messages')}
                                    className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
                                >
                                    View all <ExternalLink className="h-3 w-3" />
                                </button>
                            </div>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {recentMessages.length === 0 ? (
                                <p className="text-gray-400 text-sm text-center py-8">No messages yet</p>
                            ) : recentMessages.map((msg) => (
                                <div
                                    key={msg._id}
                                    onClick={() => navigate('/messages')}
                                    className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors"
                                >
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-gray-900">{msg.name}</p>
                                        <p className="text-xs text-gray-500 truncate">{msg.subject}</p>
                                    </div>
                                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ml-3 flex-shrink-0 ${msg.status === 'unread' ? 'bg-red-100 text-red-600' :
                                            msg.status === 'read' ? 'bg-blue-100 text-blue-600' :
                                                'bg-green-100 text-green-600'
                                        }`}>
                                        {msg.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
};

export default Dashboard;