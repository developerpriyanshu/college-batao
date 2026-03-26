import React, { useState, useEffect, useCallback } from 'react';
import { Phone, Mail, Trash2, Loader2, ChevronLeft, ChevronRight, Filter, MessageSquare } from 'lucide-react';
import Header from '../../components/Header';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
    unread: 'bg-red-100 text-red-700',
    read: 'bg-blue-100 text-blue-700',
    replied: 'bg-green-100 text-green-700',
};

const MessagesList = () => {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [statusFilter, setStatusFilter] = useState('');
    const [updating, setUpdating] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [expanded, setExpanded] = useState(null);
    const LIMIT = 15;

    const fetchMessages = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page, limit: LIMIT };
            if (statusFilter) params.status = statusFilter;
            const { data } = await api.get('/api/admin/messages', { params });
            if (data.success) {
                setMessages(data.results);
                setTotal(data.total);
                setTotalPages(data.pages);
            }
        } catch { toast.error('Failed to load messages'); }
        finally { setLoading(false); }
    }, [page, statusFilter]);

    useEffect(() => { fetchMessages(); }, [fetchMessages]);

    // Auto mark as read when expanded
    const handleExpand = async (msg) => {
        const isExpanding = expanded !== msg._id;
        setExpanded(isExpanding ? msg._id : null);
        if (isExpanding && msg.status === 'unread') {
            try {
                await api.put(`/api/admin/messages/${msg._id}`, { status: 'read' });
                setMessages(prev => prev.map(m => m._id === msg._id ? { ...m, status: 'read' } : m));
            } catch { /* silent */ }
        }
    };

    const updateStatus = async (id, status) => {
        setUpdating(id);
        try {
            await api.put(`/api/admin/messages/${id}`, { status });
            toast.success('Status updated');
            fetchMessages();
        } catch { toast.error('Failed to update'); }
        finally { setUpdating(null); }
    };

    const deleteMessage = async (id) => {
        if (!window.confirm('Delete this message?')) return;
        setDeleting(id);
        try {
            await api.delete(`/api/admin/messages/${id}`);
            toast.success('Message deleted');
            fetchMessages();
        } catch { toast.error('Failed to delete'); }
        finally { setDeleting(null); }
    };

    const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
    });

    return (
        <div className="flex flex-col flex-1">
            <Header title="Contact Messages" />
            <main className="flex-1 p-6">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

                    {/* Toolbar */}
                    <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Filter className="h-4 w-4 text-gray-400" />
                            <div className="flex gap-2">
                                {['', 'unread', 'read', 'replied'].map(s => (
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
                        <p className="text-sm text-gray-500">{total} total messages</p>
                    </div>

                    {/* Table */}
                    {loading ? (
                        <div className="flex items-center justify-center py-16">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="text-center py-16">
                            <MessageSquare className="h-12 w-12 text-gray-200 mx-auto mb-3" />
                            <p className="text-gray-400 text-sm">No messages found</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-50">
                            {messages.map((msg, i) => (
                                <div key={msg._id} className={msg.status === 'unread' ? 'bg-blue-50/40' : 'bg-white'}>

                                    {/* Row */}
                                    <div
                                        className="px-6 py-4 flex items-start justify-between gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
                                        onClick={() => handleExpand(msg)}
                                    >
                                        <div className="flex items-start gap-4 flex-1 min-w-0">
                                            {/* Index & unread dot */}
                                            <div className="flex items-center gap-2 flex-shrink-0 pt-0.5">
                                                {msg.status === 'unread' && (
                                                    <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />
                                                )}
                                                <span className="text-xs text-gray-400 w-5">{(page - 1) * LIMIT + i + 1}</span>
                                            </div>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                                    <p className={`text-sm font-semibold ${msg.status === 'unread' ? 'text-gray-900' : 'text-gray-700'}`}>
                                                        {msg.name}
                                                    </p>
                                                    <span className="text-xs text-gray-400">·</span>
                                                    <p className="text-sm text-gray-600 font-medium truncate">{msg.subject}</p>
                                                </div>

                                                <div className="flex items-center gap-4">
                                                    <a
                                                        href={`mailto:${msg.email}`}
                                                        onClick={e => e.stopPropagation()}
                                                        className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600"
                                                    >
                                                        <Mail className="h-3 w-3" /> {msg.email}
                                                    </a>
                                                    {msg.phone && (
                                                        <a
                                                            href={`tel:${msg.phone}`}
                                                            onClick={e => e.stopPropagation()}
                                                            className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600"
                                                        >
                                                            <Phone className="h-3 w-3" /> {msg.phone}
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right side */}
                                        <div className="flex items-center gap-3 flex-shrink-0">
                                            <p className="text-xs text-gray-400 whitespace-nowrap hidden sm:block">
                                                {formatDate(msg.createdAt)}
                                            </p>

                                            <select
                                                value={msg.status}
                                                onClick={e => e.stopPropagation()}
                                                onChange={e => updateStatus(msg._id, e.target.value)}
                                                disabled={updating === msg._id}
                                                className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300 ${STATUS_COLORS[msg.status] || 'bg-gray-100 text-gray-600'
                                                    }`}
                                            >
                                                <option value="unread">Unread</option>
                                                <option value="read">Read</option>
                                                <option value="replied">Replied</option>
                                            </select>

                                            <button
                                                onClick={e => { e.stopPropagation(); deleteMessage(msg._id); }}
                                                disabled={deleting === msg._id}
                                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                            >
                                                {deleting === msg._id
                                                    ? <Loader2 className="h-4 w-4 animate-spin" />
                                                    : <Trash2 className="h-4 w-4" />
                                                }
                                            </button>
                                        </div>
                                    </div>

                                    {/* Expanded message body */}
                                    {expanded === msg._id && (
                                        <div className="px-6 pb-5 pl-14">
                                            <div className="bg-white rounded-xl border border-gray-200 p-4">
                                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Message</p>
                                                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{msg.message}</p>

                                                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                                                    <a
                                                        href={`mailto:${msg.email}?subject=Re: ${msg.subject}`}
                                                        className="flex items-center gap-2 px-4 py-2 bg-blue-900 text-white text-xs font-semibold rounded-lg hover:bg-blue-800 transition-colors"
                                                    >
                                                        <Mail className="h-3.5 w-3.5" /> Reply via Email
                                                    </a>
                                                    {msg.phone && (
                                                        <a
                                                            href={`tel:${msg.phone}`}
                                                            className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                                                        >
                                                            <Phone className="h-3.5 w-3.5" /> Call
                                                        </a>
                                                    )}
                                                    <button
                                                        onClick={() => updateStatus(msg._id, 'replied')}
                                                        className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 text-xs font-semibold rounded-lg hover:bg-green-200 transition-colors"
                                                    >
                                                        Mark as Replied
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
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

export default MessagesList;