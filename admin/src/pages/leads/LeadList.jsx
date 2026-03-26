import React, { useState, useEffect, useCallback } from 'react';
import { Phone, Mail, Trash2, Loader2, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import Header from '../../components/Header';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
    new: 'bg-green-100 text-green-700',
    contacted: 'bg-blue-100 text-blue-700',
    closed: 'bg-gray-100 text-gray-600',
};

const COURSE_COLORS = {
    engineering: 'bg-blue-50 text-blue-700',
    medical: 'bg-red-50 text-red-700',
    management: 'bg-green-50 text-green-700',
    law: 'bg-purple-50 text-purple-700',
    arts: 'bg-amber-50 text-amber-700',
    science: 'bg-teal-50 text-teal-700',
    other: 'bg-gray-50 text-gray-600',
};

const LeadsList = () => {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [statusFilter, setStatusFilter] = useState('');
    const [updating, setUpdating] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [expanded, setExpanded] = useState(null);
    const LIMIT = 15;

    const fetchLeads = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page, limit: LIMIT };
            if (statusFilter) params.status = statusFilter;
            const { data } = await api.get('/api/admin/leads', { params });
            if (data.success) {
                setLeads(data.results);
                setTotal(data.total);
                setTotalPages(data.pages);
            }
        } catch { toast.error('Failed to load leads'); }
        finally { setLoading(false); }
    }, [page, statusFilter]);

    useEffect(() => { fetchLeads(); }, [fetchLeads]);

    const updateStatus = async (id, status) => {
        setUpdating(id);
        try {
            await api.put(`/api/admin/leads/${id}`, { status });
            toast.success('Status updated');
            fetchLeads();
        } catch { toast.error('Failed to update'); }
        finally { setUpdating(null); }
    };

    const deleteLead = async (id) => {
        if (!window.confirm('Delete this lead?')) return;
        setDeleting(id);
        try {
            await api.delete(`/api/admin/leads/${id}`);
            toast.success('Lead deleted');
            fetchLeads();
        } catch { toast.error('Failed to delete'); }
        finally { setDeleting(null); }
    };

    const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    return (
        <div className="flex flex-col flex-1">
            <Header title="Counselling Leads" />
            <main className="flex-1 p-6">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

                    {/* Toolbar */}
                    <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Filter className="h-4 w-4 text-gray-400" />
                            <div className="flex gap-2">
                                {['', 'new', 'contacted', 'closed'].map(s => (
                                    <button
                                        key={s}
                                        onClick={() => { setStatusFilter(s); setPage(1); }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${statusFilter === s
                                                ? 'bg-blue-900 text-white'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                    >
                                        {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <p className="text-sm text-gray-500">{total} total leads</p>
                    </div>

                    {/* Table */}
                    {loading ? (
                        <div className="flex items-center justify-center py-16">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                        </div>
                    ) : leads.length === 0 ? (
                        <div className="text-center py-16 text-gray-400">No leads found</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">#</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Student</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Interest</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {leads.map((lead, i) => (
                                        <React.Fragment key={lead._id}>
                                            <tr
                                                className="hover:bg-gray-50 cursor-pointer transition-colors"
                                                onClick={() => setExpanded(expanded === lead._id ? null : lead._id)}
                                            >
                                                <td className="px-6 py-4 text-sm text-gray-400">{(page - 1) * LIMIT + i + 1}</td>
                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-semibold text-gray-900">{lead.name}</p>
                                                    <div className="flex items-center gap-3 mt-0.5">
                                                        <a
                                                            href={`tel:${lead.phone}`}
                                                            onClick={e => e.stopPropagation()}
                                                            className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600"
                                                        >
                                                            <Phone className="h-3 w-3" /> {lead.phone}
                                                        </a>
                                                        <a
                                                            href={`mailto:${lead.email}`}
                                                            onClick={e => e.stopPropagation()}
                                                            className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600"
                                                        >
                                                            <Mail className="h-3 w-3" /> {lead.email}
                                                        </a>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${COURSE_COLORS[lead.courseInterest] || 'bg-gray-50 text-gray-600'
                                                        }`}>
                                                        {lead.courseInterest}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <select
                                                        value={lead.status}
                                                        onClick={e => e.stopPropagation()}
                                                        onChange={e => updateStatus(lead._id, e.target.value)}
                                                        disabled={updating === lead._id}
                                                        className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300 ${STATUS_COLORS[lead.status] || 'bg-gray-100 text-gray-600'
                                                            }`}
                                                    >
                                                        <option value="new">New</option>
                                                        <option value="contacted">Contacted</option>
                                                        <option value="closed">Closed</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                                                    {formatDate(lead.createdAt)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={e => { e.stopPropagation(); deleteLead(lead._id); }}
                                                        disabled={deleting === lead._id}
                                                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                                    >
                                                        {deleting === lead._id
                                                            ? <Loader2 className="h-4 w-4 animate-spin" />
                                                            : <Trash2 className="h-4 w-4" />
                                                        }
                                                    </button>
                                                </td>
                                            </tr>

                                            {/* Expanded Message Row */}
                                            {expanded === lead._id && lead.message && (
                                                <tr className="bg-blue-50">
                                                    <td colSpan={6} className="px-6 py-4">
                                                        <div className="flex items-start gap-2">
                                                            <span className="text-xs font-semibold text-blue-700 flex-shrink-0 mt-0.5">Message:</span>
                                                            <p className="text-sm text-gray-700">{lead.message}</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                            <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </button>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40"
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default LeadsList;