import { DIFFICULTY_BONUS, getAssignmentById, MAX_SCORE } from '@/data/assignments'
import type { AiRecommendation, RubricScores } from '@/types'
import { clamp } from '@/lib/utils'

export const RUBRIC_LABELS: { key: keyof RubricScores; label: string; weight: number }[] = [
  { key: 'originality', label: 'Orisinalitas', weight: 20 },
  { key: 'creativity', label: 'Kreativitas', weight: 20 },
  { key: 'technicalExecution', label: 'Eksekusi Teknis', weight: 20 },
  { key: 'followingBrief', label: 'Kesesuaian Brief', weight: 15 },
  { key: 'detailCraftsmanship', label: 'Detail & Craftsmanship', weight: 10 },
  { key: 'presentation', label: 'Presentasi', weight: 5 },
  { key: 'behindTheScenes', label: 'Behind The Scenes', weight: 5 },
  { key: 'submissionDeadline', label: 'Ketepatan Waktu', weight: 5 },
]

export const SCALE_LABELS: Record<number, string> = {
  1: 'Sangat Kurang',
  2: 'Kurang',
  3: 'Cukup',
  4: 'Baik',
  5: 'Sangat Baik',
}

/** Weighted rubric average (1-5 per criterion) mapped onto a 0-100 scale. */
export function computeRubricScore(rubric: RubricScores): number {
  const total = RUBRIC_LABELS.reduce((sum, { key, weight }) => {
    return sum + (rubric[key] / 5) * weight
  }, 0)
  return Math.round(total * 100) / 100
}

export function getDifficultyBonus(assignmentId: string): number {
  const assignment = getAssignmentById(assignmentId)
  if (!assignment) return 0
  return DIFFICULTY_BONUS[assignment.weight] ?? 0
}

export function computeFinalScore(
  rubric: RubricScores,
  assignmentId: string,
  manualBonus = 0
): { rubricScore: number; difficultyBonus: number; finalScore: number } {
  const rubricScore = computeRubricScore(rubric)
  const difficultyBonus = getDifficultyBonus(assignmentId)
  const finalScore = clamp(
    Math.round(rubricScore + difficultyBonus + manualBonus),
    0,
    MAX_SCORE
  )
  return { rubricScore, difficultyBonus, finalScore }
}

const STRENGTH_POOL: Record<keyof RubricScores, string> = {
  originality: 'Ide dan pendekatan konsep terasa orisinal',
  creativity: 'Eksplorasi kreatif yang berani dan segar',
  technicalExecution: 'Eksekusi teknis rapi dan terkontrol',
  followingBrief: 'Brief tugas terpenuhi dengan baik',
  detailCraftsmanship: 'Detail dan craftsmanship terjaga',
  presentation: 'Presentasi karya meyakinkan',
  behindTheScenes: 'Proses kerja terdokumentasi dengan jelas di BTS',
  submissionDeadline: 'Dikumpulkan tepat waktu',
}

const WEAKNESS_POOL: Record<keyof RubricScores, string> = {
  originality: 'Konsep masih mirip referensi umum, coba eksplorasi sudut pandang baru',
  creativity: 'Eksekusi ide masih di zona aman, berani ambil risiko kreatif',
  technicalExecution: 'Ada beberapa detail teknis yang perlu dirapikan',
  followingBrief: 'Beberapa poin brief belum terpenuhi maksimal',
  detailCraftsmanship: 'Kerapian di bagian kecil (margin, alignment) bisa ditingkatkan',
  presentation: 'Presentasi/mockup bisa dibuat lebih meyakinkan',
  behindTheScenes: 'Video BTS bisa lebih menunjukkan proses berpikir',
  submissionDeadline: 'Pengumpulan mepet deadline',
}

const SUGGESTION_POOL: Record<keyof RubricScores, string> = {
  originality: 'Coba riset 3-5 referensi di luar tren yang sudah umum sebelum mulai eksekusi',
  creativity: 'Buat 2-3 alternatif konsep sebelum memutuskan arah final',
  technicalExecution: 'Cek kembali resolusi, alignment, dan konsistensi grid sebelum export',
  followingBrief: 'Buat checklist brief dan cocokkan satu per satu sebelum submit',
  detailCraftsmanship: 'Zoom 100% di setiap sudut desain untuk quality-check terakhir',
  presentation: 'Gunakan mockup dan konteks penggunaan nyata agar lebih persuasif',
  behindTheScenes: 'Rekam proses sketsa/moodboard, bukan hanya screen recording akhir',
  submissionDeadline: 'Coba selesaikan H-2 agar ada waktu review ulang',
}

/**
 * Heuristic mock "AI" analysis — deterministic per-submission so the same input
 * always yields the same recommendation. This stands in for a real vision-LLM call;
 * swap the implementation here once a backend model is wired up.
 */
export function generateAiRecommendation(
  rubric: RubricScores,
  assignmentId: string,
  seed: string
): AiRecommendation {
  const entries = RUBRIC_LABELS.map(({ key }) => ({ key, value: rubric[key] }))
  const sorted = [...entries].sort((a, b) => b.value - a.value)
  const strengths = sorted.slice(0, 3).map((e) => STRENGTH_POOL[e.key])
  const weaknesses = sorted
    .slice(-3)
    .reverse()
    .map((e) => WEAKNESS_POOL[e.key])
  const suggestions = sorted
    .slice(-2)
    .reverse()
    .map((e) => SUGGESTION_POOL[e.key])

  const { finalScore } = computeFinalScore(rubric, assignmentId)
  const seedOffset = seed.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 3
  const estimatedScore = clamp(finalScore + (seedOffset - 1), 0, MAX_SCORE)

  return {
    estimatedScore,
    strengths,
    weaknesses,
    suggestions,
    generatedAt: new Date().toISOString(),
  }
}

export function defaultRubric(): RubricScores {
  return {
    originality: 3,
    creativity: 3,
    technicalExecution: 3,
    followingBrief: 3,
    detailCraftsmanship: 3,
    presentation: 3,
    behindTheScenes: 3,
    submissionDeadline: 3,
  }
}
