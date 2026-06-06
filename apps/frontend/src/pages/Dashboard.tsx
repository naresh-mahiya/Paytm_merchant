import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown, IndianRupee, ShoppingCart,
  AlertTriangle, Award, ArrowUpRight, Zap, QrCode, CheckCircle2,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { dashboardAPI, forecastAPI, healthScoreAPI, notificationsAPI, paytmAPI } from '../services/api';
import { formatCurrency, getGrowthColor } from '../lib/utils';
import { useAuthStore } from '../stores/authStore';
import { useState } from 'react';

const PIE_COLORS = ['#00BAF2', '#002970', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Dashboard() {
  const { merchant } = useAuthStore();
  const [qrVisible, setQrVisible] = useState(false);

  const { data: dash, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardAPI.get().then(r => r.data.data),
    refetchInterval: 60000,
  });

  const { data: healthData } = useQuery({
    queryKey: ['health-score'],
    queryFn: () => healthScoreAPI.get().then(r => r.data.data),
  });

  const { data: forecastData } = useQuery({
    queryKey: ['forecast', 7],
    queryFn: () => forecastAPI.get(7).then(r => r.data.data),
  });

  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsAPI.list().then(r => r.data.data),
  });

  const { data: paytmData } = useQuery({
    queryKey: ['paytm-qr'],
    queryFn: () => paytmAPI.qr().then(r => r.data.data),
    staleTime: Infinity,
  });

  if (isLoading) return <DashboardSkeleton />;

  const metrics = [
    {
      label: "Today's Collection",
      value: formatCurrency(dash?.todayRevenue || 0),
      icon: IndianRupee,
      color: '#00BAF2',
    },
    {
      label: 'This Month',
      value: formatCurrency(dash?.monthRevenue || 0),
      icon: TrendingUp,
      change: dash?.growthPercent,
      color: '#002970',
    },
    {
      label: 'Transactions',
      value: (dash?.totalTransactions || 0).toLocaleString('en-IN'),
      icon: ShoppingCart,
      color: '#10b981',
    },
    {
      label: 'Avg Order Value',
      value: formatCurrency(dash?.avgOrderValue || 0),
      icon: Award,
      color: '#f59e0b',
    },
  ];

  const stockAlerts = (notifData?.notifications || []).filter((n: any) => n.type === 'stockout' && !n.read);

  return (
    <div className="space-y-5">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#002970] rounded-2xl p-5 text-white overflow-hidden relative"
      >
        <div className="absolute right-0 top-0 bottom-0 w-48 bg-gradient-to-l from-[#00BAF2]/20 to-transparent" />
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <p className="text-white/60 text-sm">Namaste, {merchant?.ownerName?.split(' ')[0]} ji 🙏</p>
            <h2 className="text-xl font-bold mt-0.5">{merchant?.businessName}</h2>
            <p className="text-white/50 text-xs mt-1">MID: {merchant?.paytmMid} · {merchant?.city}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-center bg-white/10 rounded-xl px-4 py-2">
              <p className="text-white/60 text-xs">Health Score</p>
              <p className="text-2xl font-bold">{healthData?.total || '--'}</p>
              <p className="text-white/50 text-[10px]">/ 100</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stock Alerts */}
      {stockAlerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-700">Stock Alert</p>
            <p className="text-xs text-red-600 mt-0.5">
              {stockAlerts.slice(0, 2).map((n: any) => n.title).join(' · ')}
              {stockAlerts.length > 2 && ` +${stockAlerts.length - 2} more`}
            </p>
          </div>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {metrics.map((m, i) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="bg-white rounded-xl p-4 border border-gray-100 hover:shadow-sm transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-gray-500">{m.label}</p>
                <p className="text-xl font-bold text-gray-900 mt-0.5">{m.value}</p>
                {m.change !== undefined && (
                  <div className={`flex items-center gap-1 mt-1 ${getGrowthColor(m.change)}`}>
                    {m.change >= 0
                      ? <TrendingUp className="w-3 h-3" />
                      : <TrendingDown className="w-3 h-3" />}
                    <span className="text-xs font-medium">{Math.abs(m.change).toFixed(1)}% vs last month</span>
                  </div>
                )}
              </div>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${m.color}18` }}>
                <m.icon className="w-4 h-4" style={{ color: m.color }} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts + Paytm QR */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="xl:col-span-2 bg-white rounded-2xl p-5 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-800 text-sm">Revenue — Last 7 Days</h3>
              <p className="text-xs text-gray-400 mt-0.5">Paytm transactions</p>
            </div>
            <span className="text-xs bg-[#00BAF2]/10 text-[#00BAF2] px-2 py-1 rounded-lg font-medium">Weekly</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={dash?.chartData || []}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00BAF2" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#00BAF2" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }}
                tickFormatter={(v) => new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} />
              <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }}
                tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']}
                contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 12 }} />
              <Area type="monotone" dataKey="revenue" stroke="#00BAF2" strokeWidth={2} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Paytm QR Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-5 border border-gray-100 flex flex-col"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-[#002970] rounded-lg flex items-center justify-center">
                <span className="text-[#00BAF2] font-black text-xs">P</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">Paytm QR</p>
                <p className="text-[10px] text-gray-400">Accept payments</p>
              </div>
            </div>
            <span className="flex items-center gap-1 text-[10px] text-green-600 bg-green-50 px-2 py-1 rounded-full font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
              Live
            </span>
          </div>

          {paytmData ? (
            <div className="flex-1 flex flex-col items-center">
              {qrVisible ? (
                <>
                  <div className="border-4 border-[#002970] rounded-xl p-1 mb-2">
                    <img
                      src={paytmData.qrImageUrl}
                      alt="Paytm QR Code"
                      className="w-36 h-36 rounded-lg"
                    />
                  </div>
                  <p className="text-xs text-gray-500 font-mono text-center">{paytmData.paytmVpa}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5 text-center">{paytmData.merchantName}</p>
                </>
              ) : (
                <div
                  className="flex-1 flex flex-col items-center justify-center cursor-pointer"
                  onClick={() => setQrVisible(true)}
                >
                  <div className="w-20 h-20 rounded-xl bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center mb-3">
                    <QrCode className="w-8 h-8 text-gray-300" />
                  </div>
                  <button className="text-xs bg-[#00BAF2] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#009fd4] transition-colors">
                    Show QR Code
                  </button>
                  <p className="text-[10px] text-gray-400 mt-2">Customers can scan and pay</p>
                </div>
              )}
              <div className="w-full mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-center">
                <div>
                  <p className="text-xs font-bold text-gray-800">{dash?.totalTransactions?.toLocaleString('en-IN') || 0}</p>
                  <p className="text-[10px] text-gray-400">Total Txns</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#00BAF2]">{formatCurrency(dash?.monthRevenue || 0)}</p>
                  <p className="text-[10px] text-gray-400">This Month</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-[#00BAF2] border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </motion.div>
      </div>

      {/* Category + Forecast + Transactions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Category Pie */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-5 border border-gray-100"
        >
          <h3 className="font-semibold text-gray-800 text-sm mb-1">Sales by Category</h3>
          <p className="text-xs text-gray-400 mb-3">This month</p>
          <ResponsiveContainer width="100%" height={170}>
            <PieChart>
              <Pie data={dash?.categoryBreakdown || []} cx="50%" cy="50%" outerRadius={65} dataKey="value"
                nameKey="name" stroke="none">
                {(dash?.categoryBreakdown || []).map((_: any, i: number) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, '']}
                contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 11 }} />
              <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 10 }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* 7-Day Forecast */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="xl:col-span-2 bg-white rounded-2xl p-5 border border-gray-100"
        >
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-4 h-4 text-[#00BAF2]" />
            <h3 className="font-semibold text-gray-800 text-sm">Revenue Forecast</h3>
            <span className="text-xs bg-[#00BAF2]/10 text-[#00BAF2] px-2 py-0.5 rounded-lg font-medium">Next 7 Days</span>
          </div>
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={forecastData?.forecast?.slice(0, 7) || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }}
                tickFormatter={(v) => new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} />
              <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }}
                tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, '']}
                contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 11 }} />
              <Bar dataKey="predicted" fill="#00BAF2" radius={[3, 3, 0, 0]} name="Predicted" />
              <Bar dataKey="upper" fill="#002970" radius={[3, 3, 0, 0]} opacity={0.25} name="Upper" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent Transactions */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-2xl p-5 border border-gray-100"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800 text-sm">Recent Transactions</h3>
          <a href="/transactions" className="text-xs text-[#00BAF2] font-medium flex items-center gap-1 hover:underline">
            View all <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
        <div className="divide-y divide-gray-50">
          {(dash?.recentTransactions || []).slice(0, 8).map((t: any) => (
            <div key={t._id} className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  t.status === 'success' ? 'bg-green-400' :
                  t.status === 'failed' ? 'bg-red-400' : 'bg-yellow-400'
                }`} />
                <div>
                  <p className="text-xs font-medium text-gray-700 max-w-[160px] truncate">
                    {t.productName || t.customerName || 'Transaction'}
                  </p>
                  <p className="text-[10px] text-gray-400">{t.type?.toUpperCase()} · {new Date(t.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-gray-800">₹{t.amount.toLocaleString('en-IN')}</p>
                <p className={`text-[10px] ${t.status === 'success' ? 'text-green-500' : 'text-gray-400'}`}>
                  {t.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-20 bg-gray-200 rounded-2xl" />
      <div className="grid grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-200 rounded-xl" />)}
      </div>
      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 h-56 bg-gray-200 rounded-2xl" />
        <div className="h-56 bg-gray-200 rounded-2xl" />
      </div>
    </div>
  );
}
