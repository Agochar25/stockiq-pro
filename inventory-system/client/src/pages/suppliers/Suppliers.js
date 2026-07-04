import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export default function Suppliers() {
  const { isAdmin } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({ name: '', contactPerson: '', email: '', phone: '', address: '', gstNumber: '' });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(false);

  const fetchSup = () => api.get('/suppliers').then(r => setSuppliers(r.data.suppliers));
  useEffect(() => { fetchSup(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await api.put(`/suppliers/${editing}`, form); toast.success('Updated'); }
      else { await api.post('/suppliers', form); toast.success('Created'); }
      setModal(false); setEditing(null);
      setForm({ name: '', contactPerson: '', email: '', phone: '', address: '', gstNumber: '' });
      fetchSup();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const openEdit = (s) => { setEditing(s._id); setForm({ name: s.name, contactPerson: s.contactPerson || '', email: s.email || '', phone: s.phone || '', address: s.address || '', gstNumber: s.gstNumber || '' }); setModal(true); };
  const f = (key) => ({ value: form[key] || '', onChange: e => setForm(p => ({...p, [key]: e.target.value})) });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Suppliers</h1>
        {isAdmin && <button onClick={() => { setModal(true); setEditing(null); setForm({ name: '', contactPerson: '', email: '', phone: '', address: '', gstNumber: '' }); }} className="btn-primary text-sm">＋ Add Supplier</button>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map(s => (
          <div key={s._id} className="card">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center text-primary-600 font-bold">{s.name.charAt(0)}</div>
              {isAdmin && <div className="flex gap-2"><button onClick={() => openEdit(s)} className="text-xs text-primary-600 hover:underline">Edit</button><button onClick={async () => { if(window.confirm('Delete?')) { await api.delete(`/suppliers/${s._id}`); toast.success('Deleted'); fetchSup(); } }} className="text-xs text-red-500 hover:underline">Delete</button></div>}
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mt-3">{s.name}</h3>
            {s.contactPerson && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">👤 {s.contactPerson}</p>}
            {s.email && <p className="text-sm text-gray-500 dark:text-gray-400">✉️ {s.email}</p>}
            {s.phone && <p className="text-sm text-gray-500 dark:text-gray-400">📞 {s.phone}</p>}
            {s.gstNumber && <p className="text-xs text-gray-400 mt-2 font-mono">GST: {s.gstNumber}</p>}
          </div>
        ))}
        {suppliers.length === 0 && <div className="col-span-3 card text-center py-12 text-gray-400">No suppliers yet.</div>}
      </div>
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between mb-5"><h3 className="font-semibold text-gray-900 dark:text-white">{editing ? 'Edit' : 'Add'} Supplier</h3><button onClick={() => setModal(false)} className="text-gray-400 text-xl">✕</button></div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="label">Company Name *</label><input className="input" required {...f('name')} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Contact Person</label><input className="input" {...f('contactPerson')} /></div>
                <div><label className="label">Phone</label><input className="input" {...f('phone')} /></div>
                <div><label className="label">Email</label><input className="input" type="email" {...f('email')} /></div>
                <div><label className="label">GST Number</label><input className="input" {...f('gstNumber')} /></div>
              </div>
              <div><label className="label">Address</label><textarea className="input resize-none" rows={2} {...f('address')} /></div>
              <div className="flex gap-3"><button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button><button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? '...' : editing ? 'Update' : 'Add'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
