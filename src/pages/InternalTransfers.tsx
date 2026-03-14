import { useEffect, useState } from 'react';
import api from '../services/api';

export default function InternalTransfers() {
  const [transfers, setTransfers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    source_location_id: '',
    destination_location_id: '',
    product_id: '',
    quantity: 0,
    reference_number: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [transRes, prodRes, locRes] = await Promise.all([
        api.get('/transfers'),
        api.get('/products'),
        api.get('/locations')
      ]);
      setTransfers(transRes.data);
      setProducts(prodRes.data);
      setLocations(locRes.data);
    } catch (err) {
      setError('Failed to load transfers data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/transfers', formData);
      fetchData();
      setFormData({ source_location_id: '', destination_location_id: '', product_id: '', quantity: 0, reference_number: '' });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create transfer');
    } finally {
      setSaving(false);
    }
  };

  const handleValidate = async (id: string) => {
    try {
      await api.post(`/transfers/${id}/validate`);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Validation failed');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'done': return 'emerald';
      case 'draft': return 'slate';
      case 'cancelled': return 'rose';
      default: return 'blue';
    }
  };
  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div><h2 className="text-2xl font-bold tracking-tight">Internal Transfers</h2><p className="text-sm text-slate-500">Move stock between warehouses, locations, or racks.</p></div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white font-bold rounded-lg shadow-sm hover:bg-primary/90"><span className="material-symbols-outlined text-lg">add</span>New Transfer</button>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full"><span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span><input className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-primary text-sm" placeholder="Search by reference, product, or location..." type="text" /></div>
        <div className="flex items-center gap-2"><button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50"><span className="material-symbols-outlined text-lg">filter_list</span>Filters</button><button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50"><span className="material-symbols-outlined text-lg">calendar_today</span>Date Range</button></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="p-5 border-b border-slate-100"><h3 className="font-bold">Recent Transfers</h3></div>
            <table className="w-full text-left">
              <thead className="bg-slate-50"><tr><th className="px-5 py-3 text-[11px] font-bold uppercase text-slate-400 tracking-wider">Reference</th><th className="px-5 py-3 text-[11px] font-bold uppercase text-slate-400 tracking-wider">Locations</th><th className="px-5 py-3 text-[11px] font-bold uppercase text-slate-400 tracking-wider">Product</th><th className="px-5 py-3 text-[11px] font-bold uppercase text-slate-400 tracking-wider text-center">Qty</th><th className="px-5 py-3 text-[11px] font-bold uppercase text-slate-400 tracking-wider text-center">Status</th><th className="px-5 py-3 text-[11px] font-bold uppercase text-slate-400 tracking-wider">Date</th></tr></thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading ? (
                  <tr><td colSpan={6} className="px-5 py-4 text-center text-slate-500">Loading transfers...</td></tr>
                ) : transfers.length > 0 ? (
                  transfers.map(r => (
                    <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4 text-sm font-bold text-primary">{r.reference_number || `INT-${r.id.substring(0,8)}`}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500">{r.source_location_name}</span>
                          <span className="material-symbols-outlined text-xs text-slate-300">arrow_forward</span>
                          <span className="text-xs font-medium">{r.destination_location_name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm font-medium">{r.product_name}</td>
                      <td className="px-5 py-4 text-center text-sm font-bold">{r.quantity}</td>
                      <td className="px-5 py-4 text-center">
                        <span className={`px-2 py-1 rounded text-[10px] font-black uppercase bg-${getStatusColor(r.status)}-100 text-${getStatusColor(r.status)}-700`}>
                          {r.status}
                        </span>
                        {r.status === 'draft' && (
                          <button 
                            onClick={() => handleValidate(r.id)}
                            className="ml-2 text-[10px] font-bold text-primary hover:underline"
                          >
                            VALIDATE
                          </button>
                        )}
                      </td>
                      <td className="px-5 py-4 text-[11px] text-slate-500">{new Date(r.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={6} className="px-5 py-4 text-center text-slate-400 italic">No transfers found.</td></tr>
                )}
              </tbody>
            </table>
            <div className="p-4 bg-slate-50 flex justify-between items-center border-t border-slate-100"><p className="text-xs text-slate-500 font-medium">Showing 3 of 158 transfers</p><div className="flex gap-2"><button className="p-1.5 border border-slate-200 rounded-lg hover:bg-white"><span className="material-symbols-outlined text-sm">chevron_left</span></button><button className="p-1.5 border border-slate-200 rounded-lg hover:bg-white"><span className="material-symbols-outlined text-sm">chevron_right</span></button></div></div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl p-6">
            <div className="flex justify-between items-center mb-6"><h3 className="font-bold text-lg">New Transfer</h3><button className="text-slate-400 hover:text-slate-600"><span className="material-symbols-outlined">close</span></button></div>
            <form onSubmit={handleCreate} className="space-y-5">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Product</label>
                <select 
                  className="w-full bg-slate-50 border-none rounded-lg py-2.5 text-sm font-medium"
                  value={formData.product_id}
                  onChange={(e) => setFormData({...formData, product_id: e.target.value})}
                  required
                >
                  <option value="">Select Product</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Source Location</label>
                <select 
                  className="w-full bg-slate-50 border-none rounded-lg py-2.5 text-sm font-medium"
                  value={formData.source_location_id}
                  onChange={(e) => setFormData({...formData, source_location_id: e.target.value})}
                  required
                >
                  <option value="">Select Source</option>
                  {locations.map(l => <option key={l.id} value={l.id}>{l.name} ({l.code})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Destination Location</label>
                <select 
                  className="w-full bg-slate-50 border-none rounded-lg py-2.5 text-sm font-medium"
                  value={formData.destination_location_id}
                  onChange={(e) => setFormData({...formData, destination_location_id: e.target.value})}
                  required
                >
                  <option value="">Select Destination</option>
                  {locations.map(l => <option key={l.id} value={l.id}>{l.name} ({l.code})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Quantity</label>
                  <input 
                    className="w-full bg-slate-50 border-none rounded-lg py-2.5 text-sm" 
                    type="number" 
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value)})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Reference</label>
                  <input 
                    className="w-full bg-slate-50 border-none rounded-lg py-2.5 text-sm" 
                    type="text" 
                    placeholder="Ref #"
                    value={formData.reference_number}
                    onChange={(e) => setFormData({...formData, reference_number: e.target.value})}
                  />
                </div>
              </div>
              <div className="pt-6 flex flex-col gap-2">
                <button 
                  className="w-full py-2.5 bg-primary text-white font-bold rounded-lg shadow-lg disabled:opacity-50" 
                  type="submit"
                  disabled={saving}
                >
                  {saving ? 'Creating...' : 'Create Transfer'}
                </button>
              </div>
            </form>
          </div>
          <div className="bg-gradient-to-br from-primary to-blue-700 rounded-xl p-6 text-white shadow-lg overflow-hidden relative">
            <span className="material-symbols-outlined absolute -right-4 -bottom-4 text-white/10" style={{fontSize:'8rem'}}>warehouse</span>
            <div className="relative z-10 space-y-4"><h4 className="font-bold">Warehouse Load</h4><div className="space-y-2"><div className="flex justify-between text-xs font-medium text-white/80"><span>Main Warehouse</span><span>84%</span></div><div className="w-full bg-white/20 h-1.5 rounded-full"><div className="bg-white h-full rounded-full" style={{width:'84%'}}></div></div></div><div className="space-y-2"><div className="flex justify-between text-xs font-medium text-white/80"><span>Production Floor</span><span>42%</span></div><div className="w-full bg-white/20 h-1.5 rounded-full"><div className="bg-white h-full rounded-full" style={{width:'42%'}}></div></div></div></div>
          </div>
        </div>
      </div>
    </div>
  );
}
