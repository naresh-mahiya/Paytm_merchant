import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mic, BarChart3, Package, FileText, TrendingUp, BookOpen,
  ArrowRight, CheckCircle, IndianRupee, Zap,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Mic,
    title: 'Voice in Hindi & Regional Languages',
    desc: 'Apni bhasha mein apna business manage karo. Hindi, Tamil, Telugu, Marathi — sab supported.',
    color: '#00BAF2',
  },
  {
    icon: BarChart3,
    title: 'Live Sales Dashboard',
    desc: 'Aaj ka collection, weekly trend, category-wise breakup — sab ek jagah, real time.',
    color: '#002970',
  },
  {
    icon: FileText,
    title: 'Invoice & Bill Scanning',
    desc: 'Bill ki photo khecho, baaki kaam AI karega. Vendor, amount, GST — sab auto-fill.',
    color: '#10b981',
  },
  {
    icon: TrendingUp,
    title: 'Revenue Forecasting',
    desc: 'Agli 30 din mein kitna business hoga? AI bata dega, taaki aap pehle se taiyar raho.',
    color: '#f59e0b',
  },
  {
    icon: Package,
    title: 'Stock Alerts',
    desc: 'Kaunsa item kab khatam hoga, pehle se pata chal jaaye. Kabhi bhi out-of-stock mat ho.',
    color: '#ef4444',
  },
  {
    icon: BookOpen,
    title: 'Digital Khata',
    desc: 'Haath se likhi udhari-khata ki photo lo, digital record ban jaayega seedha.',
    color: '#8b5cf6',
  },
];

