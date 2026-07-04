import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function Inventory() {
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({ product: '', supplier: '', quantity: '', purchasePrice: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const fetchPurchases = () => api.get('/inventory').then(r => setPurchases(r.data.purchases));

  useEffect(() => {
    fetchPurchases();
    api.get('/products').then(r => setProducts(r.data.products));
    api.get('/suppliers').then(r => setSuppliers(r.data.suppliers));
  }, []);

  const handleReceive = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await api.post('/inventory/receive', form);
      toast.success('Stock received successfully!');
      setForm({ product: '', supplier: '', quantity: '', purchasePrice: '', notes: '' });
      fetchPurchases();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const f = (key) => ({ value: form[key], onChange: e => setForm(p => ({...p, [key]: e.target.value})) });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Inventory — Receive Stock</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Receive New Stock</h3>
          <form onSubmit={handleReceive} className="space-y-4">
            <div>
              <label className="label">Product *</label>
              <select className="input" required {...f('product')}>
                <option value="">Select product</option>
                {products.map(p => <option key={p._id} value={p._id}>{p.name} (Stock: {p.quantity})</option>)}
              </select>
            </div>
            <div>
              <label className="label">Supplier</label>
              <select className="input" {...f('supplier')}>
                <option value="">Select supplier</option>
                {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="label">Quantity *</label><input className="input" type="number" min="1" required {...f('quantity')} /></div>
              <div><label className="label">Price per unit (₹) *</label><input className="input" type="number" min="0" required {...f('purchasePrice')} /></div>
            </div>
            <div><label className="label">Notes</label><textarea className="input resize-none" rows={2} {...f('notes')} /></div>
            <button type="submit" disabled={saving} className="btn-primary w-full justify-center">{saving ? 'Processing...' : '✓ Receive Stock'}</button>
          </form>
        </div>
        <div className="lg:col-span-2 card p-0 overflow-hidden">
          <div className="p-4 border-b border-gray-100 dark:border-dark-border"><h3 className="font-semibold text-gray-900 dark:text-white">Purchase History</h3></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-dark-800">
                <tr>
                  <th className="table-head">Product</th>
                  <th className="table-head">Supplier</th>
                  <th className="table-head">Qty</th>
                  <th className="table-head">Total Cost</th>
                  <th className="table-head">Date</th>
                  <th className="table-head">Received By</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map(p => (
                  <tr key={p._id} className="table-row">
                    <td className="table-cell font-medium">{p.product?.name}</td>
                    <td className="table-cell">{p.supplier?.name || '—'}</td>
                    <td className="table-cell">{p.quantity}</td>
                    <td className="table-cell">₹{p.totalCost?.toLocaleString()}</td>
                    <td className="table-cell">{new Date(p.date).toLocaleDateString()}</td>
                    <td className="table-cell">{p.createdBy?.name || '—'}</td>
                  </tr>
                ))}
                {purchases.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-400 text-sm">No purchases recorded yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
