import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', color: '#6366f1' });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchCats = () => api.get('/categories').then(r => setCategories(r.data.categories));
  useEffect(() => { fetchCats(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await api.put(`/categories/${editing}`, form); toast.success('Updated'); }
      else { await api.post('/categories', form); toast.success('Created'); }
      setForm({ name: '', description: '', color: '#6366f1' }); setEditing(null); fetchCats();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Categories</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">{editing ? 'Edit' : 'Add'} Category</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><label className="label">Name *</label><input className="input" required value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} /></div>
            <div><label className="label">Description</label><input className="input" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} /></div>
            <div><label className="label">Color</label><input type="color" className="w-full h-10 rounded-xl border border-gray-200 dark:border-dark-border cursor-pointer px-1" value={form.color} onChange={e => setForm(f => ({...f, color: e.target.value}))} /></div>
            <div className="flex gap-2">
              {editing && <button type="button" onClick={() => { setEditing(null); setForm({ name: '', description: '', color: '#6366f1' }); }} className="btn-secondary flex-1 justify-center text-sm">Cancel</button>}
              <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center text-sm">{saving ? '...' : editing ? 'Update' : 'Add'}</button>
            </div>
          </form>
        </div>
        <div className="lg:col-span-2 card p-0 overflow-hidden">
          <div className="p-4 border-b border-gray-100 dark:border-dark-border"><h3 className="font-semibold text-gray-900 dark:text-white">All Categories ({categories.length})</h3></div>
          <div className="divide-y divide-gray-50 dark:divide-dark-border">
            {categories.map(c => (
              <div key={c._id} className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-dark-800">
                <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: c.color }} />
                <div className="flex-1"><p className="font-medium text-gray-900 dark:text-white text-sm">{c.name}</p>{c.description && <p className="text-xs text-gray-400">{c.description}</p>}</div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditing(c._id); setForm({ name: c.name, description: c.description || '', color: c.color }); }} className="text-xs text-primary-600 hover:underline">Edit</button>
                  <button onClick={async () => { if(window.confirm('Delete?')) { await api.delete(`/categories/${c._id}`); fetchCats(); toast.success('Deleted'); } }} className="text-xs text-red-500 hover:underline">Delete</button>
                </div>
              </div>
            ))}
            {categories.length === 0 && <p className="text-center py-8 text-gray-400 text-sm">No categories yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
