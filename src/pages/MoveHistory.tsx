import { useEffect, useState } from 'react';
import api from '../services/api';

export default function MoveHistory() {
  const [moves, setMoves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMoves = async () => {
      try {
        const response = await api.get('/movements');
        setMoves(response.data);
      } catch (err) {
        setError('Failed to load move history');
      } finally {
        setLoading(false);
      }
    };
    fetchMoves();
  }, []);
  return (
    <div className="flex-1 overflow-auto p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Move History</h2>
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
            <button className="h-10 w-10 flex items-center justify-center bg-primary text-white">
              <span className="material-symbols-outlined text-lg">view_list</span>
            </button>
            <button className="h-10 w-10 flex items-center justify-center bg-white dark:bg-slate-800 text-slate-400 hover:text-slate-600 border-l border-slate-200 dark:border-slate-700">
              <span className="material-symbols-outlined text-lg">grid_view</span>
            </button>
          </div>
          <button className="flex items-center gap-2 h-10 bg-primary text-white px-4 rounded-lg text-sm font-bold hover:bg-primary/90 shadow-sm shadow-primary/20">
            <span className="material-symbols-outlined text-sm">add</span>New Move
          </button>
        </div>
      </div>
      {/* Search Bar */}
      <div className="relative max-w-2xl">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
        <input className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" placeholder="Search reference, contact or location..." type="text" />
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead><tr className="border-b border-slate-200"><th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Reference</th><th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Date</th><th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Contact</th><th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">From</th><th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">To</th><th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Quantity</th><th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
               <tr><td colSpan={7} className="px-6 py-4 text-center text-slate-500">Loading moves...</td></tr>
            ) : moves.length > 0 ? (
              moves.map(m => (
                <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-semibold text-primary">{m.operation_type.substring(0, 3)}/{m.reference_id?.substring(0, 5) || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{new Date(m.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-sm font-medium">{m.product_name}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{m.source_location_name || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{m.destination_location_name || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm font-medium">{m.quantity}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700`}>
                      Completed
                    </span>
                  </td>
                </tr>
              ))
            ) : (
                <tr><td colSpan={7} className="px-6 py-4 text-center text-slate-400 italic">No moves recorded yet.</td></tr>
            )}
          </tbody>
        </table>
        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between"><p className="text-sm text-slate-500">Showing 1 to 5 of 124 moves</p><div className="flex items-center gap-2"><button className="size-8 flex items-center justify-center rounded border border-slate-200 text-slate-400 cursor-not-allowed"><span className="material-symbols-outlined text-[18px]">chevron_left</span></button><button className="size-8 flex items-center justify-center rounded bg-primary text-white font-bold text-xs">1</button><button className="size-8 flex items-center justify-center rounded border border-slate-200 text-slate-600 text-xs font-medium">2</button><button className="size-8 flex items-center justify-center rounded border border-slate-200 text-slate-600 text-xs font-medium">3</button><button className="size-8 flex items-center justify-center rounded border border-slate-200 text-slate-600"><span className="material-symbols-outlined text-[18px]">chevron_right</span></button></div></div>
      </div>
    </div>
  );
}
