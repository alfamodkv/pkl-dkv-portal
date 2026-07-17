import type { Badge } from '@/types'

export const BADGES: Badge[] = [
  {
    id: 'creative-monster',
    name: 'Creative Monster',
    description: 'Skor kreativitas luar biasa pada salah satu karya',
    icon: 'Flame',
    color: 'from-orange-500 to-pink-500',
    condition: 'Rubrik kreativitas ≥ 5 pada satu submission',
  },
  {
    id: 'typography-master',
    name: 'Typography Master',
    description: 'Konsisten unggul di kategori Poster & Branding',
    icon: 'Type',
    color: 'from-blue-500 to-cyan-400',
    condition: '2+ submission poster/logo dengan skor ≥ 90',
  },
  {
    id: 'motion-wizard',
    name: 'Motion Wizard',
    description: 'Menguasai animasi dan motion graphics',
    icon: 'Wand2',
    color: 'from-purple-500 to-fuchsia-500',
    condition: 'Submission Motion Graphics disetujui dengan skor ≥ 85',
  },
  {
    id: 'branding-expert',
    name: 'Branding Expert',
    description: 'Spesialis identitas visual & logo',
    icon: 'Gem',
    color: 'from-indigo-500 to-blue-400',
    condition: '3+ submission Logo Design disetujui',
  },
  {
    id: 'fast-finisher',
    name: 'Fast Finisher',
    description: 'Menyelesaikan 3 tugas jauh sebelum deadline',
    icon: 'Zap',
    color: 'from-yellow-400 to-orange-500',
    condition: 'Memenuhi minimum 3 submission ≥ 7 hari sebelum deadline',
  },
  {
    id: 'perfectionist',
    name: 'Perfectionist',
    description: 'Detail dan kerapian di atas rata-rata',
    icon: 'Sparkle',
    color: 'from-emerald-400 to-teal-500',
    condition: 'Rata-rata skor detail & craftsmanship ≥ 4.5',
  },
  {
    id: 'top-performer',
    name: 'Top Performer',
    description: 'Salah satu skor akhir tertinggi di angkatan',
    icon: 'Trophy',
    color: 'from-amber-400 to-yellow-500',
    condition: 'Skor akhir masuk 10 besar',
  },
  {
    id: 'outstanding-portfolio',
    name: 'Outstanding Portfolio',
    description: 'Portofolio dengan 5+ karya disetujui',
    icon: 'FolderHeart',
    color: 'from-rose-400 to-red-500',
    condition: '5+ submission berstatus approved',
  },
  {
    id: 'hall-of-fame',
    name: 'Hall of Fame',
    description: 'Karya terpilih untuk ditampilkan di beranda',
    icon: 'Crown',
    color: 'from-fuchsia-500 to-purple-600',
    condition: 'Salah satu karya difitur oleh guru pembimbing',
  },
]

export function getBadge(id: string) {
  return BADGES.find((b) => b.id === id)
}
