import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { authAPI } from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { LANGUAGES } from '../lib/utils';

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', businessName: '',
    city: 'Mumbai', state: 'Maharashtra', category: 'Grocery', language: 'hi',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await authAPI.register(form);
      setAuth(res.data.token, res.data.user, res.data.merchant);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const update = (key: string, value: string) => setForm(p => ({ ...p, [key]: value }));

  return (
    <div className="min-h-screen bg-[#f5f6fa] flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-5">
          <div className="inline-flex items-center justify-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-[#002970] flex items-center justify-center">
              <span className="text-[#00BAF2] font-black text-sm">P</span>
            </div>
            <div className="text-left">
              <p className="font-black text-[#002970] text-base leading-none">paytm</p>
              <p className="text-[10px] text-gray-500 leading-none">for Business</p>
            </div>
          </div>
          <p className="text-gray-500 text-sm mt-1">Create your merchant account</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200"
        >
          <h2 className="text-base font-bold text-gray-900 mb-4">Business Details</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Your Name', key: 'name', type: 'text', placeholder: 'Ramesh Kumar' },
                { label: 'Business Name', key: 'businessName', type: 'text', placeholder: 'Ramesh Kirana Store' },
                { label: 'Email', key: 'email', type: 'email', placeholder: 'you@email.com' },
                { label: 'Mobile Number', key: 'phone', type: 'tel', placeholder: '9876543210' },
                { label: 'Password', key: 'password', type: 'password', placeholder: '••••••••' },
                { label: 'City', key: 'city', type: 'text', placeholder: 'Mumbai' },
              ].map(({ label, key, type, placeholder }) => (
                <div key={key}>
                  <label className="text-xs font-medium text-gray-600">{label}</label>
                  <input
                    type={type}
                    value={(form as any)[key]}
                    placeholder={placeholder}
                    onChange={(e) => update(key, e.target.value)}
                    required={key !== 'city'}
                    className="w-full mt-1 px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:border-[#00BAF2] focus:ring-2 focus:ring-[#00BAF2]/20 outline-none transition-all"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600">Business Type</label>
                <select
                  value={form.category}
                  onChange={(e) => update('category', e.target.value)}
                  className="w-full mt-1 px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:border-[#00BAF2] outline-none bg-white"
                >
                  {['Grocery', 'Food & Beverage', 'Electronics', 'Clothing', 'Medical', 'Stationary', 'General'].map(c => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Preferred Language</label>
                <select
                  value={form.language}
                  onChange={(e) => update('language', e.target.value)}
                  className="w-full mt-1 px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:border-[#00BAF2] outline-none bg-white"
                >
                  {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.flag} {l.name}</option>)}
                </select>
              </div>
            </div>

            {error && (
              <div className="text-red-600 text-xs bg-red-50 border border-red-200 rounded-xl p-2.5">{error}</div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#00BAF2] hover:bg-[#009fd4] disabled:bg-[#00BAF2]/50 text-white py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Already registered?{' '}
            <Link to="/login" className="text-[#00BAF2] font-semibold hover:underline">Sign in</Link>
          </p>
        </motion.div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Paytm Merchant Copilot · Secure Registration
        </p>
      </div>
    </div>
  );
}
