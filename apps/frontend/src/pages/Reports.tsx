import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Download, FileText, Sparkles, TrendingUp, Activity, Award, Loader2 } from 'lucide-react';
import { reportsAPI, healthScoreAPI, loanAPI, forecastAPI } from '../services/api';
import { formatCurrency } from '../lib/utils';

export default function Reports() {
  const [downloading, setDownloading] = useState(false);

  const { data: healthData } = useQuery({
    queryKey: ['health-score'],
    queryFn: () => healthScoreAPI.get().then(r => r.data.data),
  });

  const { data: loanData } = useQuery({
    queryKey: ['loan'],
    queryFn: () => loanAPI.eligibility().then(r => r.data.data),
  });

  const { data: forecastData } = useQuery({
    queryKey: ['forecast', 7],
    queryFn: () => forecastAPI.get(7).then(r => r.data.data),
  });

  const downloadPDF = async () => {
    setDownloading(true);
    try {
      const res = await reportsAPI.weekly();
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `weekly-report-${new Date().toISOString().split('T')[0]}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Failed to generate report. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const health = healthData;
  const loan = loanData;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Business Reports</h1>
          <p className="text-sm text-gray-500">AI-generated insights, forecasts and recommendations</p>
        </div>
        <button
          onClick={downloadPDF}
          disabled={downloading}
          className="flex items-center gap-2 bg-gradient-to-r from-[#00BAF2] to-[#002970] text-white px-4 py-2 rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-60"
        >
          {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          {downloading ? 'Generating PDF...' : 'Download Weekly Report'}
        </button>
      </div>

      {/* Health Score Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-paytm rounded-2xl p-6 text-white"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5" />
              <span className="text-sm font-medium opacity-80">Business Health Score</span>
            </div>
            <div className="text-5xl font-bold">{health?.total || '--'}<span className="text-2xl opacity-70">/100</span></div>
            <p className="text-white/70 text-sm mt-1">
              {health?.total >= 75 ? '🟢 Excellent health!' : health?.total >= 50 ? '🟡 Good, needs attention' : '🔴 Needs improvement'}
            </p>
          </div>
          <div className="w-24 h-24 relative">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="10" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="white" strokeWidth="10"
                strokeDasharray={`${(health?.total || 0) * 2.51} 251`}
                strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Award className="w-8 h-8 text-white opacity-60" />
            </div>
          </div>
        </div>
        {health?.breakdown && (
          <div className="grid grid-cols-5 gap-2 mt-4">
            {Object.entries(health.breakdown).map(([key, val]: [string, any]) => (
              <div key={key} className="text-center">
                <div className="text-lg font-bold">{val}</div>
                <div className="text-white/60 text-[10px] capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Loan Eligibility */}
      {loan && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`rounded-2xl p-6 border ${loan.eligible ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-3 h-3 rounded-full ${loan.eligible ? 'bg-green-500' : 'bg-gray-400'}`} />
                <h3 className="font-semibold text-gray-800">Paytm Merchant Loan Eligibility</h3>
              </div>
              {loan.eligible ? (
                <>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(loan.maxAmount)} Eligible</p>
                  <p className="text-sm text-green-600 mt-1">You qualify for a Paytm Merchant Loan</p>
                </>
              ) : (
                <p className="text-gray-600 text-sm">Not yet eligible — see recommendations below</p>
              )}
              <div className="mt-3 space-y-1">
                {(loan.eligible ? loan.reasons : loan.recommendations).slice(0, 3).map((r: string, i: number) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <span className={loan.eligible ? 'text-green-500' : 'text-gray-400'}>
                      {loan.eligible ? '✓' : '→'}
                    </span>
                    <span className="text-gray-600">{r}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-right ml-4">
              <div className="text-3xl font-bold text-gray-800">{loan.eligibilityScore}</div>
              <div className="text-xs text-gray-400">/ 100 score</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* 7-Day Forecast Summary */}
      {forecastData?.forecast && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-[#00BAF2]" />
            <h3 className="font-semibold text-gray-800">7-Day Revenue Forecast</h3>
            <span className="ml-auto text-sm font-bold text-[#00BAF2]">
              {formatCurrency(forecastData.totalPredicted)} predicted
            </span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {forecastData.forecast.slice(0, 7).map((f: any, i: number) => (
              <div key={i} className="text-center">
                <p className="text-[10px] text-gray-400">
                  {new Date(f.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                </p>
                <div className="my-1 h-12 bg-gray-100 rounded-lg relative overflow-hidden">
                  <div
                    className="absolute bottom-0 w-full bg-[#00BAF2]/60 rounded-lg"
                    style={{ height: `${(f.predicted / Math.max(...forecastData.forecast.slice(0, 7).map((ff: any) => ff.predicted))) * 100}%` }}
                  />
                </div>
                <p className="text-[10px] font-semibold text-gray-700">
                  ₹{(f.predicted / 1000).toFixed(0)}K
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Report Download Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { title: 'Weekly Report', desc: 'Revenue, transactions, forecast, health score', icon: FileText, color: '#00BAF2' },
          { title: 'Monthly Report', desc: 'Complete business analysis and recommendations', icon: TrendingUp, color: '#002970' },
        ].map((r) => (
          <div key={r.title} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${r.color}20` }}>
                <r.icon className="w-5 h-5" style={{ color: r.color }} />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-800">{r.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{r.desc}</p>
              </div>
            </div>
            <button
              onClick={r.title === 'Weekly Report' ? downloadPDF : undefined}
              disabled={downloading}
              className="w-full mt-3 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium border border-gray-200 hover:bg-gray-50 transition-colors text-gray-600"
            >
              <Download className="w-3.5 h-3.5" />
              Download PDF
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
