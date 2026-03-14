import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function DeliveryOrdersList() {
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const fetchDeliveries = async () => {
    try {
      const response = await api.get('/deliveries');
      setDeliveries(response.data);
    } catch (err) {
      setError('Failed to load delivery orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'done': return 'emerald';
      case 'ready': return 'blue';
      case 'waiting': return 'amber';
      case 'draft': return 'slate';
      case 'cancelled': return 'rose';
      default: return 'slate';
    }
  };
  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Sub-header */}
      <div className="bg-white dark:bg-slate-900 px-8 pt-4 shrink-0 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Delivery Orders</h2>
          <Link to="/delivery-orders/new" className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors">
            <span className="material-symbols-outlined text-[18px]">add</span>New Delivery Order
          </Link>
        </div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-1">
            <a className="px-4 py-2 text-sm font-bold border-b-2 border-primary text-primary" href="#">All</a>
            <a className="px-4 py-2 text-sm font-medium text-slate-500 border-b-2 border-transparent hover:text-slate-900" href="#">Draft</a>
            <a className="px-4 py-2 text-sm font-medium text-slate-500 border-b-2 border-transparent hover:text-slate-900" href="#">Ready</a>
            <a className="px-4 py-2 text-sm font-medium text-slate-500 border-b-2 border-transparent hover:text-slate-900" href="#">Done</a>
            <a className="px-4 py-2 text-sm font-medium text-slate-500 border-b-2 border-transparent hover:text-slate-900" href="#">Cancelled</a>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-sm font-medium">
              <span className="material-symbols-outlined text-[18px]">download</span>Export
            </button>
            <button className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-sm font-medium">
              <span className="material-symbols-outlined text-[18px]">filter_list</span>Filters
            </button>
          </div>
        </div>
      </div>
      {/* Search Bar */}
      <div className="px-8 py-4 shrink-0">
        <div className="relative max-w-2xl">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
          <input className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" placeholder="Search reference or contact..." type="text" />
        </div>
      </div>
      {/* Table */}
      <div className="flex-1 overflow-auto p-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <th className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 w-10"><input className="rounded border-slate-300 text-primary focus:ring-primary" type="checkbox" /></th>
                <th className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">Reference</th>
                <th className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">From</th>
                <th className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">To</th>
                <th className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">Contact</th>
                <th className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">Scheduled Date</th>
                <th className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr><td colSpan={7} className="px-6 py-10 text-center text-slate-500">Loading orders...</td></tr>
              ) : deliveries.length > 0 ? (
                deliveries.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4"><input className="rounded border-slate-300 text-primary" type="checkbox" /></td>
                    <td className="px-6 py-4 font-bold text-sm tracking-tight">
                      <Link to={`/delivery-orders/${row.id}`} className="text-primary hover:underline cursor-pointer">
                        {row.reference_number || `OUT-${row.id.substring(0, 8)}`}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{row.warehouse_name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">Customer Location</td>
                    <td className="px-6 py-4 text-sm font-medium">{row.customer_name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                      {new Date(row.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-${getStatusColor(row.status)}-100 text-${getStatusColor(row.status)}-700 dark:bg-${getStatusColor(row.status)}-900/30 dark:text-${getStatusColor(row.status)}-400`}>
                        {row.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={7} className="px-6 py-10 text-center text-slate-400 italic">No delivery orders found.</td></tr>
              )}
            </tbody>
          </table>
          <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/30 flex items-center justify-between">
            <p className="text-xs text-slate-500 font-medium">Showing 1 to 5 of 48 entries</p>
            <div className="flex items-center gap-1">
              <button className="p-1.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600"><span className="material-symbols-outlined text-[18px]">chevron_left</span></button>
              <button className="px-3 py-1.5 rounded bg-primary text-white text-xs font-bold">1</button>
              <button className="px-3 py-1.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 text-xs font-bold">2</button>
              <button className="p-1.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600"><span className="material-symbols-outlined text-[18px]">chevron_right</span></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
