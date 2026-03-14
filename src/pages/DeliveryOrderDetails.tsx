import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function DeliveryOrderDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState<any>(null);
  const [locations, setLocations] = useState<any[]>([]);
  const [selectedLoc, setSelectedLoc] = useState('');
  const [loading, setLoading] = useState(true);
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [deliveryRes, locationsRes] = await Promise.all([
        api.get(`/deliveries/${id}`),
        api.get('/locations')
      ]);
      setDelivery(deliveryRes.data);
      setLocations(locationsRes.data.filter((l: any) => l.warehouse_id === deliveryRes.data.warehouse_id));
      if (locationsRes.data.length > 0) setSelectedLoc(locationsRes.data[0].id);
    } catch (err) {
      setError('Failed to load delivery details');
    } finally {
      setLoading(false);
    }
  };

  const handleValidate = async () => {
    if (!selectedLoc) return setError('Please select a source location');
    setValidating(true);
    try {
      await api.post(`/deliveries/${id}/validate`, { source_location_id: selectedLoc });
      fetchData(); // Refresh state
    } catch (err: any) {
      setError(err.response?.data?.error || 'Validation failed');
    } finally {
      setValidating(false);
    }
  };

  if (loading) return <div className="p-10 text-center">Loading order details...</div>;
  if (!delivery) return <div className="p-10 text-center">Delivery order not found</div>;

  const refId = delivery.reference_number || `OUT-${delivery.id.substring(0, 8)}`;
  const statusStep = ['draft', 'waiting', 'ready', 'done'].indexOf(delivery.status.toLowerCase());
  return (
    <div className="overflow-y-auto flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <nav className="flex text-sm text-slate-500 items-center gap-2">
              <Link className="hover:text-primary transition-colors" to="/delivery-orders">Delivery Orders</Link>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span className="text-slate-900 dark:text-slate-100 font-medium">{refId}</span>
            </nav>
            <h2 className="text-2xl font-bold tracking-tight">{refId}</h2>
          </div>
          <div className="flex items-center gap-3">
            {delivery.status !== 'done' && (
              <button 
                onClick={handleValidate} 
                disabled={validating}
                className="px-4 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {validating ? 'Validating...' : 'Validate'}
              </button>
            )}
            <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">print</span>Print
            </button>
            <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-red-600 font-bold rounded-lg hover:bg-red-50 transition-colors">Cancel</button>
          </div>
        </div>
      </header>
      <div className="p-8 max-w-6xl mx-auto w-full space-y-6">
        {/* Progress Bar */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center w-full">
            <div className="flex flex-1 items-center">
              {['Draft', 'Waiting', 'Ready', 'Done'].map((step, i) => (
                <div key={step} className={`flex flex-col items-center flex-1 ${i < 3 ? 'relative' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 ${i < statusStep ? 'bg-primary text-white' : i === statusStep ? 'border-4 border-primary bg-white dark:bg-slate-900' : 'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400'}`}>
                    {i < statusStep ? <span className="material-symbols-outlined text-sm">check</span> : i === statusStep ? <div className="w-2 h-2 rounded-full bg-primary"></div> : <span className="material-symbols-outlined text-sm">circle</span>}
                  </div>
                  <span className={`mt-2 text-xs font-bold ${i === statusStep ? 'text-primary' : i < statusStep ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400'}`}>{step}</span>
                  {i < 3 && <div className={`absolute left-1/2 w-full h-1 ${i < statusStep ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-700'} top-4 -z-0`}></div>}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-12 text-center text-sm text-slate-500">Scheduled Date: <span className="font-bold text-slate-900 dark:text-slate-100">{new Date(delivery.created_at).toLocaleString()}</span></div>
        </div>
        {/* Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white dark:bg-slate-900 rounded-xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Customer</label>
              <input className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm cursor-not-allowed" readOnly value={delivery.customer_name} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Source Location (Pick From)</label>
              {delivery.status === 'done' ? (
                <input className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm cursor-not-allowed" readOnly value="Picked & Shipped" />
              ) : (
                <select 
                  value={selectedLoc} 
                  onChange={(e) => setSelectedLoc(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-primary text-sm"
                >
                  <option value="">Select a location</option>
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.name} ({loc.code})</option>
                  ))}
                </select>
              )}
            </div>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Warehouse</label>
              <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm font-medium">{delivery.warehouse_name}</div>
            </div>
            <div className="space-y-2">
               <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Operation Type</label>
               <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm font-medium">Delivery Order</div>
            </div>
          </div>
        </div>
        {/* Tabs & Table */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="flex border-b border-slate-200 dark:border-slate-800">
            <button className="px-8 py-4 text-sm font-bold border-b-2 border-primary text-primary">Operations</button>
            <button className="px-8 py-4 text-sm font-medium text-slate-500 hover:text-slate-700">Additional Info</button>
            <button className="px-8 py-4 text-sm font-medium text-slate-500 hover:text-slate-700">Note</button>
          </div>
          <table className="w-full text-left border-collapse">
            <thead><tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 uppercase text-[11px] font-bold tracking-wider"><th className="px-8 py-4">Product</th><th className="px-8 py-4">Demand</th><th className="px-8 py-4">Reserved</th><th className="px-8 py-4 text-right">Done</th></tr></thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {delivery.items && delivery.items.map((item: any) => (
                <tr key={item.id}>
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-slate-100 dark:bg-slate-800 rounded flex items-center justify-center">
                        <span className="material-symbols-outlined text-slate-400">inventory_2</span>
                      </div>
                      <div>
                        <p className="font-medium">{item.product_name}</p>
                        <p className="text-xs text-slate-500">SKU: {item.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-4 font-medium text-slate-600 dark:text-slate-400">{item.quantity} Units</td>
                  <td className="px-8 py-4 font-medium text-slate-600 dark:text-slate-400">{delivery.status === 'done' ? item.quantity : item.quantity} Units</td>
                  <td className="px-8 py-4 text-right">
                    <input 
                      className="w-24 ml-auto px-3 py-1 bg-slate-50 dark:bg-slate-800 border-none rounded text-right focus:ring-1 focus:ring-primary text-sm font-bold" 
                      type="number" 
                      readOnly={delivery.status === 'done'}
                      defaultValue={delivery.status === 'done' ? item.quantity : 0} 
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 bg-slate-50/50 dark:bg-slate-800/20 border-t border-slate-100 dark:border-slate-800">
            <button className="text-primary text-sm font-bold flex items-center gap-1 hover:underline"><span className="material-symbols-outlined text-base">add_circle</span>Add a line</button>
          </div>
        </div>
        {/* Bottom: Activity Log & Valuation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2"><span className="material-symbols-outlined text-slate-400">history</span>Activity Log</h3>
            <div className="space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
              <div className="relative pl-10"><div className="absolute left-1.5 top-1 w-3.5 h-3.5 rounded-full bg-primary border-2 border-white dark:border-slate-900 z-10"></div><p className="text-sm font-semibold">Order confirmed by Alex Chen</p><p className="text-xs text-slate-500 mt-1">Today, 09:45 AM</p></div>
              <div className="relative pl-10"><div className="absolute left-1.5 top-1 w-3.5 h-3.5 rounded-full bg-slate-300 dark:bg-slate-700 border-2 border-white dark:border-slate-900 z-10"></div><p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Inventory reserved (Waiting → Ready)</p><p className="text-xs text-slate-500 mt-1">Today, 09:46 AM</p></div>
              <div className="relative pl-10"><div className="absolute left-1.5 top-1 w-3.5 h-3.5 rounded-full bg-slate-300 dark:bg-slate-700 border-2 border-white dark:border-slate-900 z-10"></div><p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Packing slip printed</p><p className="text-xs text-slate-500 mt-1">Today, 10:12 AM</p></div>
            </div>
          </div>
          <div className="bg-primary text-white rounded-xl shadow-lg p-6 relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8"><p className="font-medium opacity-80 uppercase text-[10px] tracking-widest">Inventory Valuation</p><span className="material-symbols-outlined opacity-50">account_balance_wallet</span></div>
              <div className="space-y-1"><p className="text-3xl font-bold">$12,450.00</p><p className="text-xs opacity-80">Total value of current delivery items</p></div>
              <div className="mt-8 pt-6 border-t border-white/10 space-y-3">
                <div className="flex justify-between text-sm"><span className="opacity-70">Total Demand</span><span className="font-bold">17 Units</span></div>
                <div className="flex justify-between text-sm"><span className="opacity-70">Shipment Weight</span><span className="font-bold">24.5 kg</span></div>
              </div>
            </div>
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute -left-10 -top-10 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
