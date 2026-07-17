import { Link } from 'react-router-dom'
import { AtSign, Globe, MessageCircle } from 'lucide-react'

export function Footer() {
  return (
    <footer className="relative mt-32 border-t border-border">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row">
          <div className="max-w-sm space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-secondary to-accent font-display text-sm font-bold text-black">
                DK
              </div>
              <span className="font-display text-sm font-semibold text-white">PKL DKV Portal</span>
            </div>
            <p className="text-sm text-white/45">
              Pusat informasi, pengumpulan tugas, dan presensi untuk siswa Kelas XII DKV SMK Al Falah
              Moga yang sedang menjalani Praktik Kerja Lapangan Tahun Ajaran 2026/2027.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-white/35">Navigasi</p>
              <div className="flex flex-col gap-2 text-sm text-white/55">
                <Link to="/about" className="hover:text-white">Tentang PKL</Link>
                <Link to="/assignments" className="hover:text-white">Tugas</Link>
                <Link to="/upload" className="hover:text-white">Upload</Link>
                <Link to="/faq" className="hover:text-white">FAQ</Link>
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-white/35">Komunitas</p>
              <div className="flex flex-col gap-2 text-sm text-white/55">
                <Link to="/portfolio" className="hover:text-white">Portofolio</Link>
                <Link to="/leaderboard" className="hover:text-white">Leaderboard</Link>
                <Link to="/hall-of-fame" className="hover:text-white">Hall of Fame</Link>
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-white/35">Sekolah</p>
              <div className="flex flex-col gap-2 text-sm text-white/55">
                <span>SMK Al Falah Moga</span>
                <span>Jl. Raya Moga, Pemalang</span>
                <div className="flex gap-3 pt-1">
                  <a href="#" className="text-white/40 hover:text-white" aria-label="Instagram"><AtSign className="h-4 w-4" /></a>
                  <a href="#" className="text-white/40 hover:text-white" aria-label="Email"><MessageCircle className="h-4 w-4" /></a>
                  <a href="#" className="text-white/40 hover:text-white" aria-label="Website"><Globe className="h-4 w-4" /></a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-white/30 sm:flex-row">
          <span>&copy; 2026 PKL DKV Portal · SMK Al Falah Moga. Dibuat untuk Kelas XII DKV.</span>
          <span>Tahun Ajaran 2026/2027 · Semester 1</span>
        </div>
      </div>
    </footer>
  )
}
