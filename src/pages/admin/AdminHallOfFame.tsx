import { useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import { Crown, Plus, Trash2, Trophy } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { useDataStore } from '@/store/dataStore'
import { useStudentsStore } from '@/store/studentsStore'
import { ASSIGNMENTS } from '@/data/assignments'

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1626785774573-4b799315345d?q=80&w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?q=80&w=900&auto=format&fit=crop',
]

export default function AdminHallOfFame() {
  const submissions = useDataStore((s) => s.submissions)
  const hallOfFame = useDataStore((s) => s.hallOfFame)
  const featureInHallOfFame = useDataStore((s) => s.featureInHallOfFame)
  const removeFromHallOfFame = useDataStore((s) => s.removeFromHallOfFame)
  const leaderboardEnabled = useDataStore((s) => s.leaderboardEnabled)
  const toggleLeaderboard = useDataStore((s) => s.toggleLeaderboard)
  const students = useStudentsStore((s) => s.students)
  const fetchStudents = useStudentsStore((s) => s.fetchStudents)

  useEffect(() => {
    fetchStudents()
  }, [fetchStudents])

  const candidates = useMemo(
    () =>
      submissions
        .filter((s) => s.status === 'approved' && (s.finalScore ?? 0) >= 85)
        .filter((s) => !hallOfFame.some((h) => h.submissionId === s.id))
        .sort((a, b) => (b.finalScore ?? 0) - (a.finalScore ?? 0))
        .slice(0, 6),
    [submissions, hallOfFame]
  )

  function handleFeature(submissionId: string) {
    const sub = submissions.find((s) => s.id === submissionId)
    if (!sub) return
    const assignment = ASSIGNMENTS.find((a) => a.id === sub.assignmentId)!
    const student = students.find((st) => st.id === sub.studentId)
    const isImage = sub.fileUrl && /\.(png|jpe?g|webp|gif)$/i.test(sub.fileUrl)
    featureInHallOfFame({
      submissionId: sub.id,
      studentId: sub.studentId,
      studentName: sub.studentName,
      company: student?.company ?? '',
      assignmentTitle: assignment.title,
      image: isImage ? sub.fileUrl! : FALLBACK_IMAGES[Math.floor(Math.random() * FALLBACK_IMAGES.length)],
      caption: sub.feedback ?? 'Karya unggulan pilihan pembimbing.',
    })
    toast.success(`${sub.studentName} difitur di Hall of Fame`)
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-white">Hall of Fame &amp; Pengaturan</h1>
        <p className="mt-1 text-sm text-white/50">Kelola karya unggulan dan visibilitas leaderboard.</p>
      </div>

      <Card>
        <CardContent className="flex items-center justify-between p-6">
          <div className="flex items-center gap-3">
            <Trophy className="h-5 w-5 text-accent" />
            <div>
              <Label className="text-sm font-medium normal-case tracking-normal text-white">Leaderboard Mode</Label>
              <p className="text-xs text-white/45">Tampilkan papan Creative Points ke seluruh siswa.</p>
            </div>
          </div>
          <Switch checked={leaderboardEnabled} onCheckedChange={toggleLeaderboard} />
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-4 font-display text-lg font-semibold text-white">Kandidat (skor ≥ 85)</h2>
        {candidates.length === 0 ? (
          <Card><CardContent className="p-8 text-center text-sm text-white/40">Tidak ada kandidat baru saat ini.</CardContent></Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {candidates.map((s) => {
              const assignment = ASSIGNMENTS.find((a) => a.id === s.assignmentId)!
              return (
                <Card key={s.id}>
                  <CardContent className="flex items-center justify-between gap-3 p-5">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-white">{s.studentName}</p>
                      <p className="truncate text-xs text-white/45">{assignment.title} · Skor {s.finalScore}</p>
                    </div>
                    <Button size="sm" onClick={() => handleFeature(s.id)}>
                      <Plus className="h-3.5 w-3.5" /> Fitur
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-4 flex items-center gap-1.5 font-display text-lg font-semibold text-white">
          <Crown className="h-4 w-4 text-accent" /> Sedang Difitur
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hallOfFame.map((h) => (
            <Card key={h.id} className="overflow-hidden">
              <img src={h.image} alt={h.assignmentTitle} className="h-32 w-full object-cover" />
              <CardContent className="flex items-center justify-between p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{h.studentName}</p>
                  <p className="truncate text-xs text-white/40">{h.assignmentTitle}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeFromHallOfFame(h.id)}>
                  <Trash2 className="h-3.5 w-3.5 text-red-400" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
