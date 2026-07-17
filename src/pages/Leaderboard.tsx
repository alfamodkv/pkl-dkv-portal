import { useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Medal, Images, FileStack, Crown, EyeOff } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { useDataStore } from '@/store/dataStore'
import { useStudentsStore } from '@/store/studentsStore'
import { ASSIGNMENTS } from '@/data/assignments'
import { cn, initials } from '@/lib/utils'

function computeCreativePoints(approvedCount: number, totalCount: number, portfolioCount: number) {
  return approvedCount * 40 + totalCount * 10 + portfolioCount * 15
}

export default function Leaderboard() {
  const submissions = useDataStore((s) => s.submissions)
  const hallOfFame = useDataStore((s) => s.hallOfFame)
  const enabled = useDataStore((s) => s.leaderboardEnabled)
  const students = useStudentsStore((s) => s.students)
  const fetchStudents = useStudentsStore((s) => s.fetchStudents)

  useEffect(() => {
    fetchStudents()
  }, [fetchStudents])

  const ranking = useMemo(() => {
    return students.map((student) => {
      const mine = submissions.filter((s) => s.studentId === student.id)
      const approved = mine.filter((s) => s.status === 'approved')
      const featured = hallOfFame.filter((h) => h.studentId === student.id).length
      const uniqueCategories = new Set(approved.map((s) => s.assignmentId)).size
      return {
        student,
        submissionCount: mine.length,
        approvedCount: approved.length,
        portfolioCount: approved.length,
        featured,
        uniqueCategories,
        points: computeCreativePoints(approved.length, mine.length, approved.length) + featured * 50,
      }
    })
      .filter((r) => r.submissionCount > 0)
      .sort((a, b) => b.points - a.points)
  }, [submissions, hallOfFame, students])

  if (!enabled) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <CardContent className="flex flex-col items-center gap-3 p-10">
          <EyeOff className="h-8 w-8 text-white/30" />
          <p className="text-white/60">Leaderboard sedang dinonaktifkan oleh guru pembimbing.</p>
        </CardContent>
      </Card>
    )
  }

  const podium = ranking.slice(0, 3)
  const rest = ranking.slice(3)

  return (
    <div className="space-y-10">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs text-accent">
          <Trophy className="h-3 w-3" /> Leaderboard
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold text-white">Papan Kreativitas</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-white/55">
          Peringkat berdasarkan Creative Points — tidak menampilkan nilai/skor secara publik.
        </p>
      </div>

      {podium.length > 0 && (
        <div className="mx-auto grid max-w-3xl grid-cols-3 items-end gap-4">
          {[podium[1], podium[0], podium[2]].map((entry, i) => {
            if (!entry) return <div key={i} />
            const rank = i === 1 ? 1 : i === 0 ? 2 : 3
            const height = rank === 1 ? 'h-44 sm:h-56' : rank === 2 ? 'h-36 sm:h-44' : 'h-28 sm:h-36'
            return (
              <motion.div
                key={entry.student.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: rank * 0.1 }}
                className="flex flex-col items-center gap-3"
              >
                <Avatar className={cn('border-2', rank === 1 ? 'h-16 w-16 border-amber-400' : 'h-12 w-12 border-white/15')}>
                  <AvatarFallback>{initials(entry.student.name)}</AvatarFallback>
                </Avatar>
                <p className="max-w-[110px] truncate text-center text-sm font-medium text-white">{entry.student.name}</p>
                <p className="text-xs text-white/40">{entry.points} pts</p>
                <div
                  className={cn(
                    'glass-strong flex w-full flex-col items-center justify-start gap-1 rounded-t-2xl border border-white/10 pt-3',
                    height
                  )}
                >
                  {rank === 1 && <Crown className="h-5 w-5 text-amber-400" />}
                  <span className="font-display text-2xl font-bold text-white/80">#{rank}</span>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      <div className="mx-auto max-w-3xl space-y-2">
        {rest.map((entry, i) => (
          <motion.div
            key={entry.student.id}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.04 }}
          >
            <Card>
              <CardContent className="flex items-center gap-4 p-4">
                <span className="w-6 text-center font-mono text-sm text-white/30">{i + 4}</span>
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="text-xs">{initials(entry.student.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">{entry.student.name}</p>
                  <p className="text-xs text-white/40">{entry.student.company}</p>
                </div>
                <div className="hidden items-center gap-4 text-xs text-white/45 sm:flex">
                  <span className="flex items-center gap-1">
                    <FileStack className="h-3.5 w-3.5" /> {entry.submissionCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <Images className="h-3.5 w-3.5" /> {entry.portfolioCount}
                  </span>
                  {entry.featured > 0 && (
                    <span className="flex items-center gap-1 text-accent">
                      <Crown className="h-3.5 w-3.5" /> {entry.featured}
                    </span>
                  )}
                </div>
                <Badge variant="outline">
                  <Medal className="h-3 w-3" /> {entry.points} pts
                </Badge>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <p className="mx-auto max-w-md text-center text-xs text-white/30">
        Creative Points dihitung dari jumlah submission, karya disetujui, dan karya yang difitur —
        bukan dari nilai akademik. {ASSIGNMENTS.length} jenis tugas tersedia untuk dieksplorasi.
      </p>
    </div>
  )
}
