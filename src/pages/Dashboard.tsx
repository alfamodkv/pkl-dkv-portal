import { useEffect, useMemo } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Building2,
  MapPin,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  Award,
  FolderHeart,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ProgressRing } from '@/components/shared/ProgressRing'
import { useAuthStore } from '@/store/authStore'
import { useDataStore } from '@/store/dataStore'
import { useStudentsStore } from '@/store/studentsStore'
import { ASSIGNMENTS, MIN_ASSIGNMENTS_REQUIRED, PASSING_SCORE } from '@/data/assignments'
import { BADGES } from '@/data/badges'
import { getIcon } from '@/lib/icon-map'
import { cn, formatDateTime, initials } from '@/lib/utils'
import type { Submission } from '@/types'

const STATUS_META: Record<Submission['status'], { label: string; variant: 'default' | 'secondary' | 'accent' | 'outline' | 'success' | 'warning' | 'destructive'; icon: typeof Clock }> = {
  submitted: { label: 'Menunggu Review', variant: 'outline', icon: Clock },
  in_review: { label: 'Sedang Direview', variant: 'secondary', icon: Clock },
  revision: { label: 'Perlu Revisi', variant: 'warning', icon: AlertCircle },
  approved: { label: 'Disetujui', variant: 'success', icon: CheckCircle2 },
  rejected: { label: 'Ditolak', variant: 'destructive', icon: AlertCircle },
}

function computeBadges(submissions: Submission[]) {
  const approved = submissions.filter((s) => s.status === 'approved')
  const earned = new Set<string>()

  if (approved.some((s) => (s.rubric?.creativity ?? 0) >= 5)) earned.add('creative-monster')
  if (approved.filter((s) => ['a1', 'a2'].includes(s.assignmentId) && (s.finalScore ?? 0) >= 90).length >= 2)
    earned.add('typography-master')
  if (approved.some((s) => s.assignmentId === 'a7' && (s.finalScore ?? 0) >= 85)) earned.add('motion-wizard')
  if (approved.filter((s) => s.assignmentId === 'a2').length >= 3) earned.add('branding-expert')
  if (
    approved.reduce((sum, s) => sum + (s.rubric?.detailCraftsmanship ?? 0), 0) / (approved.length || 1) >= 4.5
  )
    earned.add('perfectionist')
  if (approved.length >= 5) earned.add('outstanding-portfolio')

  return Array.from(earned)
}

