import { getAssignmentById } from '@/data/assignments'
import { generateAiRecommendation } from '@/lib/scoring'
import type { AiRecommendation, RubricScores } from '@/types'

/** Calls the Netlify Function (real Claude API) for a scoring recommendation.
 *  Falls back to the local heuristic if the function isn't reachable (e.g. running
 *  `npm run dev` without `netlify dev`, or ANTHROPIC_API_KEY not configured yet) so
 *  the dialog still works end-to-end during local development. */
export async function requestAiRecommendation(
  rubric: RubricScores,
  assignmentId: string,
  submissionId: string,
  notes?: string
): Promise<{ recommendation: AiRecommendation; usedRealAi: boolean }> {
  const assignment = getAssignmentById(assignmentId)

  try {
    const res = await fetch('/.netlify/functions/ai-score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assignmentTitle: assignment?.title ?? assignmentId,
        category: assignment?.category ?? '',
        difficulty: assignment?.difficulty ?? '',
        rubric,
        notes,
      }),
    })

    if (!res.ok) throw new Error(`ai-score returned ${res.status}`)
    const data = (await res.json()) as AiRecommendation
    return { recommendation: data, usedRealAi: true }
  } catch {
    return {
      recommendation: generateAiRecommendation(rubric, assignmentId, submissionId),
      usedRealAi: false,
    }
  }
}
