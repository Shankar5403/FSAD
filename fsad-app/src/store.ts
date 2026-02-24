import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Role = 'admin' | 'professional' | 'user' | 'support';

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  status: string;
}

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    {
      name: 'prolink-auth',
    }
  )
);
