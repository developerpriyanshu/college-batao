import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, Loader2, MapPin } from 'lucide-react';
import Header from '../../components/Header';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const CATEGORY_COLORS = {
    'Management': 'bg-blue-100 text-blue-700',
    'Engineering': 'bg-orange-100 text-orange-700',
    'Science': 'bg-teal-100 text-teal-700',
    'Medical': 'bg-red-100 text-red-700',
};

const PartnersList = () => {
    const navigate = useNavigate();
    const [partners, setPartners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(null);

    const fetchPartners = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/api/partners');
            if (data.success) setPartners(data.results);
        } catch { toast.error('Failed to load partners'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchPartners(); }, []);

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Remove "${name}" as partner?`)) return;
        setDeleting(id);
        try {
            await api.delete(`/api/admin/partners/${id}`);
            toast.success('Partner removed');
            fetchPartners();
        } catch { toast.error('Failed to delete'); }
        finally { setDeleting(null); }
    };

    return (
        <div className="flex flex-col flex-1">
            <Header title="Partners" />
            <main className="flex-1 p-6">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

                    {/* Toolbar */}
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                        <p className="text-sm text-gray-500">{partners.length} total partners</p>
                        <button
                            onClick={() => navigate('/partners/new')}
                            className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded-xl text-sm font-semibold"
                        >
                            <Plus className="h-4 w-4" /> Add Partner
                        </button>
                    </div>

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
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Category</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Programs</th>
                                        <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {partners.length === 0 ? (
                                        <tr><td colSpan={6} className="text-center py-12 text-gray-400">No partners yet</td></tr>
                                    ) : partners.map((p, i) => (
                                        <tr key={p._id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm text-gray-400">{i + 1}</td>
                                            <td className="px-6 py-4">
                                                <p className="text-sm font-semibold text-gray-900 max-w-[220px] truncate">{p.name}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1 text-sm text-gray-600">
                                                    <MapPin className="h-3.5 w-3.5 text-gray-400" />
                                                    {p.city}, {p.state}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${CATEGORY_COLORS[p.category] || 'bg-gray-100 text-gray-600'}`}>
                                                    {p.category}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">{p.programs?.length || 0}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex gap-2">
                                                    <button onClick={() => navigate(`/partners/${p._id}/edit`)}
                                                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                                                        <Pencil className="h-4 w-4" />
                                                    </button>
                                                    <button onClick={() => handleDelete(p._id, p.name)}
                                                        disabled={deleting === p._id}
                                                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50">
                                                        {deleting === p._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default PartnersList;