import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/dashboard');
        setStats(response.data);
      } catch (err) {
        console.error('Error fetching dashboard:', err);
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading dashboard...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="p-8 space-y-8">
      {/* Top Section */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Inventory Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Aggregated data across all locations.</p>
        </div>
        {/* Low Stock Alert */}
        <div className="flex-1 max-w-md bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-red-100 dark:bg-red-900/40 text-red-600 flex items-center justify-center rounded-lg">
            <span className="material-symbols-outlined fill-1">warning</span>
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-red-900 dark:text-red-200">Low Stock Alert</h4>
            <p className="text-xs text-red-700 dark:text-red-400">{stats?.low_stock_items || 0} items are below the safety threshold and require reordering.</p>
          </div>
          <button className="text-xs font-bold text-red-600 hover:underline">Review All</button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/receipts" className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90">
            <span className="material-symbols-outlined text-sm">download</span>Receipts
          </Link>
          <Link to="/delivery-orders" className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary/20">
            <span className="material-symbols-outlined text-sm">local_shipping</span>Delivery
          </Link>
        </div>
      </div>
      {/* Search Bar */}
      <div className="relative max-w-2xl">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
        <input className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" placeholder="Quick search SKU, batch, or serial number..." type="text" />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600"><span className="material-symbols-outlined">inventory_2</span></div>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Global</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Total Products</p>
          <p className="text-2xl font-bold mt-1 tracking-tight">{stats?.total_products || 0}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-red-200 dark:border-red-900/30 shadow-sm ring-2 ring-red-500/10">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600"><span className="material-symbols-outlined">report</span></div>
            <span className="text-xs font-medium text-red-500 bg-red-50 dark:bg-red-500/10 px-2 py-0.5 rounded-full">Alert</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Low Stock Items</p>
          <p className="text-2xl font-bold mt-1 tracking-tight text-red-600">{stats?.low_stock_items || 0}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600"><span className="material-symbols-outlined">download</span></div>
            <span className="text-xs font-medium text-slate-400 px-2 py-0.5">Queue</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Pending Receipts</p>
          <p className="text-2xl font-bold mt-1 tracking-tight">{stats?.pending_receipts || 0}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600"><span className="material-symbols-outlined">upload</span></div>
            <span className="text-xs font-medium text-slate-400 px-2 py-0.5">Queue</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Pending Deliveries</p>
          <p className="text-2xl font-bold mt-1 tracking-tight">{stats?.pending_deliveries || 0}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300"><span className="material-symbols-outlined">sync_alt</span></div>
            <span className="text-xs font-medium text-slate-400 px-2 py-0.5">Active</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Inter-Whse Transfers</p>
          <p className="text-2xl font-bold mt-1 tracking-tight">{stats?.scheduled_transfers || 0}</p>
        </div>
      </div>

      {/* Smart Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">Smart Filters</h3>
          <button className="text-sm font-semibold text-primary hover:underline">Clear All</button>
        </div>
        <div className="flex flex-wrap items-end gap-6">
          {/* Dropdowns */}
          <div className="flex items-end gap-4">
            <div>
              <label className="block text-[10px] font-bold text-primary uppercase tracking-widest mb-1.5">Target Warehouse</label>
              <select className="h-10 rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 pr-8 text-sm font-medium text-slate-700 dark:text-slate-200 focus:border-primary focus:ring-primary min-w-[160px]">
                <option>All Locations</option>
                <option>Main Warehouse</option>
                <option>Secondary</option>
                <option>Downtown Storage</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-primary uppercase tracking-widest mb-1.5">Document Class</label>
              <select className="h-10 rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 pr-8 text-sm font-medium text-slate-700 dark:text-slate-200 focus:border-primary focus:ring-primary min-w-[160px]">
                <option>All Documents</option>
                <option>Receipts</option>
                <option>Delivery Orders</option>
                <option>Transfers</option>
              </select>
            </div>
          </div>
          {/* Filter Chips */}
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <button className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-colors">
              <span className="material-symbols-outlined text-sm">warning</span>Low Stock
            </button>
            <button className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 transition-colors">
              <span className="material-symbols-outlined text-sm">schedule</span>Incoming Today
            </button>
            <button className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-amber-50 text-amber-600 border border-amber-200 hover:bg-amber-100 transition-colors">
              <span className="material-symbols-outlined text-sm">bolt</span>Expedited
            </button>
            <button className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 transition-colors">
              <span className="material-symbols-outlined text-sm">error</span>Overdue
            </button>
          </div>
          {/* Filter Action Button */}
          <button className="h-10 w-10 flex items-center justify-center rounded-lg bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all shrink-0">
            <span className="material-symbols-outlined">filter_alt</span>
          </button>
        </div>
      </div>

      {/* Recent Operations Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="font-bold text-slate-900 dark:text-white">Recent Operations</h3>
            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500 uppercase">Live Update</span>
          </div>
          <Link className="text-primary text-sm font-semibold hover:underline" to="/move-history">View all moves</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-semibold uppercase text-xs">
              <tr>
                <th className="px-6 py-4">Ref #</th>
                <th className="px-6 py-4">Product / SKU</th>
                <th className="px-6 py-4">Quantity</th>
                <th className="px-6 py-4">Warehouse &amp; Zone</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Last Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {stats?.recent_operations?.length > 0 ? (
                stats.recent_operations.map((op: any) => (
                  <tr key={op.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 font-medium">
                      <div className="flex items-center gap-3">
                        <span className={`material-symbols-outlined text-lg ${
                          op.operation_type === 'RECEIPT' ? 'text-emerald-500' :
                          op.operation_type === 'DELIVERY' ? 'text-primary' :
                          op.operation_type === 'TRANSFER' ? 'text-blue-500' : 'text-purple-500'
                        }`}>
                          {op.operation_type === 'RECEIPT' ? 'download' :
                           op.operation_type === 'DELIVERY' ? 'upload' :
                           op.operation_type === 'TRANSFER' ? 'sync_alt' : 'rule'}
                        </span>
                        {op.operation_type.substring(0, 3)}/{op.reference_id?.substring(0, 5) || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium">{op.product_name}</span>
                        <span className="text-[11px] font-mono text-slate-400">SKU: {op.sku}</span>
                      </div>
                    </td>
                    <td className={`px-6 py-4 font-bold ${op.quantity < 0 ? 'text-red-500' : 'text-slate-700 dark:text-slate-300'}`}>
                      {op.quantity > 0 ? `+${op.quantity}` : op.quantity} Units
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{op.warehouse_name || 'N/A'}</span>
                        <span className="text-slate-400">{op.source_location_name || op.destination_location_name || 'In Transit'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 border border-emerald-200 dark:border-emerald-800">
                        Processed
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-500">
                      {new Date(op.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-400 italic">No recent operations found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/30 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <p className="text-xs text-slate-500">Showing 1 to 4 of 124 results</p>
          <div className="flex items-center gap-2">
            <button className="p-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-50" disabled><span className="material-symbols-outlined text-lg">chevron_left</span></button>
            <button className="p-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800"><span className="material-symbols-outlined text-lg">chevron_right</span></button>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-8">
        <div className="p-6 bg-primary/5 rounded-xl border border-primary/20 flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 text-primary flex items-center justify-center rounded-full"><span className="material-symbols-outlined">auto_fix_high</span></div>
          <div className="flex-1">
            <h4 className="font-bold text-slate-900 dark:text-white">Smart Inventory Adjustment</h4>
            <p className="text-sm text-slate-500">Reconcile 12 detected stock discrepancies across 3 warehouses.</p>
          </div>
          <button className="px-4 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90">Start Sync</button>
        </div>
        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center rounded-full"><span className="material-symbols-outlined">data_exploration</span></div>
          <div className="flex-1">
            <h4 className="font-bold text-slate-900 dark:text-white">Warehouse Insights</h4>
            <p className="text-sm text-slate-500">Analyze throughput and efficiency by location.</p>
          </div>
          <button className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-lg hover:bg-white dark:hover:bg-slate-700">Open Analytics</button>
        </div>
      </div>
    </div>
  );
}
