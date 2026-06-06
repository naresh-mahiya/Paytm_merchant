import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ComposedChart, Bar, Line, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, ReferenceLine,
} from 'recharts';
import { TrendingUp, Sparkles, Calendar, IndianRupee, Target, ArrowUp } from 'lucide-react';
import { forecastAPI } from '../services/api';
import { formatCurrency } from '../lib/utils';

export default function Forecasting() {
  const [days, setDays] = useState(30);

  const { data, isLoading } = useQuery({
    queryKey: ['forecast', days],
    queryFn: () => forecastAPI.get(days).then(r => r.data.data),
  });

  const forecast = data?.forecast || [];
  const today = new Date().toISOString().split('T')[0];

  const chartData = forecast.map((f: any) => ({
    ...f,
    date: new Date(f.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    confidence: f.upper - f.lower,
  }));

  const totalPredicted = forecast.reduce((s: number, f: any) => s + f.predicted, 0);
  const maxDay = forecast.reduce((max: any, f: any) => f.predicted > (max?.predicted || 0) ? f : max, null);
  const minDay = forecast.reduce((min: any, f: any) => f.predicted < (min?.predicted || Infinity) ? f : min, null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-paytm rounded-2xl p-6 text-white"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5" />
              <span className="text-sm font-medium opacity-80">AI-Powered Revenue Forecast</span>
            </div>
            <h1 className="text-2xl font-bold">Sales Prediction</h1>
            <p className="text-white/70 text-sm mt-1">Using Prophet + XGBoost ML models</p>
          </div>
          <div className="flex gap-2">
            {[7, 14, 30].map(d => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  days === d ? 'bg-white text-[#002970]' : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                {d}D
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: `${days}-Day Forecast`, value: formatCurrency(totalPredicted), icon: TrendingUp, color: '#00BAF2' },
          { label: 'Daily Average', value: formatCurrency(data?.avgPredicted || 0), icon: IndianRupee, color: '#002970' },
          { label: 'Best Day', value: maxDay ? new Date(maxDay.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '-', icon: Target, color: '#10b981' },
          { label: 'Peak Revenue', value: maxDay ? formatCurrency(maxDay.predicted) : '-', icon: ArrowUp, color: '#f59e0b' },
        ].map((card) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-gray-500">{card.label}</p>
                <p className="text-xl font-bold text-gray-800 mt-1">{card.value}</p>
              </div>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${card.color}20` }}>
                <card.icon className="w-5 h-5" style={{ color: card.color }} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Forecast Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold text-gray-800">Revenue Forecast with Confidence Intervals</h3>
            <p className="text-xs text-gray-500 mt-0.5">Shaded area shows prediction range</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-[#00BAF2] inline-block" /> Predicted</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 bg-[#00BAF2]/20 rounded inline-block" /> Range</span>
          </div>
        </div>

        {isLoading ? (
          <div className="h-72 flex items-center justify-center">
            <div className="text-center">
              <Sparkles className="w-8 h-8 text-[#00BAF2] animate-pulse mx-auto mb-2" />
              <p className="text-sm text-gray-500">Generating AI forecast...</p>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }}
                interval={days === 7 ? 0 : days === 14 ? 1 : 4} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
              <Tooltip
                formatter={(v: number, name: string) => [
                  `₹${v.toLocaleString('en-IN')}`,
                  name === 'predicted' ? 'Predicted Revenue' : name === 'upper' ? 'Upper Bound' : 'Lower Bound',
                ]}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="upper" fill="#00BAF2" stroke="none" fillOpacity={0.1} name="Upper" />
              <Area type="monotone" dataKey="lower" fill="white" stroke="none" fillOpacity={1} name="Lower" />
              <Line type="monotone" dataKey="predicted" stroke="#00BAF2" strokeWidth={2.5} dot={false} name="Predicted" />
              <Line type="monotone" dataKey="upper" stroke="#002970" strokeWidth={1} strokeDasharray="4 4" dot={false} name="Upper Bound" />
              <Line type="monotone" dataKey="lower" stroke="#002970" strokeWidth={1} strokeDasharray="4 4" dot={false} name="Lower Bound" />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </motion.div>

      {/* Forecast Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
      >
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">Daily Forecast Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-4 text-xs font-semibold text-gray-500">Date</th>
                <th className="text-right p-4 text-xs font-semibold text-gray-500">Predicted</th>
                <th className="text-right p-4 text-xs font-semibold text-gray-500">Min</th>
                <th className="text-right p-4 text-xs font-semibold text-gray-500">Max</th>
                <th className="text-right p-4 text-xs font-semibold text-gray-500">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {forecast.slice(0, 14).map((f: any, i: number) => (
                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="p-4 text-gray-600 text-xs">
                    {new Date(f.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                  </td>
                  <td className="p-4 text-right font-semibold text-gray-800">
                    ₹{f.predicted.toLocaleString('en-IN')}
                  </td>
                  <td className="p-4 text-right text-xs text-gray-500">₹{f.lower.toLocaleString('en-IN')}</td>
                  <td className="p-4 text-right text-xs text-gray-500">₹{f.upper.toLocaleString('en-IN')}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end">
                      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#00BAF2] rounded-full"
                          style={{ width: `${Math.round((1 - (f.upper - f.lower) / f.predicted) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
