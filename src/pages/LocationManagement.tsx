import { useEffect, useState } from 'react';
import api from '../services/api';

export default function LocationManagement() {
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations');
      setLocations(response.data);
    } catch (err) {
      setError('Failed to load locations');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Location Management</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Configure specific storage zones, aisles, or bins within your warehouses to optimize picking and storage paths.
          </p>
        </div>
        <button className="flex items-center gap-2 h-10 bg-primary text-white px-5 rounded-lg text-sm font-bold hover:bg-primary/90 shadow-sm shadow-primary/20 shrink-0">
          <span className="material-symbols-outlined text-sm">add</span>Add Location
        </button>
      </div>
      {/* Search Bar */}
      <div className="relative max-w-2xl mb-6">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
        <input className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" placeholder="Search zones, aisles, or bins..." type="text" />
      </div>
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-200">
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Location Name</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Short Code</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Warehouse</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-center">Status</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={5} className="px-6 py-10 text-center text-slate-500">Loading...</td></tr>
            ) : locations.length > 0 ? (
              locations.map(l => (
                <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${l.is_active ? 'bg-primary' : 'bg-slate-300'}`}></div>
                      <span className="font-medium">{l.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-slate-500 font-mono text-xs">{l.code}</td>
                  <td className="px-6 py-5">
                    <span className="inline-flex px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">{l.warehouse_name || l.warehouse_id}</span>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${l.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {l.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right space-x-3">
                    <button className="text-primary hover:text-primary/80 text-sm font-bold">Edit</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={5} className="px-6 py-10 text-center text-slate-500">No locations found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-500 text-sm font-semibold">Total Locations</p>
            <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-lg">location_on</span>
          </div>
          <p className="text-3xl font-black">124</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-500 text-sm font-semibold">Active Zones</p>
            <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-lg">grid_view</span>
          </div>
          <p className="text-3xl font-black">86</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-500 text-sm font-semibold">Full Capacity %</p>
            <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-lg">inventory</span>
          </div>
          <p className="text-3xl font-black">72%</p>
        </div>
      </div>
    </div>
  );
}
