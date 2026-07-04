import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([{ product: '', quantity: 1, unitPrice: 0, total: 0 }]);
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '' });
  const [tax, setTax] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('new'); // 'new' | 'history'

  useEffect(() => {
    api.get('/sales').then(r => setSales(r.data.sales));
    api.get('/products').then(r => setProducts(r.data.products));
  }, []);

  const updateItem = (index, field, value) => {
    setItems(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      if (field === 'product') {
        const p = products.find(p => p._id === value);
        if (p) { updated[index].unitPrice = p.sellingPrice; updated[index].total = p.sellingPrice * updated[index].quantity; }
      }
      if (field === 'quantity') {
        updated[index].total = updated[index].unitPrice * Number(value);
      }
      return updated;
    });
  };

  const subtotal = items.reduce((sum, i) => sum + (i.total || 0), 0);
  const taxAmount = (subtotal * tax) / 100;
  const total = subtotal + taxAmount - discount;

  const handleSale = async () => {
    if (items.some(i => !i.product || !i.quantity)) return toast.error('Fill all items');
    setSaving(true);
    try {
      const res = await api.post('/sales', { items: items.map(i => ({ product: i.product, quantity: i.quantity })), customer, tax, discount, paymentMethod });
      toast.success(`Invoice ${res.data.sale.invoiceNumber} created!`);
      setItems([{ product: '', quantity: 1, unitPrice: 0, total: 0 }]);
      setCustomer({ name: '', email: '', phone: '' });
      api.get('/sales').then(r => setSales(r.data.sales));
      generatePDF(res.data.sale);
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const generatePDF = (sale) => {
    const doc = new jsPDF();
    doc.setFontSize(20); doc.setFont(undefined, 'bold');
    doc.text('StockIQ Pro', 20, 20);
    doc.setFontSize(10); doc.setFont(undefined, 'normal');
    doc.text('Smart Inventory Management', 20, 27);
    doc.setFontSize(14); doc.setFont(undefined, 'bold');
    doc.text(`Invoice: ${sale.invoiceNumber}`, 130, 20);
    doc.setFontSize(10); doc.setFont(undefined, 'normal');
    doc.text(`Date: ${new Date(sale.createdAt).toLocaleDateString()}`, 130, 27);
    if (sale.customer?.name) { doc.setFontSize(11); doc.text(`Bill To: ${sale.customer.name}`, 20, 45); }
    doc.autoTable({
      startY: 55,
      head: [['Product', 'Qty', 'Unit Price', 'Total']],
      body: sale.items.map(i => [i.productName, i.quantity, `Rs.${i.unitPrice}`, `Rs.${i.total}`]),
      styles: { fontSize: 10 }, headStyles: { fillColor: [99, 102, 241] }
    });
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.text(`Subtotal: Rs.${sale.subtotal}`, 130, finalY);
    if (sale.tax > 0) doc.text(`Tax: Rs.${sale.tax}`, 130, finalY + 7);
    if (sale.discount > 0) doc.text(`Discount: -Rs.${sale.discount}`, 130, finalY + 14);
    doc.setFont(undefined, 'bold');
    doc.text(`TOTAL: Rs.${sale.total}`, 130, finalY + 21);
    doc.save(`Invoice-${sale.invoiceNumber}.pdf`);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sales</h1>
        <div className="flex gap-2">
          <button onClick={() => setTab('new')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === 'new' ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-dark-border text-gray-600 dark:text-gray-400'}`}>New Sale</button>
          <button onClick={() => setTab('history')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === 'history' ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-dark-border text-gray-600 dark:text-gray-400'}`}>History</button>
        </div>
      </div>

      {tab === 'new' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="card">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Customer Details</h3>
              <div className="grid grid-cols-3 gap-4">
                <div><label className="label">Name</label><input className="input" value={customer.name} onChange={e => setCustomer(c => ({...c, name: e.target.value}))} /></div>
                <div><label className="label">Email</label><input className="input" type="email" value={customer.email} onChange={e => setCustomer(c => ({...c, email: e.target.value}))} /></div>
                <div><label className="label">Phone</label><input className="input" value={customer.phone} onChange={e => setCustomer(c => ({...c, phone: e.target.value}))} /></div>
              </div>
            </div>
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Items</h3>
                <button onClick={() => setItems(i => [...i, { product: '', quantity: 1, unitPrice: 0, total: 0 }])} className="btn-secondary text-xs py-1.5 px-3">＋ Add Item</button>
              </div>
              <div className="space-y-3">
                {items.map((item, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-5">
                      <select className="input text-sm" value={item.product} onChange={e => updateItem(i, 'product', e.target.value)}>
                        <option value="">Select product</option>
                        {products.map(p => <option key={p._id} value={p._id}>{p.name} (Stock: {p.quantity})</option>)}
                      </select>
                    </div>
                    <div className="col-span-2"><input className="input text-sm" type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} /></div>
                    <div className="col-span-2"><input className="input text-sm" readOnly value={`₹${item.unitPrice}`} /></div>
                    <div className="col-span-2"><input className="input text-sm" readOnly value={`₹${item.total}`} /></div>
                    <div className="col-span-1">
                      {items.length > 1 && <button onClick={() => setItems(items.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600 text-lg">✕</button>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="card h-fit">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Order Summary</h3>
            <div className="space-y-3">
              <div><label className="label">Payment Method</label>
                <select className="input" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                  <option value="cash">Cash</option><option value="card">Card</option><option value="upi">UPI</option><option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Tax (%)</label><input className="input" type="number" min="0" max="100" value={tax} onChange={e => setTax(Number(e.target.value))} /></div>
                <div><label className="label">Discount (₹)</label><input className="input" type="number" min="0" value={discount} onChange={e => setDiscount(Number(e.target.value))} /></div>
              </div>
              <div className="border-t border-gray-100 dark:border-dark-border pt-3 space-y-2">
                <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
                {tax > 0 && <div className="flex justify-between text-sm"><span className="text-gray-500">Tax ({tax}%)</span><span>₹{taxAmount.toLocaleString()}</span></div>}
                {discount > 0 && <div className="flex justify-between text-sm text-green-600"><span>Discount</span><span>-₹{discount.toLocaleString()}</span></div>}
                <div className="flex justify-between font-bold text-lg border-t border-gray-100 dark:border-dark-border pt-2"><span>Total</span><span className="text-primary-600">₹{total.toLocaleString()}</span></div>
              </div>
              <button onClick={handleSale} disabled={saving} className="btn-primary w-full justify-center">
                {saving ? 'Processing...' : '🧾 Create Invoice & Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-dark-800">
                <tr><th className="table-head">Invoice</th><th className="table-head">Customer</th><th className="table-head">Items</th><th className="table-head">Total</th><th className="table-head">Payment</th><th className="table-head">Date</th><th className="table-head">Action</th></tr>
              </thead>
              <tbody>
                {sales.map(s => (
                  <tr key={s._id} className="table-row">
                    <td className="table-cell font-mono font-medium text-primary-600">{s.invoiceNumber}</td>
                    <td className="table-cell">{s.customer?.name || 'Walk-in'}</td>
                    <td className="table-cell">{s.items?.length} items</td>
                    <td className="table-cell font-semibold">₹{s.total?.toLocaleString()}</td>
                    <td className="table-cell capitalize">{s.paymentMethod}</td>
                    <td className="table-cell">{new Date(s.createdAt).toLocaleDateString()}</td>
                    <td className="table-cell"><button onClick={() => generatePDF(s)} className="text-xs text-primary-600 hover:underline">Download PDF</button></td>
                  </tr>
                ))}
                {sales.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-gray-400 text-sm">No sales yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
