import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Plus, X } from 'lucide-react';
import Header from '../../components/Header';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['Management', 'Engineering', 'Science', 'Medical', 'Law', 'Arts'];

const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-600 transition-colors";
const selectCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-600 bg-white";

const Field = ({ label, required, children }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        {children}
    </div>
);

const PartnerForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [programInput, setProgramInput] = useState('');

    const [form, setForm] = useState({
        name: '', location: '', city: '', state: '',
        category: 'Management', programs: [],
        website: '', active: true, order: 0,
    });

    useEffect(() => {
        if (!isEdit) return;
        setLoading(true);
        api.get(`/api/partners/${id}`)
            .then(({ data }) => {
                if (data.success) {
                    const p = data.result;
                    setForm({
                        name: p.name || '',
                        location: p.location || '',
                        city: p.city || '',
                        state: p.state || '',
                        category: p.category || 'Management',
                        programs: p.programs || [],
                        website: p.website || '',
                        active: p.active ?? true,
                        order: p.order || 0,
                    });
                }
            })
            .catch(() => toast.error('Failed to load partner'))
            .finally(() => setLoading(false));
    }, [id]);

    const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

    const addProgram = () => {
        const p = programInput.trim();
        if (!p || form.programs.includes(p)) return;
        setForm(prev => ({ ...prev, programs: [...prev.programs, p] }));
        setProgramInput('');
    };

    const removeProgram = (p) =>
        setForm(prev => ({ ...prev, programs: prev.programs.filter(x => x !== p) }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) return toast.error('Name is required');
        if (!form.city.trim()) return toast.error('City is required');
        if (!form.state.trim()) return toast.error('State is required');
        if (!form.location.trim()) return toast.error('Location is required');

        setSaving(true);
        try {
            const payload = { ...form, order: Number(form.order) };
            if (isEdit) {
                await api.put(`/api/admin/partners/${id}`, payload);
                toast.success('Partner updated!');
            } else {
                await api.post('/api/admin/partners', payload);
                toast.success('Partner added!');
            }
            navigate('/partners');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col flex-1">
            <Header title={isEdit ? 'Edit Partner' : 'Add Partner'} />
            <div className="flex items-center justify-center flex-1">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        </div>
    );

    return (
        <div className="flex flex-col flex-1">
            <Header title={isEdit ? 'Edit Partner' : 'Add Partner'} />
            <main className="flex-1 p-6">
                <div className="max-w-2xl mx-auto">

                    <button
                        onClick={() => navigate('/partners')}
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm mb-6"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back to Partners
                    </button>

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Basic Info */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-6">
                            <h3 className="font-bold text-gray-900 mb-4">Basic Information</h3>
                            <div className="space-y-4">
                                <Field label="Institution Name" required>
                                    <input
                                        type="text" value={form.name}
                                        onChange={e => set('name', e.target.value)}
                                        required placeholder="e.g. IILM Institute for Higher Education"
                                        className={inputCls}
                                    />
                                </Field>

                                <div className="grid grid-cols-2 gap-4">
                                    <Field label="Category">
                                        <select value={form.category} onChange={e => set('category', e.target.value)} className={selectCls}>
                                            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                                        </select>
                                    </Field>
                                    <Field label="Display Order">
                                        <input
                                            type="number" value={form.order}
                                            onChange={e => set('order', e.target.value)}
                                            min="0" placeholder="0" className={inputCls}
                                        />
                                    </Field>
                                </div>

                                <Field label="Website URL">
                                    <input
                                        type="url" value={form.website}
                                        onChange={e => set('website', e.target.value)}
                                        placeholder="https://..." className={inputCls}
                                    />
                                </Field>

                                <div className="flex items-center gap-3">
                                    <input
                                        type="checkbox" id="active" checked={form.active}
                                        onChange={e => set('active', e.target.checked)}
                                        className="w-4 h-4 accent-blue-600"
                                    />
                                    <label htmlFor="active" className="text-sm font-medium text-gray-700">
                                        Active (visible on website)
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Location */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-6">
                            <h3 className="font-bold text-gray-900 mb-4">Location</h3>
                            <div className="space-y-4">
                                <Field label="Full Location" required>
                                    <input
                                        type="text" value={form.location}
                                        onChange={e => set('location', e.target.value)}
                                        required placeholder="e.g. Lodhi Road, New Delhi, Delhi"
                                        className={inputCls}
                                    />
                                </Field>
                                <div className="grid grid-cols-2 gap-4">
                                    <Field label="City" required>
                                        <input
                                            type="text" value={form.city}
                                            onChange={e => set('city', e.target.value)}
                                            required placeholder="e.g. New Delhi" className={inputCls}
                                        />
                                    </Field>
                                    <Field label="State" required>
                                        <input
                                            type="text" value={form.state}
                                            onChange={e => set('state', e.target.value)}
                                            required placeholder="e.g. Delhi" className={inputCls}
                                        />
                                    </Field>
                                </div>
                            </div>
                        </div>

                        {/* Programs */}
                        <div className="bg-white rounded-2xl border border-gray-200 p-6">
                            <h3 className="font-bold text-gray-900 mb-4">Programs Offered</h3>
                            <div className="flex gap-2 mb-3">
                                <input
                                    type="text" value={programInput}
                                    onChange={e => setProgramInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addProgram())}
                                    placeholder="e.g. PGDM – Finance — press Enter or click Add"
                                    className={inputCls}
                                />
                                <button
                                    type="button" onClick={addProgram}
                                    className="px-4 py-2.5 bg-blue-900 text-white rounded-xl text-sm font-semibold hover:bg-blue-800 flex items-center gap-1 flex-shrink-0"
                                >
                                    <Plus className="h-4 w-4" /> Add
                                </button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {form.programs.length === 0 ? (
                                    <p className="text-gray-400 text-sm">No programs added yet</p>
                                ) : form.programs.map(p => (
                                    <span key={p} className="flex items-center gap-1.5 bg-blue-50 text-blue-800 text-sm px-3 py-1.5 rounded-full">
                                        {p}
                                        <button type="button" onClick={() => removeProgram(p)} className="hover:text-red-500">
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3">
                            <button
                                type="button" onClick={() => navigate('/partners')}
                                className="px-6 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit" disabled={saving}
                                className="flex-1 bg-blue-900 hover:bg-blue-800 text-white py-3 rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {saving
                                    ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
                                    : isEdit ? 'Update Partner' : 'Add Partner'
                                }
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default PartnerForm;