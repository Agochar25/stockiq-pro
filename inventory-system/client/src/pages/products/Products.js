import React, { useState, useEffect, useCallback, useRef } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import BarcodeScanner from '../../components/BarcodeScanner';

const StockBadge = ({ qty, low }) => {
  if (qty === 0) return <span className="badge-danger">Out of Stock</span>;
  if (qty <= low) return <span className="badge-warning">Low Stock</span>;
  return <span className="badge-success">In Stock</span>;
};

const Modal = ({ title, children, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
    <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-dark-border">
        <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">X</button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

const defaultForm = { name: '', sku: '', category: '', supplier: '', buyingPrice: '', sellingPrice: '', quantity: '', lowStockLevel: 10, unit: 'pcs', description: '', warehouse: 'Main Warehouse' };

export default function Products() {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const fileInputRef = useRef(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      if (filterCat) params.category = filterCat;
      if (filterStatus) params.status = filterStatus;
      const res = await api.get('/products', { params });
      setProducts(res.data.products);
      setTotal(res.data.total);
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  }, [page, search, filterCat, filterStatus]);

  useEffect(() => {
    fetchProducts();
    api.get('/categories').then(r => setCategories(r.data.categories));
    api.get('/suppliers').then(r => setSuppliers(r.data.suppliers));
  }, [fetchProducts]);

  const openAdd = () => { setForm(defaultForm); setSelected(null); setImageFile(null); setImagePreview(null); setModal('add'); };
  const openEdit = (p) => {
    setSelected(p);
    setForm({ ...p, category: p.category?._id, supplier: p.supplier?._id || '' });
    setImageFile(null);
    setImagePreview(p.image ? 'http://localhost:5000' + p.image : null);
    setModal('edit');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Please select an image file');
    if (file.size > 5 * 1024 * 1024) return toast.error('Image must be less than 5MB');
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      Object.keys(form).forEach(key => { if (form[key] !== '') formData.append(key, form[key]); });
      if (imageFile) formData.append('image', imageFile);
      if (modal === 'edit') {
        await api.put('/products/' + selected._id, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product updated');
      } else {
        await api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product created');
      }
      setModal(null);
      fetchProducts();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await api.delete('/products/' + id); toast.success('Deleted'); fetchProducts(); }
    catch { toast.error('Delete failed'); }
  };

  const f = (key) => ({ value: form[key], onChange: e => setForm(p => ({ ...p, [key]: e.target.value })) });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Products</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total} total products</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowScanner(true)} className="btn-secondary text-sm">Scan Barcode</button>
          {isAdmin && <button onClick={openAdd} className="btn-primary text-sm">+ Add Product</button>}
        </div>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap gap-3">
          <input className="input flex-1 min-w-[200px]" placeholder="Search by name, SKU, barcode..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          <select className="input w-44" value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select className="input w-44" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            <option value="in_stock">In Stock</option>
            <option value="low_stock">Low Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-dark-800">
              <tr>
                <th className="table-head">Product</th>
                <th className="table-head">Category</th>
                <th className="table-head">Stock</th>
                <th className="table-head">Buy Price</th>
                <th className="table-head">Sell Price</th>
                <th className="table-head">Status</th>
                {isAdmin && <th className="table-head">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">Loading...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">No products found</td></tr>
              ) : products.map(p => (
                <tr key={p._id} className="table-row">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      {p.image ? (
                        <img src={'http://localhost:5000' + p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-10 h-10 bg-gray-100 dark:bg-dark-border rounded-lg flex items-center justify-center flex-shrink-0 text-gray-400 text-lg">P</div>
                      )}
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{p.name}</div>
                        <div className="text-xs text-gray-400">{p.sku || 'No SKU'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium bg-gray-100 dark:bg-dark-border text-gray-700 dark:text-gray-300">
                      {p.category?.name || '-'}
                    </span>
                  </td>
                  <td className="table-cell font-semibold">{p.quantity} {p.unit}</td>
                  <td className="table-cell">Rs.{p.buyingPrice?.toLocaleString()}</td>
                  <td className="table-cell">Rs.{p.sellingPrice?.toLocaleString()}</td>
                  <td className="table-cell"><StockBadge qty={p.quantity} low={p.lowStockLevel} /></td>
                  {isAdmin && (
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(p)} className="text-xs text-primary-600 hover:underline">Edit</button>
                        <button onClick={() => handleDelete(p._id)} className="text-xs text-red-500 hover:underline">Delete</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-dark-border">
          <p className="text-sm text-gray-500">Page {page} of {Math.ceil(total / 15) || 1}</p>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40">Prev</button>
            <button disabled={page >= Math.ceil(total / 15)} onClick={() => setPage(p => p + 1)} className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-40">Next</button>
          </div>
        </div>
      </div>

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'edit' ? 'Edit Product' : 'Add Product'} onClose={() => setModal(null)}>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="label">Product Image</label>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 dark:bg-dark-border flex items-center justify-center flex-shrink-0">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl">P</span>
                  )}
                </div>
                <div className="flex-1">
                  <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
                  <button type="button" onClick={() => fileInputRef.current.click()} className="btn-secondary text-sm py-2 px-4 w-full justify-center">
                    {imagePreview ? 'Change Image' : 'Upload Image'}
                  </button>
                  {imageFile && <p className="text-xs text-gray-400 mt-1">{imageFile.name}</p>}
                  <p className="text-xs text-gray-400 mt-1">Max 5MB. JPG, PNG, GIF</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Product Name *</label>
                <input className="input" placeholder="e.g. Samsung TV 32" required {...f('name')} />
              </div>
              <div>
                <label className="label">SKU</label>
                <input className="input" placeholder="SAM-TV-001" {...f('sku')} />
              </div>
              <div>
                <label className="label">Barcode</label>
                <input className="input" placeholder="12345678" {...f('barcode')} />
              </div>
              <div>
                <label className="label">Category *</label>
                <select className="input" required {...f('category')}>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Supplier</label>
                <select className="input" {...f('supplier')}>
                  <option value="">Select supplier</option>
                  {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Buying Price *</label>
                <input className="input" type="number" min="0" required {...f('buyingPrice')} />
              </div>
              <div>
                <label className="label">Selling Price *</label>
                <input className="input" type="number" min="0" required {...f('sellingPrice')} />
              </div>
              <div>
                <label className="label">Quantity *</label>
                <input className="input" type="number" min="0" required {...f('quantity')} />
              </div>
              <div>
                <label className="label">Low Stock Alert</label>
                <input className="input" type="number" min="0" {...f('lowStockLevel')} />
              </div>
              <div>
                <label className="label">Unit</label>
                <select className="input" {...f('unit')}>
                  {['pcs','kg','g','l','ml','box','pack','dozen'].map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Warehouse</label>
                <input className="input" {...f('warehouse')} />
              </div>
              <div className="col-span-2">
                <label className="label">Description</label>
                <textarea className="input resize-none" rows={2} {...f('description')} />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setModal(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
                {saving ? 'Saving...' : modal === 'edit' ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showScanner && (
        <BarcodeScanner
          onScan={(barcode) => {
            setShowScanner(false);
            setSearch(barcode);
            toast.success('Barcode scanned: ' + barcode);
          }}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
}