export default function Dashboard() {
  const user = useAuthStore((s) => s.user)
  const submissions = useDataStore((s) => s.submissions)
  const hallOfFame = useDataStore((s) => s.hallOfFame)
  const students = useStudentsStore((s) => s.students)
  const fetchStudents = useStudentsStore((s) => s.fetchStudents)

  useEffect(() => {
    fetchStudents()
  }, [fetchStudents])

  const student = useMemo(() => students.find((s) => s.id === user?.studentId), [user, students])
  const mySubmissions = useMemo(
    () =>
      submissions
        .filter((s) => s.studentId === user?.studentId)
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()),
    [submissions, user]
  )

  if (user?.role === 'admin') return <Navigate to="/admin" replace />
  if (!student) return null

  const approved = mySubmissions.filter((s) => s.status === 'approved')
  const completion = Math.min(100, Math.round((approved.length / MIN_ASSIGNMENTS_REQUIRED) * 100))
  const avgScore = approved.length
    ? Math.round(approved.reduce((sum, s) => sum + (s.finalScore ?? 0), 0) / approved.length)
    : 0
  const remaining = Math.max(MIN_ASSIGNMENTS_REQUIRED - approved.length, 0)
  const earnedBadges = computeBadges(mySubmissions)
  const isFeatured = hallOfFame.some((h) => h.studentId === student.id)
  if (isFeatured) earnedBadges.push('hall-of-fame')
  const latestFeedback = mySubmissions.find((s) => s.feedback)

  return (
    <div className="space-y-10">
      {/* Profile header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card className="overflow-hidden">
          <CardContent className="flex flex-col items-center gap-8 p-8 sm:flex-row sm:p-10">
            <Avatar className="h-24 w-24 shrink-0 border-2 border-white/10">
              <AvatarFallback className="text-2xl">{initials(student.name)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center sm:text-left">
              <h1 className="font-display text-2xl font-semibold text-white sm:text-3xl">{student.name}</h1>
              <p className="mt-1 font-mono text-sm text-white/40">NIS {student.nis} · {student.className}</p>
              <div className="mt-3 flex flex-wrap justify-center gap-3 text-sm text-white/55 sm:justify-start">
                <span className="flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-primary" /> {student.company}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-secondary" /> {student.companyCity}
                </span>
              </div>
            </div>
            <ProgressRing value={completion} label={`${completion}%`} sublabel="Kelulusan" size={128} strokeWidth={10} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: 'Tugas Selesai', value: approved.length, icon: CheckCircle2, color: 'text-emerald-400' },
          { label: 'Sisa Minimum', value: remaining, icon: Clock, color: 'text-amber-400' },
          { label: 'Estimasi Skor', value: avgScore || '–', icon: Sparkles, color: 'text-primary' },
          { label: 'Total Submission', value: mySubmissions.length, icon: ArrowUpRight, color: 'text-secondary' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-6">
              <stat.icon className={cn('h-4 w-4', stat.color)} />
              <p className="mt-3 font-display text-3xl font-bold text-white">{stat.value}</p>
              <p className="mt-1 text-xs text-white/45">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Submission history */}
        <div className="space-y-4 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold text-white">Riwayat Submission</h2>
          {mySubmissions.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
                <FolderHeart className="h-6 w-6 text-white/30" />
                <p className="text-sm text-white/50">Belum ada submission. Yuk mulai kumpulkan tugas pertamamu!</p>
                <Link to="/upload" className="text-sm font-medium text-primary hover:underline">
                  Upload sekarang →
                </Link>
              </CardContent>
            </Card>
          )}
          <div className="space-y-3">
            {mySubmissions.map((s, i) => {
              const assignment = ASSIGNMENTS.find((a) => a.id === s.assignmentId)!
              const Icon = getIcon(assignment.icon)
              const meta = STATUS_META[s.status]
              return (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                >
                  <Card className="card-lift">
                    <CardContent className="flex items-center gap-4 p-5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/15">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-white">{assignment.title}</p>
                        <p className="text-xs text-white/40">{formatDateTime(s.submittedAt)}</p>
                        {s.feedback && <p className="mt-1 truncate text-xs text-white/50">"{s.feedback}"</p>}
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <Badge variant={meta.variant}>
                          <meta.icon className="h-3 w-3" /> {meta.label}
                        </Badge>
                        {s.finalScore != null && (
                          <span className="font-display text-lg font-bold text-white">{s.finalScore}</span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Sidebar: feedback + badges */}
        <div className="space-y-6">
          {latestFeedback && (
            <Card>
              <CardContent className="p-6">
                <h3 className="font-display text-sm font-semibold text-white">Feedback Terbaru</h3>
                <p className="mt-3 text-sm italic leading-relaxed text-white/60">"{latestFeedback.feedback}"</p>
                <p className="mt-3 text-xs text-white/35">
                  — {ASSIGNMENTS.find((a) => a.id === latestFeedback.assignmentId)?.title}
                </p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="p-6">
              <h3 className="mb-4 flex items-center gap-1.5 font-display text-sm font-semibold text-white">
                <Award className="h-4 w-4 text-accent" /> Achievement Badges
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {BADGES.map((b) => {
                  const earned = earnedBadges.includes(b.id)
                  return (
                    <div
                      key={b.id}
                      title={`${b.name} — ${b.description}`}
                      className={cn(
                        'flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition-all',
                        earned ? 'border-white/15 bg-white/[0.04]' : 'border-white/5 opacity-30 grayscale'
                      )}
                    >
                      <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white', b.color)}>
                        <Award className="h-4 w-4" />
                      </div>
                      <span className="text-[10px] leading-tight text-white/60">{b.name}</span>
                    </div>
                  )
                })}
              </div>
              <p className="mt-2 text-xs text-white/40">
                Skor kelulusan minimum: <span className="text-white">{PASSING_SCORE}</span>
              </p>
              <Link to="/portfolio" className="mt-4 flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                Lihat portofolio saya <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
