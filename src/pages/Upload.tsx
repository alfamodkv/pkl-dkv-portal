import { useEffect, useMemo, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { CheckCircle2, FileUp, Link2, LinkIcon, NotebookPen, ShieldAlert, UploadCloud, UserRound } from 'lucide-react'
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
import { ASSIGNMENTS } from '@/data/assignments'
import { useAuthStore } from '@/store/authStore'
import { useDataStore } from '@/store/dataStore'
import { useStudentsStore } from '@/store/studentsStore'
import { fireSuccessConfetti } from '@/lib/confetti'
import { getIcon } from '@/lib/icon-map'
import { uploadFile } from '@/lib/storage'

const schema = z
  .object({
    studentId: z.string().min(1, 'Pilih nama kamu'),
    assignmentId: z.string().min(1, 'Pilih jenis tugas'),
    driveLink: z.string().url('Masukkan URL yang valid').optional().or(z.literal('')),
    editableLink: z.string().url('Masukkan URL yang valid').optional().or(z.literal('')),
    notes: z.string().optional(),
  })
type FormValues = z.infer<typeof schema>

export default function Upload() {
  const user = useAuthStore((s) => s.user)
  const addSubmission = useDataStore((s) => s.addSubmission)
  const students = useStudentsStore((s) => s.students)
  const fetchStudents = useStudentsStore((s) => s.fetchStudents)
  const [file, setFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [justSubmitted, setJustSubmitted] = useState(false)

  useEffect(() => {
    fetchStudents()
  }, [fetchStudents])

  const {
    control,
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      studentId: user?.studentId ?? '',
      assignmentId: '',
      driveLink: '',
      editableLink: '',
      notes: '',
    },
  })

  const studentId = watch('studentId')
  const driveLink = watch('driveLink')
  const nis = useMemo(() => students.find((s) => s.id === studentId)?.nis ?? '', [studentId, students])
  const hasNoDeliverable = !driveLink && !file

  async function onSubmit(values: FormValues) {
    const student = students.find((s) => s.id === values.studentId)
    if (!student) return

    if (hasNoDeliverable) {
      toast.error('Sertakan minimal satu link Google Drive atau file yang diunggah langsung.')
      return
    }

    setSubmitting(true)
    try {
      let filePath: string | undefined
      if (file) {
        const uploaded = await uploadFile('submissions', student.id, file)
        filePath = uploaded.path
      }

      const result = await addSubmission({
        studentId: student.id,
        studentName: student.name,
        nis: student.nis,
        assignmentId: values.assignmentId,
        driveLink: values.driveLink || '',
        editableLink: values.editableLink || undefined,
        notes: values.notes || undefined,
        filePath,
      })

      if (!result) {
        toast.error('Gagal mengumpulkan tugas', { description: 'Silakan coba lagi.' })
        return
      }

      fireSuccessConfetti()
      toast.success('Tugas berhasil dikumpulkan!', {
        description: 'Guru pembimbing akan mereview submission kamu segera.',
      })
      setJustSubmitted(true)
      reset({ studentId: user?.studentId ?? '', assignmentId: '', driveLink: '', editableLink: '', notes: '' })
      setFile(null)
      setTimeout(() => setJustSubmitted(false), 3500)
    } finally {
      setSubmitting(false)
    }
  }

  if (user?.role !== 'student') {
    return (
      <Card className="mx-auto max-w-md text-center">
        <CardContent className="flex flex-col items-center gap-3 p-10">
          <ShieldAlert className="h-8 w-8 text-amber-400" />
          <p className="text-white/70">Fitur upload tugas hanya tersedia untuk akun siswa.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
          <UploadCloud className="h-3 w-3" /> Upload Tugas
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold text-white">Kumpulkan Karyamu</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-white/55">
          Sertakan link Google Drive, atau unggah file langsung — pilih salah satu atau keduanya.
        </p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card>
          <CardContent className="p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Nama Lengkap</Label>
                  <Controller
                    control={control}
                    name="studentId"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                          <UserRound className="h-4 w-4 text-white/40" />
                          <SelectValue placeholder="Pilih nama kamu" />
                        </SelectTrigger>
                        <SelectContent>
                          {students.map((s) => (
                            <SelectItem key={s.id} value={s.id}>
                              {s.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.studentId && <p className="text-xs text-red-400">{errors.studentId.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label>NIS</Label>
                  <Input value={nis} disabled placeholder="Terisi otomatis" className="font-mono" />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Jenis Tugas</Label>
                <Controller
                  control={control}
                  name="assignmentId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih jenis tugas" />
                      </SelectTrigger>
                      <SelectContent>
                        {ASSIGNMENTS.map((a) => {
                          const Icon = getIcon(a.icon)
                          return (
                            <SelectItem key={a.id} value={a.id}>
                              <span className="flex items-center gap-2">
                                <Icon className="h-3.5 w-3.5 text-white/50" /> {a.index}. {a.title}
                              </span>
                            </SelectItem>
                          )
                        })}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.assignmentId && <p className="text-xs text-red-400">{errors.assignmentId.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label>Link Google Drive (opsional jika unggah file langsung)</Label>
                <div className="relative">
                  <Link2 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                  <Input className="pl-11" placeholder="https://drive.google.com/..." {...register('driveLink')} />
                </div>
                {errors.driveLink && <p className="text-xs text-red-400">{errors.driveLink.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label>Link Editable Project (opsional)</Label>
                <div className="relative">
                  <LinkIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                  <Input className="pl-11" placeholder="Canva, Figma, atau Adobe Cloud" {...register('editableLink')} />
                </div>
                {errors.editableLink && <p className="text-xs text-red-400">{errors.editableLink.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label>Catatan (opsional)</Label>
                <div className="relative">
                  <NotebookPen className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-white/40" />
                  <textarea
                    rows={3}
                    placeholder="Ceritakan konsep singkat atau catatan tambahan untuk guru pembimbing..."
                    className="focus-ring w-full rounded-xl border border-border bg-white/[0.03] py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/35 hover:border-white/20 focus-visible:border-primary/60"
                    {...register('notes')}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Upload Langsung (opsional jika sudah isi link Drive)</Label>
                <label className="focus-ring flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-6 text-sm text-white/50 transition-colors hover:border-primary/40 hover:text-white">
                  <FileUp className="h-4 w-4" />
                  {file ? file.name : 'Klik untuk pilih file (tersimpan ke Supabase Storage)'}
                  <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                </label>
              </div>

              <Button type="submit" disabled={submitting} className="w-full" size="lg">
                {justSubmitted ? (
                  <><CheckCircle2 className="h-4 w-4" /> Terkirim!</>
                ) : submitting ? (
                  'Mengunggah...'
                ) : (
                  <><UploadCloud className="h-4 w-4" /> Kumpulkan Tugas</>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
