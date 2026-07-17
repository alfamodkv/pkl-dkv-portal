import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { Student } from '@/types'

interface StudentsState {
  students: Student[]
  loading: boolean
  loaded: boolean
  fetchStudents: () => Promise<void>
}

export const useStudentsStore = create<StudentsState>()((set, get) => ({
  students: [],
  loading: false,
  loaded: false,

  fetchStudents: async () => {
    if (get().loaded || get().loading) return
    set({ loading: true })

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'student')
      .order('name', { ascending: true })

    if (error) {
      console.error('[studentsStore] fetch failed:', error.message)
      set({ loading: false })
      return
    }

    const students: Student[] = (data ?? []).map((row) => ({
      id: row.id,
      username: row.username,
      password: '',
      name: row.name,
      nis: row.nis ?? '',
      className: row.kelas ?? '',
      company: row.company ?? '',
      companyCity: row.company_city ?? '',
      companyAddress: row.company_address ?? undefined,
      supervisor: undefined,
      avatarSeed: row.avatar_seed ?? row.username,
      joinedAt: row.created_at,
    }))

    set({ students, loading: false, loaded: true })
  },
}))
