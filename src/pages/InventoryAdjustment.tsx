import { useEffect, useState } from 'react';
import api from '../services/api';

export default function InventoryAdjustment() {
  const [adjustments, setAdjustments] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    product_id: '',
    location_id: '',
    counted_quantity: 0,
    reason: '',
    reference_number: ''
  });

  const [currentStock, setCurrentStock] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (formData.product_id && formData.location_id) {
       fetchCurrentStock();
    }
  }, [formData.product_id, formData.location_id]);

  const fetchData = async () => {
    try {
      const [adjRes, prodRes, locRes] = await Promise.all([
        api.get('/adjustments'),
        api.get('/products'),
        api.get('/locations')
      ]);
      setAdjustments(adjRes.data);
      setProducts(prodRes.data);
      setLocations(locRes.data);
    } catch (err) {
      setError('Failed to load adjustments data');
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentStock = async () => {
    try {
      const response = await api.get('/products/stock-levels');
      const item = response.data.find((s: any) => s.id === formData.product_id && s.warehouse_id === locations.find(l => l.id === formData.location_id)?.warehouse_id);
      // Note: Backend stock levels API is aggregated by product and warehouse.
      // For precise location stock, we might need a different endpoint, but using this for now.
      setCurrentStock(item ? item.on_hand : 0);
    } catch (err) {
      console.error('Error fetching current stock');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/adjustments', formData);
      fetchData();
      setFormData({ product_id: '', location_id: '', counted_quantity: 0, reason: '', reference_number: '' });
      setCurrentStock(0);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to process adjustment');
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="p-8">
      <header className="flex justify-between items-end mb-8">
        <div><h2 className="text-2xl font-bold tracking-tight">Stock Adjustments</h2><p className="text-sm text-slate-500 mt-1">Manage and reconcile inventory discrepancies across your warehouses.</p></div>
        <div className="flex gap-3"><button className="flex items-center gap-2 px-4 py-2 text-sm font-semibold border border-slate-300 rounded-lg hover:bg-slate-50"><span className="material-symbols-outlined text-[18px]">file_download</span>Export</button><button className="flex items-center gap-2 px-4 py-2 text-sm font-bold bg-primary text-white rounded-lg hover:bg-primary/90 shadow-lg shadow-primary/20"><span className="material-symbols-outlined text-[18px]">add</span>New Adjustment</button></div>
      </header>
      {/* Search Bar */}
      <div className="relative max-w-2xl mb-8">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
        <input className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" placeholder="Search adjustments, reference, or product..." type="text" />
      </div>
      <div className="grid grid-cols-12 gap-8">
        <section className="col-span-12 xl:col-span-8">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center"><h3 className="font-bold">Recent Adjustments</h3></div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50"><tr><th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Reference</th><th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th><th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Product</th><th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Location</th><th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Recorded</th><th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Counted</th><th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Diff</th><th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Status</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={8} className="px-6 py-4 text-center text-slate-500">Loading adjustments...</td></tr>
                  ) : adjustments.length > 0 ? (
                    adjustments.map(r => (
                      <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 text-sm font-bold text-primary">{r.reference_number || `ADJ-${r.id.substring(0,8)}`}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{new Date(r.created_at).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-sm font-medium">{r.product_name}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{r.location_name}</td>
                        <td className="px-6 py-4 text-sm text-right font-medium">{r.recorded_quantity}</td>
                        <td className="px-6 py-4 text-sm text-right font-medium">{r.counted_quantity}</td>
                        <td className={`px-6 py-4 text-sm text-right font-bold ${r.difference < 0 ? 'text-red-500' : r.difference > 0? 'text-green-500' : 'text-slate-400'}`}>
                          {r.difference > 0 ? `+${r.difference}` : r.difference}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`px-2.5 py-1 text-[11px] font-bold bg-emerald-100 text-emerald-700 rounded-full`}>DONE</span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan={8} className="px-6 py-4 text-center text-slate-400 italic">No adjustments found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="p-4 bg-slate-50 flex justify-between items-center text-xs font-bold text-slate-500 uppercase"><span>Showing 4 of 24 records</span><div className="flex gap-2"><button className="p-1 hover:text-primary"><span className="material-symbols-outlined">chevron_left</span></button><button className="p-1 hover:text-primary"><span className="material-symbols-outlined">chevron_right</span></button></div></div>
          </div>
        </section>
        <aside className="col-span-12 xl:col-span-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-primary/20 sticky top-8">
            <div className="p-6 border-b border-slate-100"><h3 className="text-lg font-bold flex items-center gap-2"><span className="material-symbols-outlined text-primary">edit_note</span>New Adjustment Panel</h3><p className="text-sm text-slate-500 mt-1">Record physical inventory counts.</p></div>
            {error && <div className="mx-6 mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-xs font-medium border border-red-100">{error}</div>}
            <form onSubmit={handleCreate} className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Select Product</label>
                <select 
                  className="w-full bg-slate-50 border-slate-200 rounded-lg text-sm py-3 focus:ring-primary"
                  value={formData.product_id}
                  onChange={(e) => setFormData({...formData, product_id: e.target.value})}
                  required
                >
                  <option value="">Select Product</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Select Location</label>
                <select 
                  className="w-full bg-slate-50 border-slate-200 rounded-lg text-sm py-3 focus:ring-primary"
                  value={formData.location_id}
                  onChange={(e) => setFormData({...formData, location_id: e.target.value})}
                  required
                >
                   <option value="">Select Location</option>
                  {locations.map(l => <option key={l.id} value={l.id}>{l.name} ({l.code})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">System Qty</label>
                  <input className="w-full bg-slate-100 border-slate-200 rounded-lg text-sm py-3 font-bold text-slate-500 cursor-not-allowed" readOnly type="text" value={currentStock} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Counted Qty</label>
                  <input 
                    className="w-full bg-slate-50 border-slate-200 rounded-lg text-sm py-3 focus:ring-primary font-bold" 
                    placeholder="0" 
                    type="number" 
                    value={formData.counted_quantity}
                    onChange={(e) => setFormData({...formData, counted_quantity: parseInt(e.target.value)})}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Reason for Adjustment</label>
                <textarea 
                  className="w-full bg-slate-50 border-slate-200 rounded-lg text-sm py-3 focus:ring-primary resize-none" 
                  placeholder="Explain the discrepancy..." 
                  rows={3} 
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                />
              </div>
              <div className="pt-4 flex flex-col gap-3">
                <button 
                  className="w-full bg-primary text-white font-bold py-3 rounded-lg hover:bg-primary/90 shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50" 
                  type="submit"
                  disabled={saving}
                >
                  <span className="material-symbols-outlined text-[20px]">check_circle</span>
                  {saving ? 'Processing...' : 'Confirm Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}
