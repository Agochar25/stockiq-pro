import React, { useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function Reports() {
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const exportInventoryPDF = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports/inventory');
      const { products, totalValue } = res.data;
      const doc = new jsPDF();
      doc.setFontSize(18); doc.setFont(undefined, 'bold');
      doc.text('Inventory Report', 20, 20);
      doc.setFontSize(10); doc.setFont(undefined, 'normal');
      doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 28);
      doc.text(`Total Inventory Value: Rs.${totalValue?.toLocaleString()}`, 20, 35);
      doc.autoTable({
        startY: 45,
        head: [['Product', 'Category', 'Supplier', 'Stock', 'Buy Price', 'Sell Price', 'Value']],
        body: products.map(p => [p.name, p.category?.name || '', p.supplier?.name || '', `${p.quantity} ${p.unit}`, `Rs.${p.buyingPrice}`, `Rs.${p.sellingPrice}`, `Rs.${(p.quantity * p.buyingPrice).toLocaleString()}`]),
        headStyles: { fillColor: [99, 102, 241] }, styles: { fontSize: 9 }
      });
      doc.save(`Inventory-Report-${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF downloaded!');
    } catch { toast.error('Failed to generate report'); }
    finally { setLoading(false); }
  };

  const exportInventoryExcel = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports/inventory');
      const data = res.data.products.map(p => ({
        'Product Name': p.name, 'Category': p.category?.name || '', 'Supplier': p.supplier?.name || '',
        'Stock Qty': p.quantity, 'Unit': p.unit, 'Buying Price': p.buyingPrice,
        'Selling Price': p.sellingPrice, 'Inventory Value': p.quantity * p.buyingPrice,
        'Status': p.quantity === 0 ? 'Out of Stock' : p.quantity <= p.lowStockLevel ? 'Low Stock' : 'In Stock'
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Inventory');
      XLSX.writeFile(wb, `Inventory-${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success('Excel downloaded!');
    } catch { toast.error('Failed to generate report'); }
    finally { setLoading(false); }
  };

  const exportSalesPDF = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports/sales', { params: { startDate, endDate } });
      const { sales, totalRevenue } = res.data;
      const doc = new jsPDF();
      doc.setFontSize(18); doc.setFont(undefined, 'bold');
      doc.text('Sales Report', 20, 20);
      doc.setFontSize(10); doc.setFont(undefined, 'normal');
      doc.text(`Period: ${startDate || 'All time'} to ${endDate || 'Now'}`, 20, 28);
      doc.text(`Total Revenue: Rs.${totalRevenue?.toLocaleString()} | Orders: ${sales.length}`, 20, 35);
      doc.autoTable({
        startY: 45,
        head: [['Invoice', 'Customer', 'Items', 'Total', 'Payment', 'Date']],
        body: sales.map(s => [s.invoiceNumber, s.customer?.name || 'Walk-in', s.items?.length, `Rs.${s.total}`, s.paymentMethod, new Date(s.createdAt).toLocaleDateString()]),
        headStyles: { fillColor: [99, 102, 241] }, styles: { fontSize: 9 }
      });
      doc.save(`Sales-Report-${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF downloaded!');
    } catch { toast.error('Failed'); }
    finally { setLoading(false); }
  };

  const exportSalesExcel = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports/sales', { params: { startDate, endDate } });
      const data = res.data.sales.map(s => ({
        'Invoice': s.invoiceNumber, 'Customer': s.customer?.name || 'Walk-in',
        'Items Count': s.items?.length, 'Subtotal': s.subtotal, 'Tax': s.tax,
        'Discount': s.discount, 'Total': s.total, 'Payment': s.paymentMethod,
        'Date': new Date(s.createdAt).toLocaleDateString()
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sales');
      XLSX.writeFile(wb, `Sales-${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success('Excel downloaded!');
    } catch { toast.error('Failed'); }
    finally { setLoading(false); }
  };

  const ReportCard = ({ icon, title, desc, onPDF, onExcel }) => (
    <div className="card">
      <div className="flex items-start gap-4">
        <div className="text-3xl">{icon}</div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{desc}</p>
          <div className="flex gap-3 mt-4">
            <button onClick={onPDF} disabled={loading} className="btn-danger text-sm py-2 px-4">📄 Export PDF</button>
            <button onClick={onExcel} disabled={loading} className="btn-primary text-sm py-2 px-4">📊 Export Excel</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reports & Exports</h1>

      {/* Date filter for sales */}
      <div className="card p-4">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Date Range (for Sales Report)</p>
        <div className="flex gap-4">
          <div><label className="label">Start Date</label><input type="date" className="input" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
          <div><label className="label">End Date</label><input type="date" className="input" value={endDate} onChange={e => setEndDate(e.target.value)} /></div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ReportCard icon="📦" title="Inventory Report" desc="Full product list with stock levels, prices, and inventory value." onPDF={exportInventoryPDF} onExcel={exportInventoryExcel} />
        <ReportCard icon="🧾" title="Sales Report" desc="All invoices with customer details, totals, and payment methods." onPDF={exportSalesPDF} onExcel={exportSalesExcel} />
      </div>
    </div>
  );
}
