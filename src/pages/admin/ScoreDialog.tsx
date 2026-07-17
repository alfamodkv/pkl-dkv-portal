import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Bot, Check, ExternalLink, Sparkles, ThumbsDown, ThumbsUp, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { getAssignmentById, MAX_BONUS } from '@/data/assignments'
import { computeFinalScore, defaultRubric, RUBRIC_LABELS, SCALE_LABELS } from '@/lib/scoring'
import { requestAiRecommendation } from '@/lib/ai-score'
import { useDataStore } from '@/store/dataStore'
import { cn } from '@/lib/utils'
import type { RubricScores, Submission } from '@/types'

export function ScoreDialog({ submission, onClose }: { submission: Submission | null; onClose: () => void }) {
  const scoreSubmission = useDataStore((s) => s.scoreSubmission)
  const setAiRecommendation = useDataStore((s) => s.setAiRecommendation)

  const [rubric, setRubric] = useState<RubricScores>(submission?.rubric ?? defaultRubric())
  const [manualBonus, setManualBonus] = useState(submission?.bonusScore ?? 0)
  const [feedback, setFeedback] = useState(submission?.feedback ?? '')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiIsReal, setAiIsReal] = useState<boolean | null>(null)
  const [saving, setSaving] = useState(false)

  const assignment = submission ? getAssignmentById(submission.assignmentId) : undefined
  const { rubricScore, difficultyBonus, finalScore } = useMemo(
    () => (submission ? computeFinalScore(rubric, submission.assignmentId, manualBonus) : { rubricScore: 0, difficultyBonus: 0, finalScore: 0 }),
    [rubric, manualBonus, submission]
  )

  if (!submission || !assignment) return null

  function updateRubric(key: keyof RubricScores, value: number) {
    setRubric((r) => ({ ...r, [key]: value }))
  }

  async function handleGenerateAi() {
    setAiLoading(true)
    try {
      const { recommendation, usedRealAi } = await requestAiRecommendation(
        rubric,
        submission!.assignmentId,
        submission!.id,
        submission!.notes
      )
      await setAiRecommendation(submission!.id, recommendation)
      setAiIsReal(usedRealAi)
      toast.success(
        usedRealAi ? 'Rekomendasi Claude AI siap ditinjau' : 'Rekomendasi (mode lokal) siap ditinjau',
        !usedRealAi
          ? { description: 'Netlify Function AI belum aktif — pakai heuristik lokal sebagai fallback.' }
          : undefined
      )
    } catch {
      toast.error('Gagal menghasilkan rekomendasi AI')
    } finally {
      setAiLoading(false)
    }
  }

  function acceptAi() {
    if (!submission!.aiRecommendation) return
    const diff = submission!.aiRecommendation.estimatedScore - (rubricScore + difficultyBonus)
    setManualBonus(Math.max(0, Math.min(MAX_BONUS, Math.round(diff))))
    toast.info('Rekomendasi AI diterapkan ke bonus manual')
  }

  async function handleSave() {
    setSaving(true)
    try {
      await scoreSubmission(submission!.id, rubric, manualBonus, feedback || 'Kerja bagus, terus konsisten!')
      toast.success('Skor berhasil diterbitkan', { description: `${submission!.studentName} · Skor akhir ${finalScore}` })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={!!submission} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{submission.studentName}</DialogTitle>
          <DialogDescription>
            {assignment.title} · NIS {submission.nis} · Bobot {assignment.weight} ({assignment.difficulty})
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href={submission.driveLink} target="_blank" rel="noreferrer">
              <ExternalLink className="h-3.5 w-3.5" /> Buka Drive
            </a>
          </Button>
          {submission.editableLink && (
            <Button variant="outline" size="sm" asChild>
              <a href={submission.editableLink} target="_blank" rel="noreferrer">
                <ExternalLink className="h-3.5 w-3.5" /> Buka Editable Link
              </a>
            </Button>
          )}
          {submission.notes && <Badge variant="outline" className="py-1.5">Catatan: {submission.notes}</Badge>}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {RUBRIC_LABELS.map(({ key, label, weight }) => (
            <div key={key} className="glass rounded-2xl border border-border p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-white">{label}</span>
                <span className="text-xs text-white/35">{weight}%</span>
              </div>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => updateRubric(key, v)}
                    title={SCALE_LABELS[v]}
                    className={cn(
                      'h-8 flex-1 rounded-lg text-xs font-medium transition-all',
                      rubric[key] >= v
                        ? 'bg-gradient-to-r from-primary to-secondary text-black'
                        : 'bg-white/5 text-white/30 hover:bg-white/10'
                    )}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="glass rounded-2xl border border-border p-4 text-center">
            <p className="text-xs text-white/40">Rubrik (100)</p>
            <p className="font-display text-2xl font-bold text-white">{rubricScore.toFixed(1)}</p>
          </div>
          <div className="glass rounded-2xl border border-border p-4 text-center">
            <p className="text-xs text-white/40">Bonus Kesulitan</p>
            <p className={cn('font-display text-2xl font-bold', difficultyBonus >= 0 ? 'text-emerald-400' : 'text-red-400')}>
              {difficultyBonus >= 0 ? `+${difficultyBonus}` : difficultyBonus}
            </p>
          </div>
          <div className="glass rounded-2xl border border-border p-4 text-center">
            <p className="text-xs text-white/40">Skor Akhir</p>
            <p className="font-display text-3xl font-bold text-gradient">{finalScore}</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium uppercase tracking-wide text-white/50">
            Bonus Kreativitas Manual (0–{MAX_BONUS})
          </label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={MAX_BONUS}
              value={manualBonus}
              onChange={(e) => setManualBonus(Number(e.target.value))}
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/10 accent-primary"
            />
            <span className="w-8 text-center font-mono text-sm text-white">+{manualBonus}</span>
          </div>
        </div>

        {/* AI Panel */}
        <div className="glass-strong rounded-2xl border border-accent/20 p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
              <Bot className="h-4 w-4 text-accent" /> AI Scoring Assistant
            </span>
            <Button size="sm" variant="accent" onClick={handleGenerateAi} disabled={aiLoading}>
              <Sparkles className="h-3.5 w-3.5" /> {aiLoading ? 'Menganalisis...' : 'Generate Rekomendasi'}
            </Button>
          </div>
          {submission.aiRecommendation ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xs text-white/40">Estimasi Skor AI</span>
                <span className="font-display text-2xl font-bold text-accent">{submission.aiRecommendation.estimatedScore}</span>
                {aiIsReal !== null && (
                  <Badge variant={aiIsReal ? 'accent' : 'outline'}>{aiIsReal ? 'Claude AI' : 'Mode lokal'}</Badge>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-emerald-400">Strengths</p>
                  <ul className="space-y-1 text-xs text-white/60">
                    {submission.aiRecommendation.strengths.map((s) => <li key={s}>• {s}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-amber-400">Weaknesses</p>
                  <ul className="space-y-1 text-xs text-white/60">
                    {submission.aiRecommendation.weaknesses.map((s) => <li key={s}>• {s}</li>)}
                  </ul>
                </div>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold text-primary">Suggestions</p>
                <ul className="space-y-1 text-xs text-white/60">
                  {submission.aiRecommendation.suggestions.map((s) => <li key={s}>• {s}</li>)}
                </ul>
              </div>
              <div className="flex gap-2 pt-1">
                <Button size="sm" variant="outline" onClick={acceptAi}>
                  <ThumbsUp className="h-3.5 w-3.5" /> Terima Rekomendasi
                </Button>
                <Button size="sm" variant="ghost" onClick={() => toast.info('Rekomendasi AI diabaikan')}>
                  <ThumbsDown className="h-3.5 w-3.5" /> Abaikan
                </Button>
              </div>
              <p className="text-[10px] text-white/30">
                Rekomendasi ini bersifat pembantu — keputusan akhir sepenuhnya di tangan guru pembimbing.
              </p>
            </div>
          ) : (
            <p className="text-xs text-white/40">Klik "Generate Rekomendasi" untuk analisis AI terhadap rubrik di atas.</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium uppercase tracking-wide text-white/50">Feedback untuk Siswa</label>
          <textarea
            rows={3}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Tuliskan catatan konstruktif untuk siswa..."
            className="focus-ring w-full rounded-xl border border-border bg-white/[0.03] p-4 text-sm text-white placeholder:text-white/35 hover:border-white/20 focus-visible:border-primary/60"
          />
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            <X className="h-4 w-4" /> Batal
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            <Check className="h-4 w-4" /> {saving ? 'Menyimpan...' : 'Simpan & Setujui'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
