import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function CreateProduct() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    uom: 'pcs',
    reorder_level: 0,
    initial_stock: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!formData.name || !formData.sku) {
      return setError('Name and SKU are required');
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/products', {
        name: formData.name,
        sku: formData.sku,
        category: formData.category,
        uom: formData.uom,
        reorder_level: formData.reorder_level
      });
      navigate('/dashboard'); // or to products list if exists
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create product');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h2 className="text-2xl font-bold tracking-tight">Create New Product</h2>
          <p className="text-sm text-slate-500 mt-1">Add a new item to your inventory system.</p>
        </header>
        <div className="space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-xl text-center font-medium border border-red-100 dark:border-red-900/30">
              {error}
            </div>
          )}
          {/* Product Information */}
          <section className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              <span className="material-symbols-outlined text-primary">info</span>
              <h3 className="text-lg font-bold">Product Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Product Name</label>
                <input name="name" value={formData.name} onChange={handleChange} disabled={loading} className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-primary focus:border-primary px-4 py-3 transition-all" placeholder="Enter product name" type="text" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">SKU / Code</label>
                <input name="sku" value={formData.sku} onChange={handleChange} disabled={loading} className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-primary focus:border-primary px-4 py-3 transition-all" placeholder="e.g. PROD-1001" type="text" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Category</label>
                <select name="category" value={formData.category} onChange={handleChange} disabled={loading} className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-primary focus:border-primary px-4 py-3 transition-all">
                  <option value="">Select a category</option>
                  <option value="electronics">Electronics</option>
                  <option value="furniture">Furniture</option>
                  <option value="office">Office Supplies</option>
                  <option value="hardware">Hardware</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Unit of Measure</label>
                <select name="uom" value={formData.uom} onChange={handleChange} disabled={loading} className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-primary focus:border-primary px-4 py-3 transition-all">
                  <option value="pcs">Pieces (pcs)</option>
                  <option value="kg">Kilograms (kg)</option>
                  <option value="m">Meters (m)</option>
                  <option value="box">Box</option>
                </select>
              </div>
            </div>
          </section>
          {/* Inventory Details */}
          <section className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              <span className="material-symbols-outlined text-primary">inventory</span>
              <h3 className="text-lg font-bold">Inventory Details</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Reorder Level</label>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tighter">Safety Stock</span>
                </div>
                <input name="reorder_level" value={formData.reorder_level} onChange={handleChange} disabled={loading} className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-primary focus:border-primary px-4 py-3 transition-all" placeholder="0" type="number" />
              </div>
            </div>
          </section>
          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-4 pt-4">
            <button onClick={() => navigate('/dashboard')} disabled={loading} className="px-8 py-3 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-600 dark:text-slate-400">Cancel</button>
            <button onClick={handleSave} disabled={loading} className="px-10 py-3 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all disabled:opacity-50">
              {loading ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
