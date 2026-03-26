import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import Header from '../../components/Header';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const CollegesList = () => {
    const navigate = useNavigate();
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [deleting, setDeleting] = useState(null);
    const LIMIT = 15;

    const fetchColleges = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page, limit: LIMIT };
            if (search.trim()) params.search = search.trim();
            const { data } = await api.get('/api/colleges', { params });
            if (data.success) {
                setColleges(data.results);
                setTotal(data.total);
                setTotalPages(data.pages);
            }
        } catch (err) {
            toast.error('Failed to fetch colleges');
        } finally {
            setLoading(false);
        }
    }, [page, search]);

    useEffect(() => { fetchColleges(); }, [fetchColleges]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchColleges();
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
        setDeleting(id);
        try {
            await api.delete(`/api/admin/colleges/${id}`);
            toast.success('College deleted');
            fetchColleges();
        } catch {
            toast.error('Failed to delete');
        } finally {
            setDeleting(null);
        }
    };

    return (
        <div className="flex flex-col flex-1">
            <Header title="Colleges" />

            <main className="flex-1 p-6">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

                    {/* Toolbar */}
                    <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                        <form onSubmit={handleSearch} className="flex gap-2 flex-1 max-w-md">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search colleges..."
                                    className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-600"
                                />
                            </div>
                            <button type="submit" className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium">
                                Search
                            </button>
                        </form>

                        <button
                            onClick={() => navigate('/colleges/new')}
                            className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
                        >
                            <Plus className="h-4 w-4" /> Add College
                        </button>
                    </div>

                    {/* Count */}
                    <div className="px-6 py-2 bg-gray-50 border-b border-gray-100">
                        <p className="text-xs text-gray-500">
                            Showing {colleges.length} of <span className="font-semibold">{total.toLocaleString()}</span> colleges
                        </p>
                    </div>

                    {/* Table */}
                    {loading ? (
                        <div className="flex items-center justify-center py-16">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">#</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Name</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Location</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Type</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Rank</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {colleges.length === 0 ? (
                                        <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">No colleges found</td></tr>
                                    ) : colleges.map((college, i) => (
                                        <tr key={college._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-3 text-sm text-gray-400">{(page - 1) * LIMIT + i + 1}</td>
                                            <td className="px-6 py-3">
                                                <p className="text-sm font-semibold text-gray-900 max-w-[250px] truncate">{college.name}</p>
                                                {college.institution_type && (
                                                    <span className="text-xs text-gray-400">{college.institution_type}</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-3 text-sm text-gray-600">
                                                {[college.city, college.state].filter(Boolean).join(', ')}
                                            </td>
                                            <td className="px-6 py-3">
                                                {college.type && (
                                                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                                                        {college.type}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-3 text-sm text-gray-600">
                                                {college.ranking ? `#${college.ranking}` : '—'}
                                            </td>
                                            <td className="px-6 py-3">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => navigate(`/colleges/${college._id}/edit`)}
                                                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(college._id, college.name)}
                                                        disabled={deleting === college._id}
                                                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                                    >
                                                        {deleting === college._id
                                                            ? <Loader2 className="h-4 w-4 animate-spin" />
                                                            : <Trash2 className="h-4 w-4" />
                                                        }
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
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
                                    className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </button>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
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

export default CollegesList;