import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import {
  ArrowRight,
  Sparkles,
  Users,
  Building2,
  Award,
  ChevronDown,
  Info,
  UploadCloud,
  CalendarCheck,
} from 'lucide-react'
import { Navbar } from '@/components/shared/Navbar'
import { Footer } from '@/components/shared/Footer'
import { MeshBackground } from '@/components/shared/MeshBackground'
import { CountdownTimer } from '@/components/shared/CountdownTimer'
import { MagneticButton } from '@/components/shared/MagneticButton'
import { TiltCard } from '@/components/shared/TiltCard'
import { Card, CardContent } from '@/components/ui/card'
import { ASSIGNMENTS, MIN_ASSIGNMENTS_REQUIRED, PASSING_SCORE } from '@/data/assignments'
import { PKL_PLACES } from '@/data/pkl-places'
import { getIcon } from '@/lib/icon-map'
import { useDataStore } from '@/store/dataStore'

// Real counts from the school's XII DKV 1 & 2 roster + PKL placement mapping.
const TOTAL_STUDENTS = 65
const CITIES = new Set(PKL_PLACES.map((p) => p.city))
const COMPANIES = new Set(PKL_PLACES.map((p) => p.name))

const STATS = [
  { icon: Users, value: `${TOTAL_STUDENTS}`, label: 'Siswa PKL Aktif' },
  { icon: Building2, value: `${COMPANIES.size}`, label: 'Perusahaan Mitra' },
  { icon: Sparkles, value: `${ASSIGNMENTS.length}`, label: 'Jenis Tugas Kreatif' },
  { icon: Award, value: `${PASSING_SCORE}`, label: 'Skor Kelulusan Minimum' },
]

const PILLARS = [
  {
    icon: Info,
    title: 'Information Center',
    description:
      'Semua informasi PKL — deadline, brief tugas, rubrik penilaian, hingga FAQ — terpusat dan mudah diakses kapan saja.',
  },
  {
    icon: UploadCloud,
    title: 'Assignment Submission',
    description:
      'Kumpulkan tugas dari mana saja lewat form yang simpel: pilih nama, tautan Drive otomatis tervalidasi, langsung terkirim.',
  },
  {
    icon: CalendarCheck,
    title: 'Attendance Link',
    description:
      'Presensi harian terhubung langsung ke Google Form resmi sekolah, satu klik dari halaman Presensi.',
  },
]

