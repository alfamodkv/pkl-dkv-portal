import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import { computeFinalScore } from '@/lib/scoring'
import { getPublicUrl } from '@/lib/storage'
import type { HallOfFameEntry, Notification, RubricScores, Submission, SubmissionStatus } from '@/types'

interface NewSubmissionInput {
  studentId: string
  studentName: string
  nis: string
  assignmentId: string
  driveLink: string
  editableLink?: string
  notes?: string
  filePath?: string
}

interface DataState {
  submissions: Submission[]
  notifications: Notification[]
  hallOfFame: HallOfFameEntry[]
  leaderboardEnabled: boolean
  loaded: boolean
  loading: boolean

  fetchAll: () => Promise<void>
  fetchPublicHallOfFame: () => Promise<void>
  addSubmission: (input: NewSubmissionInput) => Promise<Submission | null>
  setStatus: (id: string, status: SubmissionStatus) => Promise<void>
  scoreSubmission: (id: string, rubric: RubricScores, manualBonus: number, feedback: string) => Promise<void>
  setAiRecommendation: (id: string, rec: Submission['aiRecommendation']) => Promise<void>
  markNotificationRead: (id: string) => Promise<void>
  markAllNotificationsRead: (studentId: string) => Promise<void>
  toggleLeaderboard: () => Promise<void>
  featureInHallOfFame: (entry: Omit<HallOfFameEntry, 'id' | 'featuredAt'>) => Promise<void>
  removeFromHallOfFame: (id: string) => Promise<void>
}

// ---- DB row <-> app type mapping ------------------------------------------

function mapSubmission(row: Record<string, unknown>): Submission {
  return {
    id: row.id as string,
    studentId: row.student_id as string,
    studentName: (row.student_name as string) ?? '',
    nis: (row.nis as string) ?? '',
    assignmentId: row.assignment_id as string,
    driveLink: row.drive_link as string,
    editableLink: (row.editable_link as string) ?? undefined,
    notes: (row.notes as string) ?? undefined,
    fileUrl: row.file_path ? getPublicUrl('submissions', row.file_path as string) : undefined,
    status: row.status as SubmissionStatus,
    submittedAt: row.submitted_at as string,
    rubric: (row.rubric as RubricScores) ?? undefined,
    difficultyBonus: (row.difficulty_bonus as number) ?? undefined,
    bonusScore: (row.bonus_score as number) ?? undefined,
    finalScore: (row.final_score as number) ?? undefined,
    feedback: (row.feedback as string) ?? undefined,
    aiRecommendation: (row.ai_recommendation as Submission['aiRecommendation']) ?? undefined,
    reviewedAt: (row.reviewed_at as string) ?? undefined,
  }
}

function mapNotification(row: Record<string, unknown>): Notification {
  return {
    id: row.id as string,
    studentId: row.student_id as string,
    type: row.type as Notification['type'],
    title: row.title as string,
    message: row.message as string,
    createdAt: row.created_at as string,
    read: row.read as boolean,
  }
}

function mapHallOfFame(row: Record<string, unknown>): HallOfFameEntry {
  return {
    id: row.id as string,
    submissionId: (row.submission_id as string) ?? '',
    studentId: row.student_id as string,
    studentName: (row.student_name as string) ?? '',
    company: (row.company as string) ?? '',
    assignmentTitle: row.assignment_title as string,
    image: row.image_url as string,
    caption: (row.caption as string) ?? '',
    featuredAt: row.featured_at as string,
  }
}

