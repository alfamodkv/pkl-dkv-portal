import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { AttendanceRecord, AttendanceStatus } from '@/types'

interface NewAttendanceInput {
  studentId: string
  tanggal: string
  hari: string
  guruPengampu: string
  mataPelajaran: string
  materi: string
  materiImagePaths: string[]
  materiFilePaths: string[]
  materiLink?: string
  tempatPkl: string
  status: AttendanceStatus
  fotoPath?: string
  pembelajaran: string
  pernyataanJujur: boolean
}

interface AttendanceState {
  records: AttendanceRecord[]
  loading: boolean
  loaded: boolean
  fetchAll: () => Promise<void>
  submitAttendance: (input: NewAttendanceInput) => Promise<{ ok: true } | { ok: false; error: string }>
}

function mapRow(row: Record<string, unknown>): AttendanceRecord {
  return {
    id: row.id as string,
    studentId: row.student_id as string,
    studentName: (row as { profiles?: { name?: string } }).profiles?.name ?? '',
    nis: (row as { profiles?: { nis?: string } }).profiles?.nis ?? '',
    tanggal: row.tanggal as string,
    hari: row.hari as string,
    guruPengampu: row.guru_pengampu as string,
    mataPelajaran: row.mata_pelajaran as string,
    materi: row.materi as string,
    materiImagePaths: (row.materi_image_paths as string[]) ?? [],
    materiFilePaths: (row.materi_file_paths as string[]) ?? [],
    materiLink: (row.materi_link as string) ?? undefined,
    tempatPkl: row.tempat_pkl as string,
    status: row.status as AttendanceStatus,
    fotoPath: (row.foto_path as string) ?? undefined,
    pembelajaran: row.pembelajaran as string,
    pernyataanJujur: row.pernyataan_jujur as boolean,
    createdAt: row.created_at as string,
  }
}

export const useAttendanceStore = create<AttendanceState>()((set, get) => ({
  records: [],
  loading: false,
  loaded: false,

  fetchAll: async () => {
    if (get().loading) return
    set({ loading: true })
    const { data, error } = await supabase
      .from('attendance')
      .select('*, profiles!attendance_student_id_fkey(name, nis)')
      .order('tanggal', { ascending: false })

    if (error) {
      console.error('[attendanceStore] fetch failed:', error.message)
      set({ loading: false })
      return
    }

    set({ records: (data ?? []).map(mapRow), loading: false, loaded: true })
  },

  submitAttendance: async (input) => {
    const { error } = await supabase.from('attendance').insert({
      student_id: input.studentId,
      tanggal: input.tanggal,
      hari: input.hari,
      guru_pengampu: input.guruPengampu,
      mata_pelajaran: input.mataPelajaran,
      materi: input.materi,
      materi_image_paths: input.materiImagePaths,
      materi_file_paths: input.materiFilePaths,
      materi_link: input.materiLink ?? null,
      tempat_pkl: input.tempatPkl,
      status: input.status,
      foto_path: input.fotoPath ?? null,
      pembelajaran: input.pembelajaran,
      pernyataan_jujur: input.pernyataanJujur,
    })

    if (error) {
      if (error.code === '23505') {
        return { ok: false, error: 'Kamu sudah mengisi presensi untuk tanggal ini.' }
      }
      return { ok: false, error: error.message }
    }

    await get().fetchAll()
    return { ok: true }
  },
}))
