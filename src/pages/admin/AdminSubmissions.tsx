import { useMemo, useState } from 'react'
import {
  Search,
  Download,
  ExternalLink,
  CheckCircle2,
  RotateCcw,
  XCircle,
  Star,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ExportButtons } from '@/components/shared/ExportButtons'
import { useDataStore } from '@/store/dataStore'
import { ASSIGNMENTS } from '@/data/assignments'
import { getIcon } from '@/lib/icon-map'
import { formatDateTime } from '@/lib/utils'
import { ScoreDialog } from '@/pages/admin/ScoreDialog'
import type { SubmissionStatus } from '@/types'

const STATUS_META: Record<SubmissionStatus, { label: string; variant: 'default' | 'secondary' | 'accent' | 'outline' | 'success' | 'warning' | 'destructive' }> = {
  submitted: { label: 'Menunggu', variant: 'outline' },
  in_review: { label: 'Direview', variant: 'secondary' },
  revision: { label: 'Revisi', variant: 'warning' },
  approved: { label: 'Disetujui', variant: 'success' },
  rejected: { label: 'Ditolak', variant: 'destructive' },
}

export default function AdminSubmissions() {
  const submissions = useDataStore((s) => s.submissions)
  const setStatus = useDataStore((s) => s.setStatus)
  const [search, setSearch] = useState('')
  const [assignmentFilter, setAssignmentFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [scoringId, setScoringId] = useState<string | null>(null)
  // Derived (not a snapshot) so the dialog always reflects live store updates —
  // e.g. right after "Generate Rekomendasi" writes ai_recommendation back to the store.
  const scoring = scoringId ? (submissions.find((s) => s.id === scoringId) ?? null) : null

  const filtered = useMemo(() => {
    return submissions
      .filter((s) => (assignmentFilter === 'all' ? true : s.assignmentId === assignmentFilter))
      .filter((s) => (statusFilter === 'all' ? true : s.status === statusFilter))
      .filter((s) => {
        const q = search.trim().toLowerCase()
        if (!q) return true
        return s.studentName.toLowerCase().includes(q) || s.nis.includes(q)
      })
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
  }, [submissions, search, assignmentFilter, statusFilter])

  function rowsForExport() {
    return filtered.map((s) => ({
      Nama: s.studentName,
      NIS: s.nis,
      Tugas: ASSIGNMENTS.find((a) => a.id === s.assignmentId)?.title ?? '',
      Status: STATUS_META[s.status].label,
      Skor: s.finalScore ?? '',
      DikumpulkanPada: formatDateTime(s.submittedAt),
      LinkDrive: s.driveLink,
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold text-white">Submissions</h1>
          <p className="mt-1 text-sm text-white/50">{filtered.length} dari {submissions.length} total submission</p>
        </div>
        <ExportButtons
          filenamePrefix="submissions"
          sheetName="Submissions"
          pdfTitle="Rekap Submission PKL DKV"
          getRows={rowsForExport}
        />
      </div>

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <Input placeholder="Cari nama atau NIS..." className="pl-11" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={assignmentFilter} onValueChange={setAssignmentFilter}>
            <SelectTrigger className="sm:w-56"><SelectValue placeholder="Semua Tugas" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Tugas</SelectItem>
              {ASSIGNMENTS.map((a) => (
                <SelectItem key={a.id} value={a.id}>{a.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="sm:w-44"><SelectValue placeholder="Semua Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              {Object.entries(STATUS_META).map(([key, meta]) => (
                <SelectItem key={key} value={key}>{meta.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-white/40">
                <th className="px-5 py-3.5 font-medium">Siswa</th>
                <th className="px-5 py-3.5 font-medium">Tugas</th>
                <th className="px-5 py-3.5 font-medium">Dikumpulkan</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium">Skor</th>
                <th className="px-5 py-3.5 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const assignment = ASSIGNMENTS.find((a) => a.id === s.assignmentId)!
                const Icon = getIcon(assignment.icon)
                const meta = STATUS_META[s.status]
                return (
                  <tr key={s.id} className="border-b border-border/60 last:border-0 hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-white">{s.studentName}</p>
                      <p className="font-mono text-xs text-white/35">{s.nis}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="flex items-center gap-1.5 text-white/70">
                        <Icon className="h-3.5 w-3.5 text-white/40" /> {assignment.title}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-white/45">{formatDateTime(s.submittedAt)}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={meta.variant}>{meta.label}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      {s.finalScore != null ? (
                        <span className="flex items-center gap-1 font-display font-semibold text-white">
                          <Star className="h-3 w-3 text-amber-400" /> {s.finalScore}
                        </span>
                      ) : (
                        <span className="text-white/25">–</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {s.driveLink && (
                          <Button variant="ghost" size="icon" asChild title="Buka Drive">
                            <a href={s.driveLink} target="_blank" rel="noreferrer">
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                        )}
                        {s.fileUrl && (
                          <Button variant="ghost" size="icon" asChild title="Unduh file">
                            <a href={s.fileUrl} download>
                              <Download className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" title="Minta Revisi" onClick={() => setStatus(s.id, 'revision')}>
                          <RotateCcw className="h-3.5 w-3.5 text-amber-400" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Tolak" onClick={() => setStatus(s.id, 'rejected')}>
                          <XCircle className="h-3.5 w-3.5 text-red-400" />
                        </Button>
                        <Button size="sm" onClick={() => setScoringId(s.id)}>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Nilai
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-white/40">
                    Tidak ada submission yang cocok dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <ScoreDialog submission={scoring} onClose={() => setScoringId(null)} />
    </div>
  )
}
