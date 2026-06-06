import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
}

interface Merchant {
  _id: string;
  businessName: string;
  ownerName: string;
  phone: string;
  email: string;
  paytmMid: string;
  preferredLanguage: string;
  category: string;
  city: string;
  state: string;
  gstNumber?: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  merchant: Merchant | null;
  isAuthenticated: boolean;
  setAuth: (token: string, user: User, merchant: Merchant) => void;
  setMerchant: (merchant: Merchant) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      merchant: null,
      isAuthenticated: false,
      setAuth: (token, user, merchant) => {
        localStorage.setItem('token', token);
        set({ token, user, merchant, isAuthenticated: true });
      },
      setMerchant: (merchant) => set({ merchant }),
      logout: () => {
        localStorage.removeItem('token');
        set({ token: null, user: null, merchant: null, isAuthenticated: false });
      },
    }),
    { name: 'paytm-auth' }
  )
);
