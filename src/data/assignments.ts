import type { AssignmentSpec } from '@/types'

export const ASSIGNMENTS: AssignmentSpec[] = [
  {
    id: 'a1',
    slug: 'digital-poster',
    index: 1,
    title: 'Digital Poster',
    category: 'Poster',
    icon: 'Image',
    image:
      'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=1200&auto=format&fit=crop',
    difficulty: 'Medium+',
    weight: 100,
    estimatedHours: '6–10 jam',
    summary:
      'Rancang poster digital bertema bebas yang benar-benar memberi nilai (value) bagi audiensnya — bukan sekadar dekorasi.',
    requirements: [
      'Tema bebas, namun harus memberi value bagi audiens',
      'Minimum ukuran A4, resolusi 300 dpi',
      'File PSD wajib disertakan dengan seluruh layer editable',
      'Mockup presentasi bersifat opsional',
      'Sertakan konsep/latar belakang ide',
    ],
    deliverables: ['File PSD (layered)', 'Export JPG/PNG 300dpi', 'Konsep singkat', 'Video Behind The Scenes'],
    evaluation: ['Komposisi', 'Tipografi', 'Warna', 'Kreativitas', 'Orisinalitas', 'Kualitas teknis'],
    btsRequired: true,
  },
  {
    id: 'a2',
    slug: 'logo-design',
    index: 2,
    title: 'Logo Design',
    category: 'Branding',
    icon: 'Shapes',
    image:
      'https://images.unsplash.com/photo-1626785774573-4b799315345d?q=80&w=1200&auto=format&fit=crop',
    difficulty: 'Medium+',
    weight: 100,
    estimatedHours: '8–12 jam',
    summary:
      'Ciptakan identitas visual untuk perusahaan, UMKM, atau startup lengkap dengan sistem grid dan panduan warna.',
    requirements: [
      'Target: perusahaan, UMKM, atau startup',
      'File vektor editable (AI, SVG, PDF)',
      'Color guide serta versi hitam-putih',
      'Sertakan grid/anatomi logo',
      'Mockup presentasi logo',
    ],
    deliverables: ['File AI/SVG/PDF', 'Color guide', 'Versi B/W', 'Grid presentation', 'Video Behind The Scenes'],
    evaluation: ['Konsep', 'Keterbacaan', 'Fleksibilitas', 'Orisinalitas', 'Kualitas teknis', 'Presentasi'],
    btsRequired: true,
  },
  {
    id: 'a3',
    slug: 'short-form-video',
    index: 3,
    title: 'Short Form Video',
    category: 'Video',
    icon: 'Clapperboard',
    image:
      'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?q=80&w=1200&auto=format&fit=crop',
    difficulty: 'Hard',
    weight: 110,
    estimatedHours: '10–16 jam',
    summary:
      'Konten video vertikal dengan storytelling kuat — durasi minimum 50 detik, tanpa batas maksimum.',
    requirements: [
      'Minimum durasi 50 detik, maksimum tidak terbatas',
      'Format vertikal, tema bebas',
      'Storytelling yang jelas',
      'Audio mixing rapi',
      'Subtitle disertakan',
      'Color grading diterapkan',
    ],
    deliverables: ['File video final (MP4)', 'Project file (opsional)', 'Video Behind The Scenes'],
    evaluation: ['Storytelling', 'Editing', 'Audio', 'Color grading', 'Orisinalitas', 'Kualitas teknis'],
    btsRequired: true,
  },
  {
    id: 'a4',
    slug: 'instagram-carousel',
    index: 4,
    title: 'Instagram Carousel',
    category: 'Sosial Media',
    icon: 'GalleryHorizontal',
    image:
      'https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=1200&auto=format&fit=crop',
    difficulty: 'Medium',
    weight: 90,
    estimatedHours: '5–8 jam',
    summary:
      'Rangkaian slide edukatif/promosi untuk Instagram. Setiap kelipatan 4 slide dihitung sebagai 1 tugas.',
    requirements: [
      'Minimum 4 slide (kelipatan 4 = 1 tugas, tidak terbatas)',
      'File editable Canva atau PSD',
      'Jelaskan alur storytelling antar slide',
    ],
    deliverables: ['File editable (Canva/PSD)', 'Export JPG/PNG per slide', 'Penjelasan storytelling', 'Video Behind The Scenes'],
    evaluation: ['Konsistensi visual', 'Storytelling', 'Tipografi', 'Kreativitas', 'Kualitas teknis'],
    btsRequired: true,
  },
  {
    id: 'a5',
    slug: 'print-poster-a3',
    index: 5,
    title: 'Print Poster A3',
    category: 'Poster',
    icon: 'Printer',
    image:
      'https://images.unsplash.com/photo-1541961017774-22349e4a1262?q=80&w=1200&auto=format&fit=crop',
    difficulty: 'Hard',
    weight: 110,
    estimatedHours: '8–12 jam',
    summary:
      'Poster cetak siap produksi ukuran A3, format CMYK, dengan bleed dan resolusi tinggi.',
    requirements: [
      'Ukuran A3, mode warna CMYK',
      'Resolusi 300 dpi dengan bleed',
      'Ready to print',
      'Tema bebas namun harus value driven',
      'File PSD wajib',
    ],
    deliverables: ['File PSD (CMYK, bleed)', 'PDF print-ready', 'Video Behind The Scenes'],
    evaluation: ['Komposisi', 'Kesiapan cetak', 'Tipografi', 'Warna', 'Orisinalitas'],
    btsRequired: true,
  },
  {
    id: 'a6',
    slug: 'instagram-feed-design',
    index: 6,
    title: 'Instagram Feed Design',
    category: 'Sosial Media',
    icon: 'LayoutGrid',
    image:
      'https://images.unsplash.com/photo-1611926653458-09294b3142bf?q=80&w=1200&auto=format&fit=crop',
    difficulty: 'Easy',
    weight: 85,
    estimatedHours: '3–5 jam',
    summary:
      'Desain feed promosi untuk produk makanan, minuman, jasa, atau produk umum. Bantuan AI diperbolehkan namun tidak boleh mendominasi.',
    requirements: [
      'Promosi: makanan, minuman, jasa, atau produk',
      'AI tidak boleh menghasilkan karya secara penuh (full AI generation dilarang)',
      'AI hanya boleh membantu, bukan mendominasi',
      'Minimum 1 desain, tidak terbatas',
      'File PSD wajib',
    ],
    deliverables: ['File PSD', 'Export JPG/PNG feed-ready', 'Video Behind The Scenes'],
    evaluation: ['Daya tarik visual', 'Copywriting', 'Warna', 'Orisinalitas', 'Kepatuhan brief'],
    btsRequired: true,
  },
  {
    id: 'a7',
    slug: 'motion-graphics',
    index: 7,
    title: 'Motion Graphics',
    category: 'Motion',
    icon: 'Sparkles',
    image:
      'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1200&auto=format&fit=crop',
    difficulty: 'Expert',
    weight: 130,
    estimatedHours: '14–20 jam',
    summary:
      'Animasi grafis bertema bebas, minimum 30 detik. Kualitas animasi menjadi penilaian utama.',
    requirements: [
      'Tema bebas, minimum durasi 30 detik',
      'Kualitas animasi diperhatikan (easing, timing, transisi)',
      'Project file wajib disertakan',
    ],
    deliverables: ['File video final (MP4)', 'Project file (AE/project asli)', 'Video Behind The Scenes'],
    evaluation: ['Kualitas animasi', 'Timing & easing', 'Kreativitas', 'Konsistensi', 'Kualitas teknis'],
    btsRequired: true,
  },
  {
    id: 'a8',
    slug: 'wedding-photography',
    index: 8,
    title: 'Wedding Photography',
    category: 'Fotografi',
    icon: 'Camera',
    image:
      'https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1200&auto=format&fit=crop',
    difficulty: 'Expert',
    weight: 120,
    estimatedHours: '12–18 jam',
    summary:
      'Kurasi dan edit foto pernikahan — minimum 15 foto dengan color correction dan retouching profesional.',
    requirements: [
      'Minimum 15 foto hasil edit',
      'Color correction diterapkan',
      'Retouch rapi dan natural',
      'Export resolusi tinggi',
      'RAW asli bersifat opsional',
      'Sertakan perbandingan before–after',
    ],
    deliverables: ['15+ foto final (JPG/TIFF)', 'Before–after comparison', 'RAW (opsional)', 'Video Behind The Scenes'],
    evaluation: ['Color grading', 'Retouching', 'Komposisi', 'Konsistensi', 'Presentasi'],
    btsRequired: true,
  },
  {
    id: 'a9',
    slug: 'wedding-videography',
    index: 9,
    title: 'Wedding Videography',
    category: 'Video',
    icon: 'Video',
    image:
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?q=80&w=1200&auto=format&fit=crop',
    difficulty: 'Master',
    weight: 140,
    estimatedHours: '18–24 jam',
    summary:
      'Video highlight sinematik pernikahan berdurasi minimum 1 menit dengan color grading dan audio mixing profesional.',
    requirements: [
      'Minimum durasi 1 menit',
      'Gaya highlight sinematik',
      'Color grading diterapkan',
      'Audio mixing rapi',
      'Thumbnail disertakan',
      'Project file bersifat opsional',
    ],
    deliverables: ['File video highlight final', 'Thumbnail', 'Project file (opsional)', 'Video Behind The Scenes'],
    evaluation: ['Storytelling sinematik', 'Color grading', 'Audio', 'Pacing', 'Kualitas teknis'],
    btsRequired: true,
  },
]

export const DIFFICULTY_BONUS: Record<number, number> = {
  85: -3,
  90: -2,
  100: 0,
  110: 2,
  120: 4,
  130: 6,
  140: 8,
}

export const RUBRIC_WEIGHTS = {
  originality: 0.2,
  creativity: 0.2,
  technicalExecution: 0.2,
  followingBrief: 0.15,
  detailCraftsmanship: 0.1,
  presentation: 0.05,
  behindTheScenes: 0.05,
  submissionDeadline: 0.05,
} as const

export const MIN_ASSIGNMENTS_REQUIRED = 3
export const PASSING_SCORE = 75
export const MAX_SCORE = 100
export const MAX_BONUS = 5

export function getAssignmentById(id: string) {
  return ASSIGNMENTS.find((a) => a.id === id)
}
