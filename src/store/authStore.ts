import { create } from 'zustand'
import { supabase, usernameToEmail } from '@/lib/supabase'
import type { AuthUser } from '@/types'

interface AuthState {
  user: AuthUser | null
  initialized: boolean
  init: () => Promise<void>
  login: (username: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>
  logout: () => Promise<void>
}

async function loadProfile(userId: string): Promise<AuthUser | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
  if (error || !data) return null

  return {
    uid: data.id,
    username: data.username,
    role: data.role,
    name: data.name,
    nis: data.nis ?? undefined,
    studentId: data.role === 'student' ? data.id : undefined,
  }
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  initialized: false,

  init: async () => {
    const { data } = await supabase.auth.getSession()
    if (data.session?.user) {
      const profile = await loadProfile(data.session.user.id)
      set({ user: profile, initialized: true })
    } else {
      set({ user: null, initialized: true })
    }

    supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const profile = await loadProfile(session.user.id)
        set({ user: profile })
      } else {
        set({ user: null })
      }
    })
  },

  login: async (username, password) => {
    const email = usernameToEmail(username)
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error || !data.user) {
      return { ok: false, error: 'Username atau password salah.' }
    }

    const profile = await loadProfile(data.user.id)
    if (!profile) {
      return { ok: false, error: 'Akun ditemukan tapi profil belum lengkap. Hubungi admin.' }
    }

    set({ user: profile })
    return { ok: true }
  },

  logout: async () => {
    await supabase.auth.signOut()
    set({ user: null })
  },
}))