const BENEFITS = [
  'Paytm transactions directly linked',
  'Works in 8 Indian languages',
  'No accounting knowledge needed',
  'Get loan eligibility in seconds',
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white border-b border-gray-200 z-50">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/4/42/Paytm_logo.png"
              alt="Paytm"
              className="h-6 object-contain"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
            <span className="font-bold text-[#002970] text-sm">Business</span>
            <span className="text-xs text-gray-400 hidden sm:inline">for Merchants</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-gray-600 hover:text-[#002970] font-medium">Sign In</Link>
            <Link
              to="/register"
              className="bg-[#00BAF2] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#009fd4] transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-20 pb-12 bg-gradient-to-br from-[#002970] to-[#004ab5] text-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-12">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <p className="text-[#00BAF2] text-sm font-semibold uppercase tracking-wide mb-3">
                Paytm for Merchants
              </p>
              <h1 className="text-4xl sm:text-5xl font-black leading-tight mb-5">
                Aapka business,<br />
                <span className="text-[#00BAF2]">AI ke saath</span>
              </h1>
              <p className="text-white/75 text-lg leading-relaxed mb-8 max-w-xl">
                Paytm transactions se directly connect karo. Sales dekho, stock manage karo,
                loans ke liye apply karo — Hindi mein baat karke.
              </p>

              <ul className="space-y-2 mb-8">
                {BENEFITS.map((b) => (
                  <li key={b} className="flex items-center gap-2 text-white/80 text-sm">
                    <CheckCircle className="w-4 h-4 text-[#00BAF2] flex-shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/register"
                  className="bg-[#00BAF2] text-white px-6 py-3 rounded-xl font-bold text-base hover:bg-[#009fd4] transition-colors flex items-center justify-center gap-2"
                >
                  Start for Free <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="border border-white/30 text-white px-6 py-3 rounded-xl font-semibold text-base hover:bg-white/10 transition-colors text-center"
                >
                  Try Demo Account
                </Link>
              </div>
            </motion.div>

            {/* Live Preview Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:block"
            >
              <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
                {/* Mini Dashboard Header */}
                <div className="bg-[#002970] px-4 py-3 flex items-center justify-between">
                  <p className="text-white text-xs font-semibold">Ramesh Kirana Store · Live</p>
                  <span className="text-[10px] bg-green-500 text-white px-2 py-0.5 rounded-full">Online</span>
                </div>
                {/* Stats Row */}
                <div className="grid grid-cols-3 divide-x divide-gray-100 border-b border-gray-100">
                  {[
                    { label: "Today", value: "₹12,450" },
                    { label: "This Week", value: "₹68,200" },
                    { label: "Month", value: "₹2.8L" },
                  ].map(s => (
                    <div key={s.label} className="p-3 text-center">
                      <p className="text-xs text-gray-400">{s.label}</p>
                      <p className="font-bold text-[#002970] text-sm">{s.value}</p>
                    </div>
                  ))}
                </div>
                {/* Chat Preview */}
                <div className="p-4 space-y-3">
                  <div className="bg-[#002970]/5 rounded-xl p-3 text-sm text-gray-700 max-w-[80%]">
                    <p className="text-[10px] text-gray-400 mb-1">Ramesh ji</p>
                    <p>"Aaj ka collection kitna hua?"</p>
                  </div>
                  <div className="bg-[#00BAF2]/10 rounded-xl p-3 text-sm text-[#002970] max-w-[90%] ml-auto">
                    <p className="text-[10px] text-[#00BAF2] mb-1">Paytm AI</p>
                    <p>Aaj ₹12,450 ka collection hua — kal se 18% zyada! Milk ka stock 2 din mein khatam hoga. 📦</p>
                  </div>
                </div>
                <div className="px-4 pb-4">
                  <div className="bg-gray-100 rounded-xl px-3 py-2 text-xs text-gray-400 flex items-center gap-2">
                    <Mic className="w-3 h-3" />
                    Hindi mein boliye ya type karein...
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-8 bg-[#00BAF2]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center text-white">
            {[
              { value: '8+', label: 'Indian Languages' },
              { value: '6 months', label: 'Sales History' },
              { value: '94%', label: 'Forecast Accuracy' },
              { value: '₹9L+', label: 'Loan Eligibility Shown' },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-black">{s.value}</p>
                <p className="text-sm text-white/80 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-[#002970]">Sab kuch ek jagah</h2>
            <p className="text-gray-500 mt-2 text-sm">Paytm merchant ki har zaroorat ke liye, AI-powered tools</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="bg-white rounded-xl p-5 border border-gray-100 hover:border-[#00BAF2]/30 hover:shadow-sm transition-all"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
                  style={{ background: `${f.color}18` }}
                >
                  <f.icon className="w-5 h-5" style={{ color: f.color }} />
                </div>
                <h3 className="font-semibold text-gray-800 text-sm mb-1">{f.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Paytm Integration Callout */}
      <section className="py-12 bg-[#002970] text-white">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center gap-8 justify-between">
          <div>
            <p className="text-[#00BAF2] text-xs font-semibold uppercase tracking-wide mb-2">Paytm Merchant Stack</p>
            <h3 className="text-xl font-bold mb-2">Seedha Paytm se juda hua</h3>
            <p className="text-white/70 text-sm max-w-md">
              Aapke Paytm QR, payment history, aur merchant account se directly linked.
              Alag se kuch setup karne ki zaroorat nahi.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {['Paytm QR Payments', 'Transaction History', 'Merchant MID', 'Paytm Loans', 'Sound Box Alerts'].map(t => (
              <span key={t} className="bg-white/10 border border-white/20 px-3 py-1.5 rounded-lg text-xs font-medium">
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 text-center bg-white">
        <div className="max-w-xl mx-auto px-6">
          <IndianRupee className="w-8 h-8 text-[#00BAF2] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[#002970] mb-3">
            Apna business AI se badhaao
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            Demo account se shuru karo. Koi credit card nahi chahiye.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-[#00BAF2] text-white px-7 py-3 rounded-xl font-bold hover:bg-[#009fd4] transition-colors shadow-lg"
          >
            Demo mein dekho <ArrowRight className="w-4 h-4" />
          </Link>
          <p className="text-xs text-gray-400 mt-3">
            Login: demo@paytm.com · Demo@1234
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-5 border-t border-gray-100 text-center text-xs text-gray-400">
        <p>Paytm Merchant Copilot · AI for Small Businesses · Built on Paytm + Sarvam AI</p>
      </footer>
    </div>
  );
}
