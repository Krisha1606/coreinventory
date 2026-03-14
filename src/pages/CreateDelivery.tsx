import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function CreateDelivery() {
  const navigate = useNavigate();
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [reference, setReference] = useState('');
  const [items, setItems] = useState([{ productId: '', quantity: 1 }]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [whRes, prodRes] = await Promise.all([
          api.get('/warehouses'),
          api.get('/products')
        ]);
        setWarehouses(whRes.data);
        setProducts(prodRes.data);
      } catch (err) {
        console.error('Failed to fetch data');
      }
    };
    fetchData();
  }, []);

  const addItem = () => setItems([...items, { productId: '', quantity: 1 }]);
  const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));
  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = value;
    setItems(newItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!warehouseId || items.some(i => !i.productId || i.quantity <= 0)) {
       alert('Please fill all fields correctly');
       return;
    }
    
    setIsSaving(true);
    try {
      await api.post('/deliveries', {
        customerName,
        warehouseId,
        referenceNumber: reference,
        items: items.map(i => ({ product_id: i.productId, quantity: i.quantity }))
      });
      navigate('/delivery-orders');
    } catch (err) {
      alert('Failed to create delivery order');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/delivery-orders')} className="size-10 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="text-2xl font-bold">New Delivery Order</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-6 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Customer Name</label>
            <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm" placeholder="e.g. Global Trade Inc" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Source Warehouse</label>
            <select required value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm">
              <option value="">Select a warehouse</option>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.name} ({w.code})</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Reference Number</label>
            <input value={reference} onChange={(e) => setReference(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm" placeholder="e.g. SO-2023-456" />
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">Items to Deliver</h3>
            <button type="button" onClick={addItem} className="text-primary text-sm font-bold flex items-center gap-1 hover:underline">
              <span className="material-symbols-outlined text-lg">add_circle</span> Add Item
            </button>
          </div>

          <table className="w-full text-left">
            <thead>
              <tr className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="pb-3">Product</th>
                <th className="pb-3 w-32">Quantity</th>
                <th className="pb-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="space-y-2">
              {items.map((item, index) => (
                <tr key={index}>
                  <td className="pr-4 py-2">
                    <select required value={item.productId} onChange={(e) => updateItem(index, 'productId', e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2 text-sm">
                      <option value="">Select a product</option>
                      {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                    </select>
                  </td>
                  <td className="py-2">
                    <input required type="number" min="1" value={item.quantity} onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value))} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2 text-sm" />
                  </td>
                  <td className="pl-4 py-2">
                    {items.length > 1 && (
                      <button type="button" onClick={() => removeItem(index)} className="text-slate-400 hover:text-rose-500 transition-colors">
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button type="button" onClick={() => navigate('/delivery-orders')} className="px-6 py-2.5 rounded-lg border border-slate-200 font-bold text-sm hover:bg-slate-50 transition-colors">Cancel</button>
          <button disabled={isSaving} type="submit" className="px-8 py-2.5 rounded-lg bg-primary text-white font-bold text-sm shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50">
            {isSaving ? 'Creating...' : 'Create Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
