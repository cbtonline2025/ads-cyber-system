import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Guru {
  id: string
  nama: string
  ttl?: string
  nip?: string
  jabatan?: string
  noKontak?: string
  alamat?: string
  email?: string
  motto?: string
}

interface AuthState {
  isAuthenticated: boolean
  guru: Guru | null
  login: (guru: Guru) => void
  logout: () => void
  updateGuru: (guru: Partial<Guru>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      guru: null,
      login: (guru) => set({ isAuthenticated: true, guru }),
      logout: () => set({ isAuthenticated: false, guru: null }),
      updateGuru: (updatedGuru) =>
        set((state) => ({
          guru: state.guru ? { ...state.guru, ...updatedGuru } : null,
        })),
    }),
    {
      name: 'ads-auth-storage',
    }
  )
)
