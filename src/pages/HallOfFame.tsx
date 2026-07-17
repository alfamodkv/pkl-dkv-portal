import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Crown, X, Building2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { useDataStore } from '@/store/dataStore'
import type { HallOfFameEntry } from '@/types'

export default function HallOfFame() {
  const hallOfFame = useDataStore((s) => s.hallOfFame)
  const [selected, setSelected] = useState<HallOfFameEntry | null>(null)

  return (
    <div className="space-y-10">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs text-accent">
          <Crown className="h-3 w-3" /> Hall of Fame
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold text-white">Karya Terbaik Pilihan Pembimbing</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-white/55">
          Galeri karya-karya istimewa yang menunjukkan standar kualitas tertinggi dari siswa PKL DKV.
        </p>
      </div>

      {hallOfFame.length === 0 ? (
        <Card className="mx-auto max-w-md text-center">
          <p className="p-10 text-sm text-white/50">Belum ada karya yang difitur. Nantikan update selanjutnya!</p>
        </Card>
      ) : (
        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>div]:mb-5">
          {hallOfFame.map((h, i) => (
            <motion.div
              key={h.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              className="break-inside-avoid"
            >
              <button
                onClick={() => setSelected(h)}
                data-cursor-pointer
                className="group relative block w-full overflow-hidden rounded-3xl border border-white/10 text-left"
              >
                <img src={h.image} alt={h.assignmentTitle} className="w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <p className="font-display text-lg font-semibold text-white">{h.assignmentTitle}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-white/60">
                    <Building2 className="h-3 w-3" /> {h.studentName} · {h.company}
                  </p>
                </div>
              </button>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-6 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong relative max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10"
            >
              <button
                onClick={() => setSelected(null)}
                className="absolute right-4 top-4 z-10 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
              >
                <X className="h-4 w-4" />
              </button>
              <img src={selected.image} alt={selected.assignmentTitle} className="max-h-[55vh] w-full object-cover" />
              <div className="p-6">
                <p className="font-display text-xl font-semibold text-white">{selected.assignmentTitle}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-white/50">
                  <Building2 className="h-3.5 w-3.5" /> {selected.studentName} · {selected.company}
                </p>
                <p className="mt-4 text-sm italic leading-relaxed text-white/60">"{selected.caption}"</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
