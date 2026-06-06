import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, MessageSquare, Mic, Package, TrendingUp,
  FileText, Settings, Receipt, BookOpen, ArrowLeftRight,
  LogOut, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { cn } from '../lib/utils';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/chat', icon: MessageSquare, label: 'Business Assistant' },
  { to: '/voice', icon: Mic, label: 'Voice' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
  { to: '/inventory', icon: Package, label: 'Inventory' },
  { to: '/forecasting', icon: TrendingUp, label: 'Forecasting' },
  { to: '/invoice', icon: Receipt, label: 'Invoice Scan' },
  { to: '/khata', icon: BookOpen, label: 'Khata Book' },
  { to: '/reports', icon: FileText, label: 'Reports' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

interface SidebarProps {
  open: boolean;
  onToggle: () => void;
}

export default function Sidebar({ open, onToggle }: SidebarProps) {
  const { logout, merchant } = useAuthStore();
  const navigate = useNavigate();

  return (
    <motion.aside
      animate={{ width: open ? 240 : 64 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="relative flex flex-col bg-[#002970] text-white h-full flex-shrink-0 overflow-hidden z-20"
    >
      {/* Logo */}
      <div className="flex items-center h-14 px-4 border-b border-white/10 flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-[#00BAF2] flex items-center justify-center flex-shrink-0">
          <span className="font-black text-white text-sm">P</span>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              className="ml-3 overflow-hidden whitespace-nowrap"
            >
              <p className="font-black text-sm text-white leading-tight">paytm</p>
              <p className="text-[10px] text-[#00BAF2] font-medium leading-tight">Business</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Merchant Info */}
      <AnimatePresence>
        {open && merchant && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-4 py-3 border-b border-white/10"
          >
            <p className="text-xs text-white/50 truncate">{merchant.city}</p>
            <p className="text-sm font-semibold truncate text-white">{merchant.businessName}</p>
            <p className="text-[10px] text-[#00BAF2] truncate font-mono">{merchant.paytmMid}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-4 py-2.5 mx-2 rounded-xl transition-all duration-150 group',
              isActive
                ? 'bg-[#00BAF2] text-white'
                : 'text-white/60 hover:bg-white/8 hover:text-white'
            )}
          >
            {({ isActive }) => (
              <>
                <Icon className={cn('flex-shrink-0 w-4 h-4', !open && 'w-5 h-5', isActive && 'text-white')} />
                <AnimatePresence>
                  {open && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm font-medium whitespace-nowrap overflow-hidden"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-2 border-t border-white/10">
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-white/50 hover:bg-red-500/20 hover:text-red-300 transition-all"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          <AnimatePresence>
            {open && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-sm font-medium">
                Sign Out
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-16 w-6 h-6 bg-[#00BAF2] rounded-full flex items-center justify-center shadow-lg hover:bg-[#009fd4] transition-colors z-30"
      >
        {open ? <ChevronLeft className="w-3 h-3 text-white" /> : <ChevronRight className="w-3 h-3 text-white" />}
      </button>
    </motion.aside>
  );
}
