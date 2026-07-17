import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Clock, Video, ArrowRight, CheckSquare, Package, Star, X } from 'lucide-react'
import { TiltCard } from '@/components/shared/TiltCard'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { ASSIGNMENTS } from '@/data/assignments'
import { getIcon } from '@/lib/icon-map'
import type { AssignmentSpec } from '@/types'

const DIFFICULTY_COLOR: Record<string, string> = {
  Easy: 'success',
  Medium: 'secondary',
  'Medium+': 'default',
  Hard: 'warning',
  Expert: 'accent',
  Master: 'destructive',
}

export default function Assignments() {
  const [selected, setSelected] = useState<AssignmentSpec | null>(null)

  return (
    <div className="space-y-12">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
          9 Jenis Tugas Kreatif
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold text-white sm:text-5xl">Pilih Jalur Kreatifmu</h1>
        <p className="mx-auto mt-4 max-w-2xl text-white/55">
          Kombinasikan bebas, atau kuasai satu bidang. Setiap tugas <span className="text-white">wajib</span> disertai
          video Behind The Scenes sebagai bukti pengerjaan mandiri.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {ASSIGNMENTS.map((a, i) => {
          const Icon = getIcon(a.icon)
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
            >
              <TiltCard spotlight={false}>
                <Card
                  className="card-lift group flex h-full cursor-pointer flex-col overflow-hidden"
                  onClick={() => setSelected(a)}
                  data-cursor-pointer
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={a.image}
                      alt={a.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
                    <div className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-black/40 backdrop-blur-md">
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <span className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-black/40 font-mono text-xs text-white/80 backdrop-blur-md">
                      {a.index}
                    </span>
                    <div className="absolute bottom-4 left-4 right-4">
                      <p className="font-display text-lg font-semibold text-white">{a.title}</p>
                      <p className="text-xs text-white/60">{a.category}</p>
                    </div>
                  </div>
                  <CardContent className="flex flex-1 flex-col p-6">
                    <p className="line-clamp-2 flex-1 text-sm text-white/50">{a.summary}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Badge variant={(DIFFICULTY_COLOR[a.difficulty] ?? 'outline') as 'default'}>
                        {a.difficulty}
                      </Badge>
                      <Badge variant="outline">
                        <Star className="h-3 w-3" /> Bobot {a.weight}
                      </Badge>
                      <Badge variant="outline">
                        <Clock className="h-3 w-3" /> {a.estimatedHours}
                      </Badge>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm font-medium text-primary">
                      Lihat detail brief
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </CardContent>
                </Card>
              </TiltCard>
            </motion.div>
          )
        })}
      </div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          {selected && (
            <>
              <div className="relative -mx-6 -mt-6 mb-2 aspect-[21/9] overflow-hidden rounded-t-3xl">
                <img src={selected.image} alt={selected.title} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                <button
                  onClick={() => setSelected(null)}
                  className="absolute right-4 top-4 rounded-full bg-black/40 p-2 text-white backdrop-blur-md hover:bg-black/60"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-white/60">{selected.category} · Tugas #{selected.index}</p>
                    <p className="font-display text-2xl font-semibold text-white">{selected.title}</p>
                  </div>
                  <Badge variant={(DIFFICULTY_COLOR[selected.difficulty] ?? 'outline') as 'default'}>
                    {selected.difficulty}
                  </Badge>
                </div>
              </div>

              <DialogHeader>
                <DialogTitle className="sr-only">{selected.title}</DialogTitle>
                <DialogDescription>{selected.summary}</DialogDescription>
              </DialogHeader>

              <div className="grid gap-2 sm:grid-cols-3">
                <div className="glass rounded-xl border border-border p-3 text-center">
                  <Star className="mx-auto h-4 w-4 text-primary" />
                  <p className="mt-1 text-xs text-white/40">Bobot</p>
                  <p className="font-display font-semibold text-white">{selected.weight}</p>
                </div>
                <div className="glass rounded-xl border border-border p-3 text-center">
                  <Clock className="mx-auto h-4 w-4 text-secondary" />
                  <p className="mt-1 text-xs text-white/40">Estimasi</p>
                  <p className="font-display font-semibold text-white">{selected.estimatedHours}</p>
                </div>
                <div className="glass rounded-xl border border-border p-3 text-center">
                  <Video className="mx-auto h-4 w-4 text-accent" />
                  <p className="mt-1 text-xs text-white/40">BTS</p>
                  <p className="font-display font-semibold text-white">Wajib</p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-white/40">
                    <CheckSquare className="h-3.5 w-3.5" /> Requirements
                  </h4>
                  <ul className="space-y-1.5 text-sm text-white/65">
                    {selected.requirements.map((r) => (
                      <li key={r} className="flex gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-white/40">
                    <Package className="h-3.5 w-3.5" /> Deliverables
                  </h4>
                  <ul className="space-y-1.5 text-sm text-white/65">
                    {selected.deliverables.map((d) => (
                      <li key={d} className="flex gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-secondary" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-white/40">Kriteria Evaluasi</h4>
                <div className="flex flex-wrap gap-2">
                  {selected.evaluation.map((e) => (
                    <Badge key={e} variant="outline">{e}</Badge>
                  ))}
                </div>
              </div>

              <Button asChild className="mt-2 w-full">
                <Link to="/upload">
                  Kumpulkan Tugas Ini <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
