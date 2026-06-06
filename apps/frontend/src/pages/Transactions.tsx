import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ArrowLeftRight, TrendingUp, Filter } from 'lucide-react';
import { transactionsAPI } from '../services/api';
import { formatCurrency, formatDate } from '../lib/utils';

const COLORS = ['#00BAF2', '#002970', '#10b981', '#f59e0b'];
const STATUS_COLORS: Record<string, string> = {
  success: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  pending: 'bg-yellow-100 text-yellow-700',
  refund: 'bg-purple-100 text-purple-700',
};

export default function Transactions() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['transactions', page, statusFilter],
    queryFn: () => transactionsAPI.list({ page, limit: 20, status: statusFilter || undefined }).then(r => r.data.data),
  });

  const { data: analytics } = useQuery({
    queryKey: ['transactions-analytics'],
    queryFn: () => transactionsAPI.analytics().then(r => r.data.data),
  });

  const transactions = data?.transactions || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / 20);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Transactions</h1>
        <p className="text-sm text-gray-500">All Paytm payment records — QR, Soundbox, POS</p>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">Revenue by Day of Week</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={analytics?.byDayOfWeek || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} />
              <Bar dataKey="value" fill="#00BAF2" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">Revenue by Payment Type</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={analytics?.byPaymentType || []} cx="50%" cy="50%" outerRadius={70}
                dataKey="value" nameKey="name" stroke="none">
                {(analytics?.byPaymentType || []).map((_: any, i: number) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, '']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 justify-center mt-2">
            {(analytics?.byPaymentType || []).map((item: any, i: number) => (
              <div key={i} className="flex items-center gap-1 text-xs">
                <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="text-gray-600">{item.name.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <Filter className="w-4 h-4 text-gray-400" />
        <div className="flex gap-2">
          {['', 'success', 'failed', 'pending', 'refund'].map(s => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                statusFilter === s ? 'bg-[#00BAF2] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>
              {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <span className="ml-auto text-xs text-gray-400">{total.toLocaleString('en-IN')} records</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-4 text-xs font-semibold text-gray-500">Customer / Product</th>
                <th className="text-left p-4 text-xs font-semibold text-gray-500">Type</th>
                <th className="text-left p-4 text-xs font-semibold text-gray-500">UTR</th>
                <th className="text-left p-4 text-xs font-semibold text-gray-500">Date</th>
                <th className="text-center p-4 text-xs font-semibold text-gray-500">Status</th>
                <th className="text-right p-4 text-xs font-semibold text-gray-500">Amount</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="p-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : transactions.map((t: any) => (
                <motion.tr key={t._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="p-4">
                    <p className="font-medium text-gray-800">{t.customerName || 'Customer'}</p>
                    <p className="text-xs text-gray-400">{t.productName || t.category}</p>
                  </td>
                  <td className="p-4">
                    <span className="text-xs bg-[#00BAF2]/10 text-[#00BAF2] px-2 py-0.5 rounded-full uppercase font-medium">
                      {t.type}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-gray-400 font-mono">{t.utrNumber?.slice(0, 12)}...</td>
                  <td className="p-4 text-xs text-gray-500">{formatDate(t.date)}</td>
                  <td className="p-4 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[t.status] || 'bg-gray-100 text-gray-600'}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="p-4 text-right font-semibold text-gray-800">₹{t.amount.toLocaleString('en-IN')}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-gray-100">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="text-xs px-3 py-1.5 border rounded-lg disabled:opacity-40 hover:bg-gray-50">Previous</button>
            <span className="text-xs text-gray-500">Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="text-xs px-3 py-1.5 border rounded-lg disabled:opacity-40 hover:bg-gray-50">Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
