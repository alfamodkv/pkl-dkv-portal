import { useEffect, useMemo, useState } from 'react'
import { Search, Building2, MapPin, AlertTriangle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { ExportButtons } from '@/components/shared/ExportButtons'
import { useDataStore } from '@/store/dataStore'
import { useStudentsStore } from '@/store/studentsStore'
import { MIN_ASSIGNMENTS_REQUIRED } from '@/data/assignments'
import { initials } from '@/lib/utils'

export default function AdminStudents() {
  const submissions = useDataStore((s) => s.submissions)
  const students = useStudentsStore((s) => s.students)
  const fetchStudents = useStudentsStore((s) => s.fetchStudents)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchStudents()
  }, [fetchStudents])

  const rows = useMemo(() => {
    return students
      .map((student) => {
        const mine = submissions.filter((s) => s.studentId === student.id)
        const approved = mine.filter((s) => s.status === 'approved')
        const avgScore = approved.length
          ? Math.round(approved.reduce((sum, s) => sum + (s.finalScore ?? 0), 0) / approved.length)
          : 0
        return {
          student,
          submitted: mine.length,
          approved: approved.length,
          avgScore,
          progress: Math.min(100, Math.round((approved.length / MIN_ASSIGNMENTS_REQUIRED) * 100)),
        }
      })
      .filter((r) => r.student.name.toLowerCase().includes(search.toLowerCase()) || r.student.nis.includes(search))
      .sort((a, b) => b.progress - a.progress)
  }, [students, submissions, search])

  const notStarted = rows.filter((r) => r.submitted === 0)

  function rowsForExport() {
    return rows.map((r) => ({
      Nama: r.student.name,
      NIS: r.student.nis,
      Kelas: r.student.className,
      Perusahaan: r.student.company,
      Kota: r.student.companyCity,
      TugasDikumpulkan: r.submitted,
      TugasDisetujui: r.approved,
      RataRataSkor: r.avgScore,
      Progress: `${r.progress}%`,
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold text-white">Siswa</h1>
          <p className="mt-1 text-sm text-white/50">{students.length} siswa PKL · {notStarted.length} belum mengumpulkan tugas</p>
        </div>
        <ExportButtons
          filenamePrefix="students-progress"
          sheetName="Siswa"
          pdfTitle="Progres Siswa PKL DKV"
          getRows={rowsForExport}
        />
      </div>

      {notStarted.length > 0 && (
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardContent className="flex items-center gap-3 p-4">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
            <p className="text-sm text-amber-200/80">
              {notStarted.map((r) => r.student.name.split(' ')[0]).join(', ')} belum mengumpulkan tugas sama sekali.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <Input placeholder="Cari nama atau NIS..." className="pl-11" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {rows.map((r) => (
          <Card key={r.student.id}>
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <Avatar className="h-11 w-11 shrink-0">
                <AvatarFallback>{initials(r.student.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-white">{r.student.name}</p>
                <p className="font-mono text-xs text-white/35">{r.student.nis} · {r.student.className}</p>
                <div className="mt-1 flex flex-wrap gap-3 text-xs text-white/45">
                  <span className="flex items-center gap-1"><Building2 className="h-3 w-3" /> {r.student.company}</span>
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {r.student.companyCity}</span>
                </div>
              </div>
              <div className="flex items-center gap-4 sm:w-64">
                <div className="flex-1">
                  <div className="mb-1 flex justify-between text-xs text-white/45">
                    <span>{r.approved}/{MIN_ASSIGNMENTS_REQUIRED} tugas</span>
                    <span>{r.progress}%</span>
                  </div>
                  <Progress value={r.progress} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={r.submitted === 0 ? 'destructive' : r.progress >= 100 ? 'success' : 'warning'}>
                  {r.submitted === 0 ? 'Belum mulai' : r.progress >= 100 ? 'Selesai' : 'Berjalan'}
                </Badge>
                {r.avgScore > 0 && <Badge variant="outline">Avg {r.avgScore}</Badge>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
