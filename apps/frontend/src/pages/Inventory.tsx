import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, AlertTriangle, CheckCircle, Clock, Plus, X, TrendingDown } from 'lucide-react';
import { inventoryAPI } from '../services/api';

interface InventoryItem {
  _id: string;
  productName: string;
  currentStock: number;
  minStockLevel: number;
  reorderQuantity: number;
  dailySalesRate: number;
  predictedStockoutDays: number;
  unit: string;
  category: string;
}

export default function Inventory() {
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({
    productName: '', currentStock: 0, minStockLevel: 10,
    reorderQuantity: 50, dailySalesRate: 0, unit: 'piece', category: 'General',
  });
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => inventoryAPI.list().then(r => r.data.data),
    refetchInterval: 60000,
  });

  const addMutation = useMutation({
    mutationFn: (item: any) => inventoryAPI.add(item),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['inventory'] }); setShowAdd(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => inventoryAPI.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['inventory'] }),
  });

  const getStatusConfig = (days: number) => {
    if (days <= 2) return { label: 'Critical', color: 'red', bg: 'bg-red-50', border: 'border-red-200', icon: AlertTriangle, dot: 'bg-red-500' };
    if (days <= 5) return { label: 'Low', color: 'yellow', bg: 'bg-yellow-50', border: 'border-yellow-200', icon: Clock, dot: 'bg-yellow-500' };
    return { label: 'Healthy', color: 'green', bg: 'bg-green-50', border: 'border-green-200', icon: CheckCircle, dot: 'bg-green-500' };
  };

  const inventory: InventoryItem[] = data?.inventory || [];
  const alerts = data?.alerts || [];
  const warnings = data?.warnings || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Inventory Intelligence</h1>
          <p className="text-sm text-gray-500">AI-powered stock predictions & alerts</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-[#00BAF2] to-[#002970] text-white px-4 py-2 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Add Item
        </button>
      </div>

      {/* Summary Badges */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Critical Stock', count: alerts.length, color: 'red', desc: '≤2 days left' },
          { label: 'Low Stock', count: warnings.length, color: 'yellow', desc: '3-5 days left' },
          { label: 'Healthy Stock', count: data?.healthy?.length || 0, color: 'green', desc: '5+ days left' },
        ].map((s) => (
          <div key={s.label}
            className={`bg-${s.color}-50 border border-${s.color}-200 rounded-2xl p-4`}>
            <div className={`text-3xl font-bold text-${s.color}-600`}>{s.count}</div>
            <div className={`text-sm font-medium text-${s.color}-700`}>{s.label}</div>
            <div className={`text-xs text-${s.color}-500 mt-0.5`}>{s.desc}</div>
          </div>
        ))}
      </div>

      {/* Critical Alerts Banner */}
      {alerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-50 border border-red-200 rounded-2xl p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h3 className="font-semibold text-red-700">Urgent Restock Needed</h3>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {alerts.map((item: InventoryItem) => (
              <div key={item._id} className="bg-white rounded-xl p-3 border border-red-100">
                <p className="text-sm font-medium text-gray-800 truncate">{item.productName}</p>
                <p className="text-xs text-red-600 mt-1">
                  {item.currentStock} {item.unit}s left · {item.predictedStockoutDays} day{item.predictedStockoutDays !== 1 ? 's' : ''} remaining
                </p>
                <p className="text-xs text-gray-500">Reorder: {item.reorderQuantity} units</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">All Items ({inventory.length})</h3>
        </div>
        {isLoading ? (
          <div className="p-8 text-center text-gray-400">Loading inventory...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-4 text-xs font-semibold text-gray-500">Product</th>
                  <th className="text-right p-4 text-xs font-semibold text-gray-500">Stock</th>
                  <th className="text-right p-4 text-xs font-semibold text-gray-500">Daily Sales</th>
                  <th className="text-right p-4 text-xs font-semibold text-gray-500">Days Left</th>
                  <th className="text-center p-4 text-xs font-semibold text-gray-500">Status</th>
                  <th className="text-right p-4 text-xs font-semibold text-gray-500">Reorder</th>
                  <th className="p-4" />
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => {
                  const status = getStatusConfig(item.predictedStockoutDays);
                  const pct = Math.min(100, (item.currentStock / Math.max(item.reorderQuantity, 1)) * 100);
                  return (
                    <tr key={item._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${status.dot}`} />
                          <div>
                            <p className="font-medium text-gray-800">{item.productName}</p>
                            <p className="text-xs text-gray-400">{item.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <p className="font-semibold text-gray-800">{item.currentStock}</p>
                        <p className="text-xs text-gray-400">{item.unit}s</p>
                        <div className="w-16 h-1 bg-gray-100 rounded-full mt-1 ml-auto">
                          <div className={`h-full rounded-full ${status.dot}`} style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td className="p-4 text-right text-gray-600 text-xs">
                        <TrendingDown className="w-3 h-3 inline mr-1 text-gray-400" />
                        {item.dailySalesRate}/day
                      </td>
                      <td className="p-4 text-right">
                        <span className={`font-bold ${item.predictedStockoutDays <= 2 ? 'text-red-600' : item.predictedStockoutDays <= 5 ? 'text-yellow-600' : 'text-green-600'}`}>
                          {item.predictedStockoutDays >= 999 ? '∞' : item.predictedStockoutDays}
                        </span>
                        <span className="text-xs text-gray-400 ml-1">days</span>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`text-xs px-2 py-1 rounded-full ${status.bg} ${status.border} border text-${status.color}-700`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="p-4 text-right text-xs text-gray-500">
                        {item.reorderQuantity} units
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => deleteMutation.mutate(item._id)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Item Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">Add Inventory Item</h3>
                <button onClick={() => setShowAdd(false)}><X className="w-5 h-5 text-gray-400" /></button>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Product Name', key: 'productName', type: 'text' },
                  { label: 'Current Stock', key: 'currentStock', type: 'number' },
                  { label: 'Min Stock Level', key: 'minStockLevel', type: 'number' },
                  { label: 'Reorder Quantity', key: 'reorderQuantity', type: 'number' },
                  { label: 'Daily Sales Rate', key: 'dailySalesRate', type: 'number' },
                  { label: 'Unit', key: 'unit', type: 'text' },
                ].map(({ label, key, type }) => (
                  <div key={key}>
                    <label className="text-xs font-medium text-gray-600">{label}</label>
                    <input
                      type={type}
                      value={(newItem as any)[key]}
                      onChange={(e) => setNewItem(prev => ({ ...prev, [key]: type === 'number' ? +e.target.value : e.target.value }))}
                      className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:border-[#00BAF2] outline-none"
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={() => addMutation.mutate(newItem)}
                disabled={!newItem.productName || addMutation.isPending}
                className="w-full mt-4 bg-gradient-to-r from-[#00BAF2] to-[#002970] text-white py-2.5 rounded-xl font-medium text-sm disabled:opacity-50"
              >
                {addMutation.isPending ? 'Adding...' : 'Add Item'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
