import { Menu, Bell, Globe } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { notificationsAPI } from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDate } from '../lib/utils';

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { merchant, user } = useAuthStore();
  const [notifOpen, setNotifOpen] = useState(false);

  const { data: notifData, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsAPI.list().then(r => r.data.data),
    refetchInterval: 30000,
  });

  const unread = notifData?.unreadCount || 0;

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0 z-10">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="text-gray-500 hover:text-gray-700 transition-colors">
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-sm font-semibold text-gray-800">
            {merchant?.businessName || 'Paytm Merchant Copilot'}
          </h1>
          <p className="text-xs text-gray-500">Paytm Merchant Dashboard</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 text-xs text-gray-500 bg-paytm-light px-3 py-1.5 rounded-full">
          <Globe className="w-3 h-3 text-[#00BAF2]" />
          <span className="font-medium">{merchant?.preferredLanguage?.toUpperCase() || 'HI'}</span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <Bell className="w-5 h-5 text-gray-600" />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden"
              >
                <div className="p-4 bg-gradient-to-r from-[#002970] to-[#00BAF2]">
                  <p className="text-white font-semibold text-sm">Notifications</p>
                  {unread > 0 && <p className="text-white/70 text-xs">{unread} unread</p>}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {(notifData?.notifications || []).length === 0 ? (
                    <p className="text-center text-gray-400 text-sm py-6">No notifications</p>
                  ) : (
                    (notifData?.notifications || []).map((n: any) => (
                      <div key={n._id}
                        className={`p-3 border-b border-gray-50 hover:bg-gray-50 ${!n.read ? 'bg-blue-50/30' : ''}`}>
                        <div className="flex items-start gap-2">
                          <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                            n.priority === 'high' ? 'bg-red-500' :
                            n.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                          }`} />
                          <div>
                            <p className="text-xs font-semibold text-gray-800">{n.title}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                            <p className="text-[10px] text-gray-400 mt-1">{formatDate(n.createdAt)}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00BAF2] to-[#002970] flex items-center justify-center">
          <span className="text-white text-sm font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || 'M'}
          </span>
        </div>
      </div>
    </header>
  );
}
