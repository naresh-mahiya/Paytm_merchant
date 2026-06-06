import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { authAPI } from '../services/api';
import { useAuthStore } from '../stores/authStore';

export default function Login() {
  const [form, setForm] = useState({ email: 'demo@paytm.com', password: 'Demo@1234' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await authAPI.login(form);
      setAuth(res.data.token, res.data.user, res.data.merchant);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f6fa] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Paytm Logo Area */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <div className="inline-flex items-center justify-center gap-2 mb-2">
            <div className="w-9 h-9 rounded-xl bg-[#002970] flex items-center justify-center">
              <span className="text-[#00BAF2] font-black text-sm">P</span>
            </div>
            <div className="text-left">
              <p className="font-black text-[#002970] text-lg leading-none">paytm</p>
              <p className="text-[10px] text-gray-500 leading-none">for Business</p>
            </div>
          </div>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200"
        >
          <h2 className="text-lg font-bold text-gray-900 mb-1">Sign in</h2>
          <p className="text-sm text-gray-500 mb-5">Access your merchant dashboard</p>

          {/* Demo Hint */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5 mb-5 text-xs text-blue-700 flex items-start gap-2">
            <span className="font-semibold shrink-0">Try demo:</span>
            <span>demo@paytm.com · Demo@1234 (already filled)</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-600">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="you@example.com"
                required
                className="w-full mt-1 px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:border-[#00BAF2] focus:ring-2 focus:ring-[#00BAF2]/20 outline-none transition-all"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Password</label>
              <div className="relative mt-1">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="••••••••"
                  required
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:border-[#00BAF2] focus:ring-2 focus:ring-[#00BAF2]/20 outline-none transition-all pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-600 text-xs bg-red-50 border border-red-200 rounded-xl p-2.5"
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#00BAF2] hover:bg-[#009fd4] disabled:bg-[#00BAF2]/50 text-white py-2.5 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            New merchant?{' '}
            <Link to="/register" className="text-[#00BAF2] font-semibold hover:underline">
              Create account
            </Link>
          </p>
        </motion.div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Paytm Merchant Copilot · Secure Login
        </p>
      </div>
    </div>
  );
}
