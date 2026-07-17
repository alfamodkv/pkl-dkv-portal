import { useEffect, useMemo, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import {
  CalendarCheck,
  Camera,
  CheckCircle2,
  FileUp,
  ImagePlus,
  Link2,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAuthStore } from '@/store/authStore'
import { useAttendanceStore } from '@/store/attendanceStore'
import { useStudentsStore } from '@/store/studentsStore'
import { GURU_PENGAMPU, MATA_PELAJARAN_OPTIONS } from '@/data/teachers'
import { PKL_PLACES } from '@/data/pkl-places'
import { uploadFile } from '@/lib/storage'
import { cn } from '@/lib/utils'
import type { AttendanceStatus } from '@/types'

const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

const STATUS_OPTIONS: { value: AttendanceStatus; label: string; requiresProof: boolean }[] = [
  { value: 'H', label: 'Hadir', requiresProof: true },
  { value: 'S', label: 'Sakit', requiresProof: false },
  { value: 'I', label: 'Izin', requiresProof: false },
  { value: 'L', label: 'Libur', requiresProof: false },
  { value: 'A', label: 'Alpa', requiresProof: false },
]

const schema = z
  .object({
    tanggal: z.string().min(1, 'Tanggal wajib diisi'),
    guruPengampu: z.string().min(1, 'Pilih guru pengampu'),
    mataPelajaran: z.string().min(1, 'Pilih mata pelajaran'),
    materi: z.string().min(1, 'Materi wajib diisi'),
    materiLink: z.string().url('Masukkan URL yang valid').optional().or(z.literal('')),
    tempatPkl: z.string().min(1, 'Pilih tempat PKL'),
    status: z.enum(['H', 'S', 'I', 'L', 'A']),
    pembelajaran: z.string().optional(),
    pernyataanJujur: z.boolean().refine((v) => v === true, 'Kamu harus menyetujui pernyataan kejujuran'),
  })
  .refine(
    (data) => {
      const meta = STATUS_OPTIONS.find((s) => s.value === data.status)
      if (meta?.requiresProof) return (data.pembelajaran ?? '').trim().length > 0
      return true
    },
    { message: 'Wajib diisi jika status Hadir', path: ['pembelajaran'] }
  )
type FormValues = z.infer<typeof schema>

export default function Attendance() {
  const user = useAuthStore((s) => s.user)
  const students = useStudentsStore((s) => s.students)
  const fetchStudents = useStudentsStore((s) => s.fetchStudents)
  const submitAttendance = useAttendanceStore((s) => s.submitAttendance)

  const [fotoFile, setFotoFile] = useState<File | null>(null)
  const [materiImages, setMateriImages] = useState<File[]>([])
  const [materiFiles, setMateriFiles] = useState<File[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [justSubmitted, setJustSubmitted] = useState(false)

  useEffect(() => {
    fetchStudents()
  }, [fetchStudents])

  const me = useMemo(() => students.find((s) => s.id === user?.studentId), [students, user])

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      tanggal: new Date().toISOString().slice(0, 10),
      guruPengampu: '',
      mataPelajaran: MATA_PELAJARAN_OPTIONS[0],
      materi: '',
      materiLink: '',
      tempatPkl: '',
      status: 'H',
      pembelajaran: '',
      pernyataanJujur: false,
    },
  })

  const tanggal = watch('tanggal')
  const status = watch('status')
  const hari = tanggal ? HARI_ID[new Date(`${tanggal}T00:00:00`).getDay()] : ''
  const requiresProof = STATUS_OPTIONS.find((s) => s.value === status)?.requiresProof ?? false

  useEffect(() => {
    if (me?.company) setValue('tempatPkl', me.company)
  }, [me, setValue])

  if (user?.role !== 'student') {
    return (
      <Card className="mx-auto max-w-md text-center">
        <CardContent className="p-10 text-sm text-white/60">
          Form presensi hanya tersedia untuk akun siswa. Lihat rekap presensi di Admin → Presensi.
        </CardContent>
      </Card>
    )
  }

  async function onSubmit(values: FormValues) {
    const studentId = user?.studentId
    if (!studentId) return
    if (requiresProof && !fotoFile) {
      toast.error('Foto di tempat PKL wajib diunggah untuk status Hadir.')
      return
    }

    setSubmitting(true)
    try {
      const [fotoUpload, materiImageUploads, materiFileUploads] = await Promise.all([
        fotoFile ? uploadFile('attendance-photos', studentId, fotoFile) : Promise.resolve(null),
        Promise.all(materiImages.map((f) => uploadFile('attendance-materials', studentId, f))),
        Promise.all(materiFiles.map((f) => uploadFile('attendance-materials', studentId, f))),
      ])

      const result = await submitAttendance({
        studentId,
        tanggal: values.tanggal,
        hari,
        guruPengampu: values.guruPengampu,
        mataPelajaran: values.mataPelajaran,
        materi: values.materi,
        materiImagePaths: materiImageUploads.map((u) => u.path),
        materiFilePaths: materiFileUploads.map((u) => u.path),
        materiLink: values.materiLink || undefined,
        tempatPkl: values.tempatPkl,
        status: values.status,
        fotoPath: fotoUpload?.path,
        pembelajaran: values.pembelajaran || '',
        pernyataanJujur: values.pernyataanJujur,
      })

      if (!result.ok) {
        toast.error('Gagal mengirim presensi', { description: result.error })
        return
      }

      toast.success('Presensi berhasil dikirim!', { description: `Status: ${STATUS_OPTIONS.find((s) => s.value === values.status)?.label}` })
      setJustSubmitted(true)
      setFotoFile(null)
      setMateriImages([])
      setMateriFiles([])
      reset({
        tanggal: new Date().toISOString().slice(0, 10),
        guruPengampu: '',
        mataPelajaran: MATA_PELAJARAN_OPTIONS[0],
        materi: '',
        materiLink: '',
        tempatPkl: me?.company ?? '',
        status: 'H',
        pembelajaran: '',
        pernyataanJujur: false,
      })
      setTimeout(() => setJustSubmitted(false), 3000)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
          <CalendarCheck className="h-3 w-3" /> Presensi Harian
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold text-white">Isi Presensi Hari Ini</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-white/55">
          Isi presensi setiap hari kerja sesuai jadwal PKL kamu. Wajib menggunakan foto dari aplikasi
          timestamp camera sebagai bukti kehadiran di tempat PKL.
        </p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card>
          <CardContent className="p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Nama & NIS (locked to logged-in student) */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Nama Lengkap</Label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                    <Input className="pl-11" value={me?.name ?? user?.name ?? ''} disabled />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>NIS</Label>
                  <Input value={me?.nis ?? ''} disabled className="font-mono" />
                </div>
              </div>

              {/* Tanggal & Hari */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Tanggal</Label>
                  <Input type="date" max={new Date().toISOString().slice(0, 10)} {...register('tanggal')} />
                  {errors.tanggal && <p className="text-xs text-red-400">{errors.tanggal.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Hari</Label>
                  <Input value={hari} disabled />
                </div>
              </div>

              {/* Guru pengampu */}
              <div className="space-y-1.5">
                <Label>Guru Pengampu</Label>
                <Controller
                  control={control}
                  name="guruPengampu"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger><SelectValue placeholder="Pilih guru pengampu" /></SelectTrigger>
                      <SelectContent>
                        {GURU_PENGAMPU.map((g) => (
                          <SelectItem key={g} value={g}>{g}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.guruPengampu && <p className="text-xs text-red-400">{errors.guruPengampu.message}</p>}
              </div>

              {/* Mata pelajaran */}
              <div className="space-y-1.5">
                <Label>Mata Pelajaran</Label>
                <Controller
                  control={control}
                  name="mataPelajaran"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {MATA_PELAJARAN_OPTIONS.map((m) => (
                          <SelectItem key={m} value={m}>{m}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* Tempat PKL */}
              <div className="space-y-1.5">
                <Label>Tempat PKL</Label>
                <Controller
                  control={control}
                  name="tempatPkl"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger><SelectValue placeholder="Pilih tempat PKL" /></SelectTrigger>
                      <SelectContent>
                        {PKL_PLACES.map((p) => (
                          <SelectItem key={p.name} value={p.name}>{p.name} — {p.city}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.tempatPkl && <p className="text-xs text-red-400">{errors.tempatPkl.message}</p>}
              </div>

              {/* Status kehadiran */}
              <div className="space-y-1.5">
                <Label>Status Kehadiran</Label>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <div className="grid grid-cols-5 gap-2">
                      {STATUS_OPTIONS.map((s) => (
                        <button
                          key={s.value}
                          type="button"
                          onClick={() => field.onChange(s.value)}
                          className={cn(
                            'rounded-xl border py-2.5 text-center text-xs font-medium transition-all',
                            field.value === s.value
                              ? 'border-primary/60 bg-primary/15 text-primary'
                              : 'border-border bg-white/[0.02] text-white/50 hover:text-white'
                          )}
                        >
                          <span className="block font-display text-base font-bold">{s.value}</span>
                          {s.label}
                        </button>
                      ))}
                    </div>
                  )}
                />
              </div>

              {/* Materi */}
              <div className="space-y-1.5">
                <Label>Materi Singkat</Label>
                <textarea
                  rows={4}
                  placeholder="Ceritakan materi/aktivitas kerja hari ini secara singkat..."
                  className="focus-ring w-full rounded-xl border border-border bg-white/[0.03] p-4 text-sm text-white placeholder:text-white/35 hover:border-white/20 focus-visible:border-primary/60"
                  {...register('materi')}
                />
                {errors.materi && <p className="text-xs text-red-400">{errors.materi.message}</p>}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Foto Materi (opsional)</Label>
                  <label className="focus-ring flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-4 text-xs text-white/50 transition-colors hover:border-primary/40 hover:text-white">
                    <ImagePlus className="h-4 w-4" />
                    {materiImages.length > 0 ? `${materiImages.length} foto dipilih` : 'Pilih foto'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => setMateriImages(Array.from(e.target.files ?? []))}
                    />
                  </label>
                </div>
                <div className="space-y-1.5">
                  <Label>File Materi (opsional)</Label>
                  <label className="focus-ring flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-4 text-xs text-white/50 transition-colors hover:border-primary/40 hover:text-white">
                    <FileUp className="h-4 w-4" />
                    {materiFiles.length > 0 ? `${materiFiles.length} file dipilih` : 'Pilih file'}
                    <input
                      type="file"
                      multiple
                      className="hidden"
                      onChange={(e) => setMateriFiles(Array.from(e.target.files ?? []))}
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Link Materi/Artikel (opsional)</Label>
                <div className="relative">
                  <Link2 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                  <Input className="pl-11" placeholder="https://..." {...register('materiLink')} />
                </div>
                {errors.materiLink && <p className="text-xs text-red-400">{errors.materiLink.message}</p>}
              </div>

              {/* Foto bukti */}
              <div className="space-y-1.5">
                <Label>Foto di Tempat PKL {requiresProof && <span className="text-red-400">*</span>}</Label>
                <label className="focus-ring flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-6 text-sm text-white/50 transition-colors hover:border-primary/40 hover:text-white">
                  <Camera className="h-4 w-4" />
                  {fotoFile ? fotoFile.name : 'Ambil/unggah foto (aplikasi timestamp camera)'}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => setFotoFile(e.target.files?.[0] ?? null)}
                  />
                </label>
                <p className="text-[11px] text-white/30">
                  Gunakan aplikasi kamera timestamp (misalnya "Timestamp Camera") agar tanggal & lokasi
                  terlihat jelas di foto.
                </p>
              </div>

              {/* Pembelajaran */}
              <div className="space-y-1.5">
                <Label>
                  Apa yang Sudah Dipelajari Hari Ini {requiresProof && <span className="text-red-400">*</span>}
                </Label>
                <textarea
                  rows={3}
                  placeholder="Jelaskan apa yang kamu pelajari/kerjakan di tempat PKL hari ini..."
                  className="focus-ring w-full rounded-xl border border-border bg-white/[0.03] p-4 text-sm text-white placeholder:text-white/35 hover:border-white/20 focus-visible:border-primary/60"
                  {...register('pembelajaran')}
                />
                {errors.pembelajaran && <p className="text-xs text-red-400">{errors.pembelajaran.message}</p>}
              </div>

              {/* Pernyataan kejujuran */}
              <Controller
                control={control}
                name="pernyataanJujur"
                render={({ field }) => (
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-white/[0.02] p-4">
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                    />
                    <span className="flex items-start gap-2 text-xs text-white/60">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      Saya menyatakan bahwa jawaban yang saya berikan pada form ini asli hasil pemikiran
                      saya sendiri, bukan hasil menyalin (copy-paste) atau dibuat oleh AI.
                    </span>
                  </label>
                )}
              />
              {errors.pernyataanJujur && <p className="text-xs text-red-400">{errors.pernyataanJujur.message}</p>}

              <Button type="submit" disabled={submitting} className="w-full" size="lg">
                {justSubmitted ? (
                  <><CheckCircle2 className="h-4 w-4" /> Terkirim!</>
                ) : submitting ? (
                  'Mengirim...'
                ) : (
                  <><CalendarCheck className="h-4 w-4" /> Kirim Presensi</>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
