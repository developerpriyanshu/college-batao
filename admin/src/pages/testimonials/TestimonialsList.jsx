import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Star, X, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';

const EMPTY_FORM = {
    name: '', course: '', college: '', message: '',
    rating: 5, avatar: '', active: true, order: 0,
};

const TestimonialModal = ({ testimonial, onClose, onSave }) => {
    const [form, setForm] = useState(testimonial || EMPTY_FORM);
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.course || !form.college || !form.message) {
            toast.error('Please fill all required fields');
            return;
        }
        setSaving(true);
        try {
            let res;
            if (testimonial?._id) {
                res = await api.put(`/api/testimonials/${testimonial._id}`, form);
            } else {
                res = await api.post('/api/testimonials', form);
            }
            if (res.data.success) {
                toast.success(testimonial?._id ? 'Updated!' : 'Created!');
                onSave(res.data.result);
            }
        } catch {
            toast.error('Something went wrong');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
                <div className="flex items-center justify-between p-5 border-b">
                    <h2 className="text-lg font-bold text-gray-900">
                        {testimonial?._id ? 'Edit Testimonial' : 'Add Testimonial'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase">Name *</label>
                            <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                                placeholder="Student name" />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase">Course *</label>
                            <input value={form.course} onChange={e => setForm(p => ({ ...p, course: e.target.value }))}
                                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                                placeholder="e.g. MBA Finance" />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-gray-500 uppercase">College *</label>
                        <input value={form.college} onChange={e => setForm(p => ({ ...p, college: e.target.value }))}
                            className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                            placeholder="College name" />
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-gray-500 uppercase">Message *</label>
                        <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                            rows={3}
                            className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 resize-none"
                            placeholder="Student review / success story..." />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase">Rating</label>
                            <select value={form.rating} onChange={e => setForm(p => ({ ...p, rating: Number(e.target.value) }))}
                                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500">
                                {[5, 4, 3, 2, 1].map(r => <option key={r} value={r}>{r} ★</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase">Order</label>
                            <input type="number" value={form.order} onChange={e => setForm(p => ({ ...p, order: Number(e.target.value) }))}
                                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                                placeholder="0" />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase">Status</label>
                            <select value={form.active} onChange={e => setForm(p => ({ ...p, active: e.target.value === 'true' }))}
                                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500">
                                <option value="true">Active</option>
                                <option value="false">Inactive</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-semibold text-gray-500 uppercase">Avatar URL (optional)</label>
                        <input value={form.avatar} onChange={e => setForm(p => ({ ...p, avatar: e.target.value }))}
                            className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                            placeholder="https://..." />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving}
                            className="flex-1 py-2.5 bg-blue-900 text-white rounded-xl text-sm font-bold hover:bg-blue-800 disabled:opacity-50 flex items-center justify-center gap-2">
                            <Save className="h-4 w-4" />
                            {saving ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const TestimonialsList = () => {
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editItem, setEditItem] = useState(null);

    const fetchAll = async () => {
        try {
            const { data } = await api.get('/api/testimonials/all');
            if (data.success) setTestimonials(data.results);
        } catch {
            toast.error('Failed to load testimonials');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchAll(); }, []);

    const handleSave = (saved) => {
        setTestimonials(prev => {
            const exists = prev.find(t => t._id === saved._id);
            return exists
                ? prev.map(t => t._id === saved._id ? saved : t)
                : [saved, ...prev];
        });
        setModalOpen(false);
        setEditItem(null);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this testimonial?')) return;
        try {
            await api.delete(`/api/testimonials/${id}`);
            setTestimonials(prev => prev.filter(t => t._id !== id));
            toast.success('Deleted');
        } catch {
            toast.error('Delete failed');
        }
    };

    const handleToggle = async (id) => {
        try {
            const { data } = await api.patch(`/api/testimonials/${id}/toggle`);
            if (data.success) {
                setTestimonials(prev => prev.map(t => t._id === id ? data.result : t));
            }
        } catch {
            toast.error('Toggle failed');
        }
    };

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Testimonials</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{testimonials.length} total · {testimonials.filter(t => t.active).length} active</p>
                </div>
                <button onClick={() => { setEditItem(null); setModalOpen(true); }}
                    className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-colors">
                    <Plus className="h-4 w-4" /> Add Testimonial
                </button>
            </div>

            {/* Table */}
            {loading ? (
                <div className="text-center py-20 text-gray-400">Loading...</div>
            ) : testimonials.length === 0 ? (
                <div className="text-center py-20">
                    <Star className="h-12 w-12 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-500">No testimonials yet. Add one!</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase">#</th>
                                <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase">Student</th>
                                <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase">College</th>
                                <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase">Rating</th>
                                <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase">Status</th>
                                <th className="text-right px-4 py-3 text-xs font-bold text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {testimonials.map((t, idx) => (
                                <tr key={t._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                    <td className="px-4 py-3 text-xs text-gray-400">{idx + 1}</td>
                                    <td className="px-4 py-3">
                                        <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                                        <p className="text-xs text-blue-600">{t.course}</p>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[180px] truncate">{t.college}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-0.5">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} className={`h-3.5 w-3.5 ${i < t.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200 fill-gray-200'}`} />
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <button onClick={() => handleToggle(t._id)}
                                            className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full transition-colors ${t.active
                                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                                            {t.active
                                                ? <><ToggleRight className="h-3.5 w-3.5" /> Active</>
                                                : <><ToggleLeft className="h-3.5 w-3.5" /> Inactive</>
                                            }
                                        </button>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => { setEditItem(t); setModalOpen(true); }}
                                                className="p-1.5 text-gray-400 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors">
                                                <Pencil className="h-4 w-4" />
                                            </button>
                                            <button onClick={() => handleDelete(t._id)}
                                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {modalOpen && (
                <TestimonialModal
                    testimonial={editItem}
                    onClose={() => { setModalOpen(false); setEditItem(null); }}
                    onSave={handleSave}
                />
            )}
        </div>
    );
};

export default TestimonialsList;