export const useDataStore = create<DataState>()((set, get) => ({
  submissions: [],
  notifications: [],
  hallOfFame: [],
  leaderboardEnabled: true,
  loaded: false,
  loading: false,

  fetchAll: async () => {
    if (get().loading) return
    set({ loading: true })

    const [subsRes, notifsRes, hofRes, settingsRes] = await Promise.all([
      supabase
        .from('submissions')
        .select('*, profiles!submissions_student_id_fkey(name, nis)')
        .order('submitted_at', { ascending: false }),
      supabase.from('notifications').select('*').order('created_at', { ascending: false }),
      supabase.from('hall_of_fame').select('*, profiles!hall_of_fame_student_id_fkey(name)').order('featured_at', { ascending: false }),
      supabase.from('settings').select('*').single(),
    ])

    const submissions = (subsRes.data ?? []).map((row) =>
      mapSubmission({
        ...row,
        student_name: (row as { profiles?: { name?: string } }).profiles?.name,
        nis: (row as { profiles?: { nis?: string } }).profiles?.nis,
      })
    )
    const notifications = (notifsRes.data ?? []).map(mapNotification)
    const hallOfFame = (hofRes.data ?? []).map((row) =>
      mapHallOfFame({ ...row, student_name: (row as { profiles?: { name?: string } }).profiles?.name })
    )

    set({
      submissions,
      notifications,
      hallOfFame,
      leaderboardEnabled: settingsRes.data?.leaderboard_enabled ?? true,
      loading: false,
      loaded: true,
    })
  },

  /** Public read (no auth required) — used on the landing page's Hall of Fame teaser. */
  fetchPublicHallOfFame: async () => {
    const { data } = await supabase
      .from('hall_of_fame')
      .select('*, profiles!hall_of_fame_student_id_fkey(name)')
      .order('featured_at', { ascending: false })
      .limit(6)

    const hallOfFame = (data ?? []).map((row) =>
      mapHallOfFame({ ...row, student_name: (row as { profiles?: { name?: string } }).profiles?.name })
    )
    set({ hallOfFame })
  },

  addSubmission: async (input) => {
    const { data, error } = await supabase
      .from('submissions')
      .insert({
        student_id: input.studentId,
        assignment_id: input.assignmentId,
        drive_link: input.driveLink,
        editable_link: input.editableLink ?? null,
        notes: input.notes ?? null,
        file_path: input.filePath ?? null,
        status: 'submitted',
      })
      .select()
      .single()

    if (error || !data) {
      console.error('[dataStore] addSubmission failed:', error?.message)
      return null
    }

    const submission = mapSubmission({ ...data, student_name: input.studentName, nis: input.nis })

    await supabase.from('notifications').insert({
      student_id: input.studentId,
      type: 'received',
      title: 'Tugas diterima',
      message: 'Submission kamu telah kami terima dan akan segera direview.',
    })

    set((state) => ({ submissions: [submission, ...state.submissions] }))
    await get().fetchAll()
    return submission
  },

  setStatus: async (id, status) => {
    const sub = get().submissions.find((s) => s.id === id)
    if (!sub) return

    const { error } = await supabase.from('submissions').update({ status }).eq('id', id)
    if (error) {
      console.error('[dataStore] setStatus failed:', error.message)
      return
    }

    const messages: Partial<Record<SubmissionStatus, { title: string; message: string; type: Notification['type'] }>> = {
      revision: { title: 'Revisi diminta', message: 'Ada catatan revisi untuk submission kamu.', type: 'revision' },
      approved: { title: 'Submission disetujui', message: 'Submission kamu telah disetujui pembimbing.', type: 'approved' },
      rejected: { title: 'Submission ditolak', message: 'Submission kamu perlu diperbaiki dan dikirim ulang.', type: 'rejected' },
    }
    const m = messages[status]
    if (m) {
      await supabase.from('notifications').insert({
        student_id: sub.studentId,
        type: m.type,
        title: m.title,
        message: m.message,
      })
    }

    set((state) => ({ submissions: state.submissions.map((s) => (s.id === id ? { ...s, status } : s)) }))
    await get().fetchAll()
  },

  scoreSubmission: async (id, rubric, manualBonus, feedback) => {
    const sub = get().submissions.find((s) => s.id === id)
    if (!sub) return
    const { difficultyBonus, finalScore } = computeFinalScore(rubric, sub.assignmentId, manualBonus)

    const { error } = await supabase
      .from('submissions')
      .update({
        rubric,
        bonus_score: manualBonus,
        difficulty_bonus: difficultyBonus,
        final_score: finalScore,
        feedback,
        status: 'approved',
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      console.error('[dataStore] scoreSubmission failed:', error.message)
      return
    }

    await supabase.from('notifications').insert({
      student_id: sub.studentId,
      type: 'score',
      title: 'Nilai diterbitkan',
      message: `Skor akhir ${finalScore} untuk submission kamu telah diterbitkan.`,
    })

    await get().fetchAll()
  },

  setAiRecommendation: async (id, rec) => {
    const { error } = await supabase.from('submissions').update({ ai_recommendation: rec }).eq('id', id)
    if (error) {
      console.error('[dataStore] setAiRecommendation failed:', error.message)
      return
    }
    set((state) => ({
      submissions: state.submissions.map((s) => (s.id === id ? { ...s, aiRecommendation: rec } : s)),
    }))
  },

  markNotificationRead: async (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }))
    await supabase.from('notifications').update({ read: true }).eq('id', id)
  },

  markAllNotificationsRead: async (studentId) => {
    set((state) => ({
      notifications: state.notifications.map((n) => (n.studentId === studentId ? { ...n, read: true } : n)),
    }))
    await supabase.from('notifications').update({ read: true }).eq('student_id', studentId)
  },

  toggleLeaderboard: async () => {
    const next = !get().leaderboardEnabled
    set({ leaderboardEnabled: next })
    await supabase.from('settings').update({ leaderboard_enabled: next }).eq('id', true)
  },

  featureInHallOfFame: async (entry) => {
    const { error } = await supabase.from('hall_of_fame').insert({
      submission_id: entry.submissionId || null,
      student_id: entry.studentId,
      assignment_title: entry.assignmentTitle,
      image_url: entry.image,
      caption: entry.caption,
    })
    if (error) {
      console.error('[dataStore] featureInHallOfFame failed:', error.message)
      return
    }
    await get().fetchAll()
  },

  removeFromHallOfFame: async (id) => {
    set((state) => ({ hallOfFame: state.hallOfFame.filter((h) => h.id !== id) }))
    await supabase.from('hall_of_fame').delete().eq('id', id)
  },
}))
