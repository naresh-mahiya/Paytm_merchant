import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Upload, Plus, Check, TrendingUp, TrendingDown, Loader2, X } from 'lucide-react';
import { khataAPI } from '../services/api';
import { formatDate } from '../lib/utils';

export default function KhataBook() {
  const [showAdd, setShowAdd] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unpaid'>('all');
  const [newEntry, setNewEntry] = useState({ customerName: '', amount: 0, type: 'debit', description: '', customerPhone: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ['khata'],
    queryFn: () => khataAPI.list().then(r => r.data.data),
  });

  const addMutation = useMutation({
    mutationFn: (entry: any) => khataAPI.add(entry),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['khata'] }); setShowAdd(false); },
  });

  const paidMutation = useMutation({
    mutationFn: (id: string) => khataAPI.markPaid(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['khata'] }),
  });

  const handleOCRUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('khata', file);
      await khataAPI.upload(formData);
      qc.invalidateQueries({ queryKey: ['khata'] });
    } catch {
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const entries = (data?.entries || []).filter((e: any) =>
    filter === 'all' || (filter === 'unpaid' && !e.isPaid)
  );

  const totalDue = data?.totalDue || 0;
  const totalGiven = data?.totalGiven || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Khata Book</h1>
          <p className="text-sm text-gray-500">Digital ledger — upload handwritten records or add manually</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 border border-[#00BAF2] text-[#00BAF2] px-3 py-2 rounded-xl text-sm font-medium hover:bg-[#00BAF2]/5"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {uploading ? 'Processing...' : 'Scan Khata'}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
            onChange={(e) => e.target.files?.[0] && handleOCRUpload(e.target.files[0])} />
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-[#00BAF2] to-[#002970] text-white px-3 py-2 rounded-xl text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Entry
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Receivable', value: `₹${totalDue.toLocaleString('en-IN')}`, icon: TrendingUp, color: 'red', desc: 'Customers owe you' },
          { label: 'Total Payable', value: `₹${totalGiven.toLocaleString('en-IN')}`, icon: TrendingDown, color: 'blue', desc: 'You owe others' },
          { label: 'Net Balance', value: `₹${(totalDue - totalGiven).toLocaleString('en-IN')}`, icon: BookOpen, color: (totalDue - totalGiven) >= 0 ? 'green' : 'red', desc: 'Overall position' },
        ].map((s) => (
          <div key={s.label} className={`bg-white rounded-2xl p-5 border border-gray-100 shadow-sm`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className={`text-xl font-bold mt-1 text-${s.color}-600`}>{s.value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{s.desc}</p>
              </div>
              <s.icon className={`w-5 h-5 text-${s.color}-400 mt-1`} />
            </div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(['all', 'unpaid'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              filter === f ? 'bg-[#00BAF2] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>
            {f === 'all' ? 'All Entries' : 'Unpaid Only'}
          </button>
        ))}
      </div>

      {/* Entries Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-4 text-xs font-semibold text-gray-500">Customer</th>
                <th className="text-left p-4 text-xs font-semibold text-gray-500">Description</th>
                <th className="text-left p-4 text-xs font-semibold text-gray-500">Date</th>
                <th className="text-center p-4 text-xs font-semibold text-gray-500">Type</th>
                <th className="text-right p-4 text-xs font-semibold text-gray-500">Amount</th>
                <th className="text-center p-4 text-xs font-semibold text-gray-500">Status</th>
                <th className="p-4" />
              </tr>
            </thead>
            <tbody>
              {entries.map((entry: any) => (
                <tr key={entry._id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="p-4">
                    <p className="font-medium text-gray-800">{entry.customerName}</p>
                    {entry.customerPhone && <p className="text-xs text-gray-400">{entry.customerPhone}</p>}
                  </td>
                  <td className="p-4 text-xs text-gray-500">{entry.description || '-'}</td>
                  <td className="p-4 text-xs text-gray-500">{formatDate(entry.date)}</td>
                  <td className="p-4 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      entry.type === 'debit' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {entry.type === 'debit' ? '← Owe You' : '→ You Owe'}
                    </span>
                  </td>
                  <td className="p-4 text-right font-semibold text-gray-800">
                    ₹{entry.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="p-4 text-center">
                    {entry.isPaid ? (
                      <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Paid</span>
                    ) : (
                      <span className="text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">Pending</span>
                    )}
                  </td>
                  <td className="p-4">
                    {!entry.isPaid && (
                      <button
                        onClick={() => paidMutation.mutate(entry._id)}
                        className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-lg hover:bg-green-200 transition-colors"
                      >
                        <Check className="w-3 h-3 inline mr-1" />
                        Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {entries.length === 0 && (
                <tr><td colSpan={7} className="text-center text-gray-400 py-8 text-sm">No entries found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Entry Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}
          >
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">Add Khata Entry</h3>
                <button onClick={() => setShowAdd(false)}><X className="w-5 h-5 text-gray-400" /></button>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Customer Name', key: 'customerName', type: 'text' },
                  { label: 'Phone (optional)', key: 'customerPhone', type: 'tel' },
                  { label: 'Amount (₹)', key: 'amount', type: 'number' },
                  { label: 'Description', key: 'description', type: 'text' },
                ].map(({ label, key, type }) => (
                  <div key={key}>
                    <label className="text-xs font-medium text-gray-600">{label}</label>
                    <input type={type} value={(newEntry as any)[key]}
                      onChange={(e) => setNewEntry(p => ({ ...p, [key]: type === 'number' ? +e.target.value : e.target.value }))}
                      className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:border-[#00BAF2] outline-none" />
                  </div>
                ))}
                <div>
                  <label className="text-xs font-medium text-gray-600">Type</label>
                  <div className="flex gap-2 mt-1">
                    {[{ v: 'debit', l: 'They owe you (Udhaar)' }, { v: 'credit', l: 'You owe them' }].map(({ v, l }) => (
                      <button key={v} onClick={() => setNewEntry(p => ({ ...p, type: v }))}
                        className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all ${
                          newEntry.type === v ? 'bg-[#00BAF2] text-white border-[#00BAF2]' : 'border-gray-200 text-gray-600'
                        }`}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <button onClick={() => addMutation.mutate(newEntry)}
                disabled={!newEntry.customerName || !newEntry.amount || addMutation.isPending}
                className="w-full mt-4 bg-gradient-to-r from-[#00BAF2] to-[#002970] text-white py-2.5 rounded-xl font-medium text-sm disabled:opacity-50">
                {addMutation.isPending ? 'Saving...' : 'Save Entry'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
