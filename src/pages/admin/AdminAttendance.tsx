import { useEffect, useMemo, useState } from 'react'
import { Search, ExternalLink, Camera } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ExportButtons } from '@/components/shared/ExportButtons'
import { useAttendanceStore } from '@/store/attendanceStore'
import { getPublicUrl } from '@/lib/storage'
import { formatDate } from '@/lib/utils'
import type { AttendanceStatus } from '@/types'

const STATUS_META: Record<AttendanceStatus, { label: string; variant: 'success' | 'warning' | 'secondary' | 'outline' | 'destructive' }> = {
  H: { label: 'Hadir', variant: 'success' },
  S: { label: 'Sakit', variant: 'warning' },
  I: { label: 'Izin', variant: 'secondary' },
  L: { label: 'Libur', variant: 'outline' },
  A: { label: 'Alpa', variant: 'destructive' },
}

export default function AdminAttendance() {
  const records = useAttendanceStore((s) => s.records)
  const fetchAll = useAttendanceStore((s) => s.fetchAll)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const filtered = useMemo(() => {
    return records
      .filter((r) => (statusFilter === 'all' ? true : r.status === statusFilter))
      .filter((r) => {
        const q = search.trim().toLowerCase()
        if (!q) return true
        return r.studentName.toLowerCase().includes(q) || r.nis.includes(q) || r.tempatPkl.toLowerCase().includes(q)
      })
  }, [records, search, statusFilter])

  function rowsForExport() {
    return filtered.map((r) => ({
      Nama: r.studentName,
      NIS: r.nis,
      Tanggal: formatDate(r.tanggal),
      Hari: r.hari,
      'Guru Pengampu': r.guruPengampu,
      'Mata Pelajaran': r.mataPelajaran,
      'Tempat PKL': r.tempatPkl,
      Status: STATUS_META[r.status].label,
      Materi: r.materi,
      Pembelajaran: r.pembelajaran,
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold text-white">Presensi</h1>
          <p className="mt-1 text-sm text-white/50">{filtered.length} dari {records.length} total presensi</p>
        </div>
        <ExportButtons
          filenamePrefix="presensi"
          sheetName="Presensi"
          pdfTitle="Rekap Presensi PKL DKV"
          getRows={rowsForExport}
        />
      </div>

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <Input placeholder="Cari nama, NIS, atau tempat PKL..." className="pl-11" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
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
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-white/40">
                <th className="px-5 py-3.5 font-medium">Siswa</th>
                <th className="px-5 py-3.5 font-medium">Tanggal</th>
                <th className="px-5 py-3.5 font-medium">Guru Pengampu</th>
                <th className="px-5 py-3.5 font-medium">Tempat PKL</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium">Materi</th>
                <th className="px-5 py-3.5 font-medium text-right">Bukti</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-border/60 last:border-0 hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-white">{r.studentName}</p>
                    <p className="font-mono text-xs text-white/35">{r.nis}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-white/60">{formatDate(r.tanggal)}<br /><span className="text-white/35">{r.hari}</span></td>
                  <td className="px-5 py-3.5 text-xs text-white/60">{r.guruPengampu}</td>
                  <td className="px-5 py-3.5 text-xs text-white/60">{r.tempatPkl}</td>
                  <td className="px-5 py-3.5">
                    <Badge variant={STATUS_META[r.status].variant}>{STATUS_META[r.status].label}</Badge>
                  </td>
                  <td className="max-w-xs px-5 py-3.5 text-xs text-white/50">
                    <p className="line-clamp-2">{r.materi}</p>
                    {r.materiLink && (
                      <a href={r.materiLink} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-primary hover:underline">
                        Link materi <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {r.fotoPath ? (
                      <a href={getPublicUrl('attendance-photos', r.fotoPath)} target="_blank" rel="noreferrer">
                        <Button variant="ghost" size="icon" title="Lihat foto">
                          <Camera className="h-3.5 w-3.5 text-emerald-400" />
                        </Button>
                      </a>
                    ) : (
                      <span className="text-white/20">–</span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-white/40">
                    Belum ada data presensi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
