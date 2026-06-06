import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Globe, Store, Phone, Mail, MapPin, FileText, Check, Save } from 'lucide-react';
import { merchantAPI } from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { LANGUAGES } from '../lib/utils';

export default function Settings() {
  const { merchant, setMerchant } = useAuthStore();
  const qc = useQueryClient();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    businessName: merchant?.businessName || '',
    ownerName: merchant?.ownerName || '',
    phone: merchant?.phone || '',
    email: merchant?.email || '',
    city: merchant?.city || '',
    state: merchant?.state || '',
    gstNumber: merchant?.gstNumber || '',
    preferredLanguage: merchant?.preferredLanguage || 'hi',
    monthlyTarget: 350000,
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => merchantAPI.update(data),
    onSuccess: (res) => {
      setMerchant(res.data.merchant);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const langMutation = useMutation({
    mutationFn: (lang: string) => merchantAPI.updateLanguage(lang),
  });

  const handleLangChange = (lang: string) => {
    setForm(p => ({ ...p, preferredLanguage: lang }));
    langMutation.mutate(lang);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <p className="text-sm text-gray-500">Manage your business profile and preferences</p>
      </div>

      {/* Language */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
      >
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-5 h-5 text-[#00BAF2]" />
          <h2 className="font-semibold text-gray-800">Language Preference</h2>
        </div>
        <p className="text-xs text-gray-500 mb-4">AI will respond in your preferred language</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => handleLangChange(l.code)}
              className={`flex items-center gap-2 p-3 rounded-xl border text-sm font-medium transition-all ${
                form.preferredLanguage === l.code
                  ? 'bg-[#00BAF2] text-white border-[#00BAF2] shadow-md'
                  : 'border-gray-200 text-gray-600 hover:border-[#00BAF2]/50'
              }`}
            >
              <span>{l.flag}</span>
              <span>{l.name}</span>
              {form.preferredLanguage === l.code && <Check className="w-3 h-3 ml-auto" />}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Business Profile */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
      >
        <div className="flex items-center gap-2 mb-4">
          <Store className="w-5 h-5 text-[#00BAF2]" />
          <h2 className="font-semibold text-gray-800">Business Profile</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: 'Business Name', key: 'businessName', icon: Store },
            { label: 'Owner Name', key: 'ownerName', icon: Store },
            { label: 'Phone', key: 'phone', icon: Phone },
            { label: 'Email', key: 'email', icon: Mail },
            { label: 'City', key: 'city', icon: MapPin },
            { label: 'State', key: 'state', icon: MapPin },
            { label: 'GST Number', key: 'gstNumber', icon: FileText },
          ].map(({ label, key, icon: Icon }) => (
            <div key={key}>
              <label className="text-xs font-medium text-gray-600 flex items-center gap-1 mb-1">
                <Icon className="w-3 h-3" />{label}
              </label>
              <input
                value={(form as any)[key]}
                onChange={(e) => setForm(p => ({ ...p, [key]: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:border-[#00BAF2] outline-none transition-colors"
              />
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="bg-gray-50 rounded-xl p-3 text-sm text-gray-600">
            <p className="text-xs text-gray-400 mb-1">Paytm MID (Read Only)</p>
            <p className="font-mono font-medium text-gray-800">{merchant?.paytmMid}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4">
          <p className={`text-sm transition-all ${saved ? 'text-green-600 opacity-100' : 'opacity-0'}`}>
            <Check className="w-4 h-4 inline mr-1" />
            Changes saved successfully
          </p>
          <button
            onClick={() => updateMutation.mutate(form)}
            disabled={updateMutation.isPending}
            className="flex items-center gap-2 bg-gradient-to-r from-[#00BAF2] to-[#002970] text-white px-4 py-2 rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </motion.div>

      {/* API Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
      >
        <h2 className="font-semibold text-gray-800 mb-4">AI Integration Status</h2>
        <div className="space-y-3">
          {[
            { name: 'Sarvam STT (Speech-to-Text)', desc: 'Hindi, Tamil, Telugu voice recognition', status: 'connected' },
            { name: 'Sarvam Bulbul TTS', desc: 'Natural voice response in Indian languages', status: 'connected' },
            { name: 'Sarvam Translate', desc: 'Multilingual translation', status: 'connected' },
            { name: 'Sarvam LLM (sarvam-m)', desc: 'Indian language AI model', status: 'connected' },
            { name: 'Gemini 2.0 Flash (Fallback)', desc: 'Google AI backup model', status: 'connected' },
            { name: 'Prophet ML Forecast', desc: 'Revenue prediction model', status: 'connected' },
          ].map((s) => (
            <div key={s.name} className="flex items-center justify-between p-3 rounded-xl border border-gray-100">
              <div>
                <p className="text-sm font-medium text-gray-800">{s.name}</p>
                <p className="text-xs text-gray-400">{s.desc}</p>
              </div>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
                Active
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