function HeroBlobField() {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 60, damping: 20 })
  const sy = useSpring(y, { stiffness: 60, damping: 20 })
  const rx = useTransform(sy, [-300, 300], [8, -8])
  const ry = useTransform(sx, [-300, 300], [-8, 8])

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    x.set(e.clientX - rect.left - rect.width / 2)
    y.set(e.clientY - rect.top - rect.height / 2)
  }

  return (
    <div onMouseMove={handleMove} className="relative mx-auto mt-16 max-w-5xl">
      <motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }}>
        <div className="glass-strong relative overflow-hidden rounded-3xl border border-white/10 p-2 shadow-2xl">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {ASSIGNMENTS.slice(0, 8).map((a, i) => {
              const Icon = getIcon(a.icon)
              return (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.06, duration: 0.5 }}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl"
                >
                  <img
                    src={a.image}
                    alt=""
                    className="h-full w-full scale-105 object-cover opacity-60 transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2 flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5 text-white/80" />
                    <span className="truncate text-[11px] font-medium text-white/90">{a.title}</span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default function Landing() {
  const hallOfFame = useDataStore((s) => s.hallOfFame).slice(0, 3)
  const fetchPublicHallOfFame = useDataStore((s) => s.fetchPublicHallOfFame)

  useEffect(() => {
    fetchPublicHallOfFame()
  }, [fetchPublicHallOfFame])

  return (
    <div className="relative min-h-screen">
      <MeshBackground />
      <Navbar />

      <main className="relative z-10">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 pb-10 pt-40 text-center sm:pt-48">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs text-white/60"
          >
            <Sparkles className="h-3.5 w-3.5 text-secondary" />
            SMK Al Falah Moga · Tahun Ajaran 2026/2027 · Semester 1
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-4xl text-balance font-display text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-7xl"
          >
            Satu portal untuk <span className="text-gradient">seluruh perjalanan</span> PKL kamu.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-6 max-w-2xl text-balance text-lg text-white/55"
          >
            Dibuat khusus untuk siswa Kelas XII DKV yang sedang Praktik Kerja Lapangan di berbagai kota
            dan perusahaan — pusat informasi, pengumpulan tugas, dan presensi dalam satu tempat.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 flex flex-wrap items-center justify-center gap-4"
          >
            <MagneticButton>
              <Link
                to="/login"
                data-cursor-pointer
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary px-7 py-3.5 text-sm font-semibold text-black shadow-[0_8px_30px_-6px_rgba(91,140,255,0.55)] transition-transform hover:-translate-y-0.5"
              >
                Masuk ke Portal
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </MagneticButton>
            <MagneticButton>
              <Link
                to="/about"
                data-cursor-pointer
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.08]"
              >
                Pelajari Sistem Penilaian
              </Link>
            </MagneticButton>
          </motion.div>

          <HeroBlobField />

          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="mx-auto mt-16 flex w-fit flex-col items-center gap-1 text-white/30"
          >
            <span className="text-xs">Scroll</span>
            <ChevronDown className="h-4 w-4" />
          </motion.div>
        </section>

        {/* Stats */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
                <TiltCard>
                  <Card className="card-lift h-full">
                    <CardContent className="flex flex-col items-center gap-2 p-6 text-center">
                      <stat.icon className="h-5 w-5 text-primary" />
                      <span className="font-display text-3xl font-bold text-white">{stat.value}</span>
                      <span className="text-xs text-white/45">{stat.label}</span>
                    </CardContent>
                  </Card>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Countdown */}
        <section className="mx-auto max-w-4xl px-6 py-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">
              Minimal <span className="text-gradient">{MIN_ASSIGNMENTS_REQUIRED} tugas</span> untuk lulus batch ini
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/50">
              Kombinasi bebas — fokus satu kategori atau gabungkan beberapa. Kualitas selalu mengalahkan kuantitas.
            </p>
            <div className="mt-10">
              <CountdownTimer />
            </div>
          </motion.div>
        </section>

        {/* Pillars */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-12 text-center"
          >
            <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">Tiga pilar utama portal</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/50">
              Dirancang agar siswa yang tersebar di berbagai kota tetap terhubung dan terorganisir.
            </p>
          </motion.div>
          <div className="grid gap-5 sm:grid-cols-3">
            {PILLARS.map((p, i) => (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <TiltCard>
                  <Card className="card-lift h-full">
                    <CardContent className="p-8">
                      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20">
                        <p.icon className="h-5 w-5 text-primary" />
                      </div>
                      <h3 className="font-display text-lg font-semibold text-white">{p.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-white/50">{p.description}</p>
                    </CardContent>
                  </Card>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Hall of Fame teaser */}
        {hallOfFame.length > 0 && (
          <section className="mx-auto max-w-6xl px-6 py-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-10 flex flex-col items-center gap-2 text-center"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs text-accent">
                <Award className="h-3 w-3" /> Hall of Fame
              </span>
              <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">Karya pilihan pembimbing</h2>
            </motion.div>
            <div className="grid gap-4 sm:grid-cols-3">
              {hallOfFame.map((h, i) => (
                <motion.div
                  key={h.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                >
                  <Link to="/hall-of-fame" className="group relative block aspect-[4/5] overflow-hidden rounded-3xl border border-white/10">
                    <img src={h.image} alt={h.assignmentTitle} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5">
                      <p className="font-display text-base font-semibold text-white">{h.assignmentTitle}</p>
                      <p className="text-xs text-white/60">{h.studentName} · {h.company}</p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Locations */}
        <section className="mx-auto max-w-6xl px-6 py-16 text-center">
          <p className="text-xs uppercase tracking-widest text-white/30">Tersebar di {CITIES.size} kota</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {Array.from(CITIES).map((city) => (
              <span key={city} className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-sm text-white/60">
                {city}
              </span>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-4xl px-6 py-24 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-strong rounded-[2.5rem] border border-white/10 p-12"
          >
            <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">Siap mulai perjalanan PKL-mu?</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-white/50">
              Masuk dengan akun yang sudah diberikan wali kelas untuk mulai mengunggah karya pertamamu.
            </p>
            <MagneticButton className="mt-8 inline-block">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-secondary px-8 py-4 text-sm font-semibold text-black shadow-[0_8px_30px_-6px_rgba(91,140,255,0.55)]"
              >
                Masuk Sekarang <ArrowRight className="h-4 w-4" />
              </Link>
            </MagneticButton>
          </motion.div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
