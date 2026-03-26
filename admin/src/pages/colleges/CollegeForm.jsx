import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Plus, X } from 'lucide-react';
import Header from '../../components/Header';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const TYPES = ['Engineering', 'Medical', 'Management', 'Arts & Science', 'Law', 'Other'];
const INST_TYPES = ['Government', 'Private', 'Deemed', 'Autonomous'];
const LEVELS = ['UG', 'PG', 'Diploma'];

const Field = ({ label, required, children }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        {children}
    </div>
);

const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-600 transition-colors";
const selectCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-600 bg-white";

const CollegeForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [courseInput, setCourseInput] = useState('');

    const [form, setForm] = useState({
        name: '', area: '', city: '', state: '', type: '',
        institution_type: '', level: '', ranking: '',
        rating: '', fees_range: '', placement_percentage: '',
        image_url: '', website: '', description: '',
        courses_offered: [],
    });

    useEffect(() => {
        if (!isEdit) return;
        setLoading(true);
        api.get(`/api/colleges/${id}`)
            .then(({ data }) => {
                if (data.success) {
                    const c = data.result;
                    setForm({
                        name: c.name || '', area: c.area || '', city: c.city || '',
                        state: c.state || '', type: c.type || '',
                        institution_type: c.institution_type || '', level: c.level || '',
                        ranking: c.ranking || '', rating: c.rating || '',
                        fees_range: c.fees_range || '', placement_percentage: c.placement_percentage || '',
                        image_url: c.image_url || '', website: c.website || '',
                        description: c.description || '', courses_offered: c.courses_offered || [],
                    });
                }
            })
            .catch(() => toast.error('Failed to load college'))
            .finally(() => setLoading(false));
    }, [id]);

    const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

    const addCourse = () => {
        const c = courseInput.trim();
        if (!c || form.courses_offered.includes(c)) return;
        setForm(prev => ({ ...prev, courses_offered: [...prev.courses_offered, c] }));
        setCourseInput('');
    };

    const removeCourse = (c) => setForm(prev => ({
        ...prev, courses_offered: prev.courses_offered.filter(x => x !== c)
    }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...form };
            if (payload.ranking) payload.ranking = Number(payload.ranking);
            if (payload.rating) payload.rating = Number(payload.rating);
            if (payload.placement_percentage) payload.placement_percentage = Number(payload.placement_percentage);

            if (isEdit) {
                await api.put(`/api/admin/colleges/${id}`, payload);
                toast.success('College updated!');
            } else {
                await api.post('/api/admin/colleges', payload);
                toast.success('College added!');
            }
            navigate('/colleges');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col flex-1">
            <Header title={isEdit ? 'Edit College' : 'Add College'} />
            <div className="flex items-center justify-center flex-1">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        </div>
    );

    return (
        <div className="flex flex-col flex-1">
            <Header title={isEdit ? 'Edit College' : 'Add College'} />
            <main className="flex-1 p-6">
                <div className="max-w-3xl mx-auto">

                    <button onClick={() => navigate('/colleges')} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm mb-6">
                        <ArrowLeft className="h-4 w-4" /> Back to Colleges
                    </button>

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Basic Info */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-6">
                            <h3 className="font-bold text-gray-900 mb-4">Basic Information</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="sm:col-span-2">
                                    <Field label="College Name" required>
                                        <input type="text" value={form.name} onChange={e => set('name', e.target.value)}
                                            required placeholder="e.g. Indian Institute of Technology Delhi" className={inputCls} />
                                    </Field>
                                </div>
                                <Field label="Type">
                                    <select value={form.type} onChange={e => set('type', e.target.value)} className={selectCls}>
                                        <option value="">Select type</option>
                                        {TYPES.map(t => <option key={t}>{t}</option>)}
                                    </select>
                                </Field>
                                <Field label="Institution Type">
                                    <select value={form.institution_type} onChange={e => set('institution_type', e.target.value)} className={selectCls}>
                                        <option value="">Select</option>
                                        {INST_TYPES.map(t => <option key={t}>{t}</option>)}
                                    </select>
                                </Field>
                                <Field label="Level">
                                    <select value={form.level} onChange={e => set('level', e.target.value)} className={selectCls}>
                                        <option value="">Select</option>
                                        {LEVELS.map(l => <option key={l}>{l}</option>)}
                                    </select>
                                </Field>
                            </div>
                        </div>

                        {/* Location */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-6">
                            <h3 className="font-bold text-gray-900 mb-4">Location</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <Field label="Area / Locality">
                                    <input type="text" value={form.area} onChange={e => set('area', e.target.value)}
                                        placeholder="e.g. Hauz Khas" className={inputCls} />
                                </Field>
                                <Field label="City" required>
                                    <input type="text" value={form.city} onChange={e => set('city', e.target.value)}
                                        required placeholder="e.g. New Delhi" className={inputCls} />
                                </Field>
                                <Field label="State" required>
                                    <input type="text" value={form.state} onChange={e => set('state', e.target.value)}
                                        required placeholder="e.g. Delhi" className={inputCls} />
                                </Field>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-6">
                            <h3 className="font-bold text-gray-900 mb-4">Stats & Fees</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Field label="NIRF Ranking">
                                    <input type="number" value={form.ranking} onChange={e => set('ranking', e.target.value)}
                                        placeholder="e.g. 1" min="1" className={inputCls} />
                                </Field>
                                <Field label="Rating (0-5)">
                                    <input type="number" value={form.rating} onChange={e => set('rating', e.target.value)}
                                        placeholder="e.g. 4.8" min="0" max="5" step="0.1" className={inputCls} />
                                </Field>
                                <Field label="Fees Range">
                                    <input type="text" value={form.fees_range} onChange={e => set('fees_range', e.target.value)}
                                        placeholder="e.g. ₹75K - ₹8L/year" className={inputCls} />
                                </Field>
                                <Field label="Placement %">
                                    <input type="number" value={form.placement_percentage} onChange={e => set('placement_percentage', e.target.value)}
                                        placeholder="e.g. 98" min="0" max="100" className={inputCls} />
                                </Field>
                            </div>
                        </div>

                        {/* Courses */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-6">
                            <h3 className="font-bold text-gray-900 mb-4">Courses Offered</h3>
                            <div className="flex gap-2 mb-3">
                                <input
                                    type="text"
                                    value={courseInput}
                                    onChange={e => setCourseInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCourse())}
                                    placeholder="e.g. B.Tech — press Enter or click Add"
                                    className={inputCls}
                                />
                                <button type="button" onClick={addCourse}
                                    className="px-4 py-2.5 bg-blue-900 text-white rounded-xl text-sm font-semibold hover:bg-blue-800 flex items-center gap-1">
                                    <Plus className="h-4 w-4" /> Add
                                </button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {form.courses_offered.map(c => (
                                    <span key={c} className="flex items-center gap-1.5 bg-blue-50 text-blue-800 text-sm px-3 py-1.5 rounded-full">
                                        {c}
                                        <button type="button" onClick={() => removeCourse(c)} className="hover:text-red-500">
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </span>
                                ))}
                                {form.courses_offered.length === 0 && (
                                    <p className="text-gray-400 text-sm">No courses added yet</p>
                                )}
                            </div>
                        </div>

                        {/* Media */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-6">
                            <h3 className="font-bold text-gray-900 mb-4">Media & Links</h3>
                            <div className="space-y-4">
                                <Field label="Image URL">
                                    <input type="url" value={form.image_url} onChange={e => set('image_url', e.target.value)}
                                        placeholder="https://..." className={inputCls} />
                                </Field>
                                <Field label="Website URL">
                                    <input type="url" value={form.website} onChange={e => set('website', e.target.value)}
                                        placeholder="https://..." className={inputCls} />
                                </Field>
                                <Field label="Description">
                                    <textarea value={form.description} onChange={e => set('description', e.target.value)}
                                        rows={4} placeholder="Brief description..." className={inputCls + ' resize-none'} />
                                </Field>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3">
                            <button type="button" onClick={() => navigate('/colleges')}
                                className="px-6 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">
                                Cancel
                            </button>
                            <button type="submit" disabled={saving}
                                className="flex-1 bg-blue-900 hover:bg-blue-800 text-white py-3 rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2">
                                {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : isEdit ? 'Update College' : 'Add College'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default CollegeForm;