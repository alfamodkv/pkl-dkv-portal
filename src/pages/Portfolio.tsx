import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Download, ExternalLink, Images, Share2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TiltCard } from '@/components/shared/TiltCard'
import { useAuthStore } from '@/store/authStore'
import { useDataStore } from '@/store/dataStore'
import { ASSIGNMENTS } from '@/data/assignments'
import { getIcon } from '@/lib/icon-map'

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1626785774573-4b799315345d?q=80&w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?q=80&w=900&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1541961017774-22349e4a1262?q=80&w=900&auto=format&fit=crop',
]

export default function Portfolio() {
  const user = useAuthStore((s) => s.user)
  const submissions = useDataStore((s) => s.submissions)

  const approved = useMemo(
    () =>
      submissions
        .filter((s) => s.studentId === user?.studentId && s.status === 'approved')
        .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()),
    [submissions, user]
  )

  function handleShare(title: string) {
    toast.success('Link portofolio disalin', { description: `Siap dibagikan untuk karya "${title}".` })
  }

  return (
    <div className="space-y-10">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
          <Images className="h-3 w-3" /> Portofolio Saya
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold text-white">Karya yang Telah Disetujui</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-white/55">
          Setiap tugas yang disetujui otomatis menjadi bagian dari portofolio digitalmu.
        </p>
      </div>

      {approved.length === 0 ? (
        <Card className="mx-auto max-w-md text-center">
          <CardContent className="p-10 text-sm text-white/50">
            Belum ada karya yang disetujui. Kumpulkan tugas pertamamu untuk mulai membangun portofolio!
          </CardContent>
        </Card>
      ) : (
        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>div]:mb-5">
          {approved.map((s, i) => {
            const assignment = ASSIGNMENTS.find((a) => a.id === s.assignmentId)!
            const Icon = getIcon(assignment.icon)
            const image = FALLBACK_IMAGES[i % FALLBACK_IMAGES.length]
            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
                className="break-inside-avoid"
              >
                <TiltCard spotlight={false}>
                  <Card className="card-lift group overflow-hidden">
                    <div className="relative overflow-hidden">
                      <img src={image} alt={assignment.title} className="w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                      <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-black/40 backdrop-blur-md">
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                    </div>
                    <CardContent className="space-y-3 p-5">
                      <div className="flex items-center justify-between">
                        <p className="font-display font-semibold text-white">{assignment.title}</p>
                        <Badge variant="success">{s.finalScore}</Badge>
                      </div>
                      <p className="text-xs text-white/45">{new Date(s.submittedAt).toLocaleDateString('id-ID')}</p>
                      <div className="flex gap-2 pt-1">
                        <Button variant="outline" size="sm" asChild className="flex-1">
                          <a href={s.driveLink || s.fileUrl} target="_blank" rel="noreferrer">
                            <ExternalLink className="h-3.5 w-3.5" /> Lihat
                          </a>
                        </Button>
                        {s.fileUrl && (
                          <Button variant="ghost" size="icon" asChild>
                            <a href={s.fileUrl} download>
                              <Download className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => handleShare(assignment.title)}>
                          <Share2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </TiltCard>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
