import { motion } from 'framer-motion'
import { CheckCircle2, Info, Layers, Percent, ShieldQuestion, Sparkles, Target, TrendingUp } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RUBRIC_LABELS } from '@/lib/scoring'
import {
  ASSIGNMENTS,
  MAX_BONUS,
  MIN_ASSIGNMENTS_REQUIRED,
  PASSING_SCORE,
} from '@/data/assignments'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const },
}

const DIFFICULTY_BONUS_TABLE = [
  { weight: 85, bonus: -3, difficulty: 'Easy' },
  { weight: 90, bonus: -2, difficulty: 'Medium' },
  { weight: 100, bonus: 0, difficulty: 'Medium+' },
  { weight: 110, bonus: 2, difficulty: 'Hard' },
  { weight: 120, bonus: 4, difficulty: 'Expert' },
  { weight: 130, bonus: 6, difficulty: 'Expert' },
  { weight: 140, bonus: 8, difficulty: 'Master' },
]

export default function About() {
  return (
    <div className="space-y-20">
      <motion.div {...fadeUp} className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
          <Info className="h-3 w-3" /> Tentang PKL
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold text-white sm:text-5xl">
          Filosofi & Sistem Penilaian
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-white/55">
          Sistem ini menghargai kedalaman, spesialisasi, konsistensi, dan orisinalitas —
          bukan sekadar jumlah tugas yang dikumpulkan.
        </p>
      </motion.div>

      {/* Minimum requirement */}
      <motion.section {...fadeUp}>
        <Card className="overflow-hidden">
          <CardContent className="grid gap-8 p-8 sm:grid-cols-2 sm:p-10">
            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-white">
                Minimum {MIN_ASSIGNMENTS_REQUIRED} submission, kombinasi bebas
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/55">
                Siswa bebas memilih tugas apa saja untuk memenuhi minimum {MIN_ASSIGNMENTS_REQUIRED} submission.
                Boleh fokus pada satu kategori (mis. Logo + Logo + Logo) atau kombinasi lintas kategori
                (mis. Poster + Logo + Carousel). Tidak ada batas maksimum jumlah tugas.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {['Logo × 3', 'Poster × 3', 'Motion × 3', 'Poster + Logo + Carousel'].map((c) => (
                  <Badge key={c} variant="outline">
                    <CheckCircle2 className="h-3 w-3 text-emerald-400" /> {c}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="flex flex-col justify-center gap-4">
              <div className="glass rounded-2xl border border-border p-5">
                <p className="text-xs uppercase tracking-wide text-white/40">Skor kelulusan minimum</p>
                <p className="mt-1 font-display text-4xl font-bold text-white">{PASSING_SCORE}</p>
                <p className="mt-2 text-xs text-white/45">
                  Dicapai dengan memenuhi minimum tugas & kualitas standar, dikumpulkan sebelum deadline.
                </p>
              </div>
              <div className="glass rounded-2xl border border-border p-5">
                <p className="text-xs uppercase tracking-wide text-white/40">Bonus manual maksimum</p>
                <p className="mt-1 font-display text-4xl font-bold text-white">+{MAX_BONUS}</p>
                <p className="mt-2 text-xs text-white/45">
                  Untuk kreativitas luar biasa, storytelling kuat, dan presentasi profesional.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.section>

      {/* Philosophy */}
      <motion.section {...fadeUp} className="grid gap-5 sm:grid-cols-3">
        {[
          { icon: Layers, title: 'Kedalaman & Spesialisasi', body: 'Fokus mengasah satu keahlian dihargai setara dengan eksplorasi lintas kategori.' },
          { icon: Sparkles, title: 'Kreativitas & Orisinalitas', body: 'Ide segar dan eksekusi personal jadi pembeda utama antara karya baik dan luar biasa.' },
          { icon: TrendingUp, title: 'Kualitas di Atas Kuantitas', body: 'Mengumpulkan banyak tugas berkualitas rendah tidak otomatis menaikkan nilai.' },
        ].map((item) => (
          <Card key={item.title} className="card-lift">
            <CardContent className="p-7">
              <item.icon className="h-5 w-5 text-secondary" />
              <h3 className="mt-4 font-display text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/50">{item.body}</p>
            </CardContent>
          </Card>
        ))}
      </motion.section>

      {/* Assignment weight table */}
      <motion.section {...fadeUp}>
        <div className="mb-6 text-center">
          <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">Bobot &amp; Tingkat Kesulitan Tugas</h2>
          <p className="mt-2 text-sm text-white/50">
            Setiap kategori tugas memiliki bobot berbeda untuk memastikan penilaian yang adil.
          </p>
        </div>
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase tracking-wide text-white/40">
                  <th className="px-6 py-4 font-medium">Tugas</th>
                  <th className="px-6 py-4 font-medium">Tingkat Kesulitan</th>
                  <th className="px-6 py-4 font-medium">Bobot</th>
                  <th className="px-6 py-4 font-medium">Bonus Kesulitan</th>
                </tr>
              </thead>
              <tbody>
                {ASSIGNMENTS.map((a) => {
                  const bonus = DIFFICULTY_BONUS_TABLE.find((d) => d.weight === a.weight)?.bonus ?? 0
                  return (
                    <tr key={a.id} className="border-b border-border/60 last:border-0">
                      <td className="px-6 py-4 font-medium text-white">{a.title}</td>
                      <td className="px-6 py-4 text-white/60">{a.difficulty}</td>
                      <td className="px-6 py-4 text-white/60">{a.weight}</td>
                      <td className={`px-6 py-4 font-medium ${bonus > 0 ? 'text-emerald-400' : bonus < 0 ? 'text-red-400' : 'text-white/40'}`}>
                        {bonus > 0 ? `+${bonus}` : bonus}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </motion.section>

      {/* Rubric */}
      <motion.section {...fadeUp}>
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs text-secondary">
            <Percent className="h-3 w-3" /> Rubrik Penilaian
          </span>
          <h2 className="mt-3 font-display text-2xl font-semibold text-white sm:text-3xl">8 Kriteria Evaluasi</h2>
          <p className="mt-2 text-sm text-white/50">Setiap submission dinilai guru pembimbing menggunakan skala 1–5 per kriteria.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {RUBRIC_LABELS.map((r) => (
            <Card key={r.key}>
              <CardContent className="flex items-center justify-between p-5">
                <span className="text-sm font-medium text-white">{r.label}</span>
                <span className="font-display text-lg font-bold text-gradient">{r.weight}%</span>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.section>

      {/* Final score formula */}
      <motion.section {...fadeUp}>
        <Card>
          <CardContent className="p-8 text-center sm:p-10">
            <ShieldQuestion className="mx-auto h-6 w-6 text-primary" />
            <h2 className="mt-4 font-display text-2xl font-semibold text-white">Formula Skor Akhir</h2>
            <p className="mx-auto mt-4 max-w-2xl font-mono text-sm text-white/60 sm:text-base">
              Skor Akhir = Rata-rata Rubrik (dari skala 1–5, dikonversi ke 100) + Bonus Kesulitan + Bonus Kreativitas (maks +{MAX_BONUS})
            </p>
            <p className="mx-auto mt-4 max-w-xl text-xs text-white/40">
              Tugas yang dikumpulkan H-1 sebelum deadline dan memenuhi semua syarat wajib berhak atas skor
              kelulusan minimum {PASSING_SCORE}. Tidak ada batas atas untuk kreativitas luar biasa —
              karya istimewa berhak mendapat skor istimewa. Guru pembimbing memegang keputusan akhir; sistem
              hanya membantu memberi rekomendasi yang konsisten.
            </p>
          </CardContent>
        </Card>
      </motion.section>
    </div>
  )
}
