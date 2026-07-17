import { motion } from 'framer-motion'
import { HelpCircle } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { MIN_ASSIGNMENTS_REQUIRED, PASSING_SCORE } from '@/data/assignments'

const FAQS = [
  {
    q: `Berapa minimum tugas yang harus dikumpulkan?`,
    a: `Minimum ${MIN_ASSIGNMENTS_REQUIRED} submission tugas, boleh kombinasi bebas antar kategori atau fokus pada satu kategori saja. Tidak ada batas maksimum — kamu boleh mengumpulkan lebih banyak.`,
  },
  {
    q: 'Apakah video Behind The Scenes benar-benar wajib?',
    a: 'Ya, wajib untuk semua jenis tugas. BTS adalah bukti bahwa kamu mengerjakan karya secara mandiri — tanpa BTS, submission tidak dapat dinilai sama sekali.',
  },
  {
    q: 'Bagaimana skor akhir dihitung?',
    a: `Skor akhir = rata-rata rubrik (8 kriteria, skala 1–5 dikonversi ke 100) + bonus kesulitan tugas + bonus kreativitas manual (maksimum +5). Skor akhir dibatasi maksimum 100 dan skor kelulusan minimum adalah ${PASSING_SCORE}.`,
  },
  {
    q: 'Apakah boleh menggunakan AI dalam mengerjakan tugas?',
    a: 'Untuk Instagram Feed Design, AI boleh membantu proses namun tidak boleh mendominasi atau menghasilkan karya secara penuh (full AI generation dilarang). Untuk tugas lain, gunakan AI sewajarnya sebagai referensi, bukan pengganti proses kreatif kamu.',
  },
  {
    q: 'Apa yang terjadi jika submission saya diminta revisi?',
    a: 'Kamu akan menerima notifikasi beserta catatan dari guru pembimbing. Perbaiki sesuai catatan, lalu kumpulkan ulang melalui halaman Upload dengan memilih jenis tugas yang sama.',
  },
  {
    q: 'Bagaimana cara kerja AI Scoring Assistant?',
    a: 'Sistem memberi rekomendasi estimasi skor berdasarkan analisis rubrik untuk membantu guru pembimbing menilai secara konsisten. Rekomendasi ini bukan keputusan final — guru pembimbing selalu memiliki keputusan akhir dan dapat menerima atau mengabaikan rekomendasi tersebut.',
  },
  {
    q: 'Apakah leaderboard menampilkan nilai saya?',
    a: 'Tidak. Leaderboard hanya menampilkan Creative Points, jumlah badge, jumlah submission, dan jumlah karya di portofolio — nilai/skor tidak pernah ditampilkan secara publik.',
  },
  {
    q: 'Bagaimana karya saya bisa masuk Hall of Fame?',
    a: 'Guru pembimbing dapat memilih karya-karya terbaik untuk difitur di halaman Hall of Fame dan beranda situs. Kamu akan mendapatkan badge "Hall of Fame" jika salah satu karyamu terpilih.',
  },
  {
    q: 'Apakah saya bisa submit lebih dari 3 tugas?',
    a: `Tentu. Submission tambahan berpeluang menambah bonus skor selama kualitasnya tetap konsisten. Mengumpulkan banyak karya berkualitas rendah tidak otomatis menaikkan nilai — kualitas selalu diutamakan.`,
  },
  {
    q: 'Ke mana saya bertanya jika mengalami kendala teknis?',
    a: 'Hubungi guru pembimbing PKL atau wali kelas kamu melalui grup komunikasi resmi sekolah.',
  },
]

export default function Faq() {
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">
          <HelpCircle className="h-3 w-3" /> FAQ
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold text-white">Pertanyaan yang Sering Diajukan</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-white/55">
          Semua yang perlu kamu tahu tentang sistem tugas, penilaian, dan portal ini.
        </p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Accordion type="single" collapsible className="space-y-3">
          {FAQS.map((item, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </motion.div>
    </div>
  )
}
