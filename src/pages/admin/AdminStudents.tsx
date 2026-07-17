import { useEffect, useMemo, useState } from 'react'
import { Search, Building2, MapPin, AlertTriangle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ExportButtons } from '@/components/shared/ExportButtons'
import { useDataStore } from '@/store/dataStore'
import { useStudentsStore } from '@/store/studentsStore'
import { MIN_ASSIGNMENTS_REQUIRED } from '@/data/assignments'
import { initials } from '@/lib/utils'

const ALL = '__all__'

export default function AdminStudents() {
  const submissions = useDataStore((s) => s.submissions)
  const students = useStudentsStore((s) => s.students)
  const fetchStudents = useStudentsStore((s) => s.fetchStudents)
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState(ALL)
  const [companyFilter, setCompanyFilter] = useState(ALL)
  const [cityFilter, setCityFilter] = useState(ALL)

  useEffect(() => {
    fetchStudents()
  }, [fetchStudents])

  const classOptions = useMemo(
    () => Array.from(new Set(students.map((s) => s.className).filter(Boolean))).sort(),
    [students]
  )
  const companyOptions = useMemo(
    () => Array.from(new Set(students.map((s) => s.company).filter(Boolean))).sort(),
    [students]
  )
  const cityOptions = useMemo(
    () => Array.from(new Set(students.map((s) => s.companyCity).filter(Boolean))).sort(),
    [students]
  )

  const rows = useMemo(() => {
    const q = search.toLowerCase()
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
      .filter((r) => classFilter === ALL || r.student.className === classFilter)
      .filter((r) => companyFilter === ALL || r.student.company === companyFilter)
      .filter((r) => cityFilter === ALL || r.student.companyCity === cityFilter)
      .filter((r) => {
        if (!q) return true
        return (
          r.student.name.toLowerCase().includes(q) ||
          r.student.nis.includes(search) ||
          r.student.className.toLowerCase().includes(q) ||
          r.student.company.toLowerCase().includes(q) ||
          r.student.companyCity.toLowerCase().includes(q) ||
          (r.student.companyAddress ?? '').toLowerCase().includes(q)
        )
      })
      .sort((a, b) => b.progress - a.progress)
  }, [students, submissions, search, classFilter, companyFilter, cityFilter])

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
          <p className="mt-1 text-sm text-white/50">
            {rows.length === students.length ? `${students.length} siswa PKL` : `${rows.length} dari ${students.length} siswa`} · {notStarted.length} belum mengumpulkan tugas
          </p>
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
        <CardContent className="space-y-3 p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <Input
              placeholder="Cari nama, NIS, kelas, tempat PKL, atau alamat..."
              className="pl-11"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Select value={classFilter} onValueChange={setClassFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Semua kelas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Semua kelas</SelectItem>
                {classOptions.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={companyFilter} onValueChange={setCompanyFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Semua tempat PKL" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Semua tempat PKL</SelectItem>
                {companyOptions.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={cityFilter} onValueChange={setCityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Semua kota/kecamatan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Semua kota/kecamatan</SelectItem>
                {cityOptions.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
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
