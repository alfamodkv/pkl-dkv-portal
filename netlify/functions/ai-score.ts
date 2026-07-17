import type { Handler } from '@netlify/functions'
import Anthropic from '@anthropic-ai/sdk'

interface RequestBody {
  assignmentTitle: string
  category: string
  difficulty: string
  rubric: {
    originality: number
    creativity: number
    technicalExecution: number
    followingBrief: number
    detailCraftsmanship: number
    presentation: number
    behindTheScenes: number
    submissionDeadline: number
  }
  notes?: string
}

const RUBRIC_LABELS: Record<keyof RequestBody['rubric'], string> = {
  originality: 'Orisinalitas',
  creativity: 'Kreativitas',
  technicalExecution: 'Eksekusi Teknis',
  followingBrief: 'Kesesuaian Brief',
  detailCraftsmanship: 'Detail & Craftsmanship',
  presentation: 'Presentasi',
  behindTheScenes: 'Behind The Scenes',
  submissionDeadline: 'Ketepatan Waktu',
}

const RESPONSE_TOOL = {
  name: 'submit_recommendation',
  description: 'Submit the AI scoring recommendation for a DKV student submission.',
  input_schema: {
    type: 'object' as const,
    properties: {
      estimatedScore: { type: 'integer', minimum: 0, maximum: 100 },
      strengths: { type: 'array', items: { type: 'string' }, minItems: 2, maxItems: 4 },
      weaknesses: { type: 'array', items: { type: 'string' }, minItems: 2, maxItems: 4 },
      suggestions: { type: 'array', items: { type: 'string' }, minItems: 2, maxItems: 3 },
    },
    required: ['estimatedScore', 'strengths', 'weaknesses', 'suggestions'],
  },
}

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' }
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'ANTHROPIC_API_KEY belum diset di environment variables Netlify.' }),
    }
  }

  let body: RequestBody
  try {
    body = JSON.parse(event.body ?? '{}')
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Body tidak valid.' }) }
  }

  const rubricLines = (Object.keys(body.rubric) as (keyof RequestBody['rubric'])[])
    .map((key) => `- ${RUBRIC_LABELS[key]}: ${body.rubric[key]}/5`)
    .join('\n')

  const prompt = `Kamu adalah asisten penilai untuk portal PKL siswa DKV (Desain Komunikasi Visual) SMK.
Seorang guru pembimbing sedang menilai submission tugas "${body.assignmentTitle}" (kategori: ${body.category}, tingkat kesulitan: ${body.difficulty}).

Guru sudah memberi skor rubrik berikut (skala 1-5, dari input guru — bukan dari melihat file karya secara langsung):
${rubricLines}
${body.notes ? `\nCatatan tambahan dari guru: ${body.notes}` : ''}

Berdasarkan pola skor rubrik di atas, berikan analisis singkat dan profesional dalam Bahasa Indonesia:
- estimatedScore: estimasi skor akhir 0-100 yang konsisten dengan pola rubrik di atas (rata-rata rubrik dikonversi ke skala 100, disesuaikan sedikit oleh konteks kualitatif jika relevan)
- strengths: 2-4 poin kekuatan singkat, spesifik pada kriteria yang bernilai tinggi
- weaknesses: 2-4 poin area yang bisa ditingkatkan, spesifik pada kriteria yang bernilai rendah
- suggestions: 2-3 saran perbaikan yang actionable dan konkret untuk siswa DKV

Gunakan bahasa yang membangun (constructive), bukan menghakimi. Ingat: ini hanya rekomendasi pembantu — keputusan akhir tetap di tangan guru.`

  try {
    const anthropic = new Anthropic({ apiKey })
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 1024,
      tools: [RESPONSE_TOOL],
      tool_choice: { type: 'tool', name: 'submit_recommendation' },
      messages: [{ role: 'user', content: prompt }],
    })

    const toolUse = message.content.find((block) => block.type === 'tool_use')
    if (!toolUse || toolUse.type !== 'tool_use') {
      throw new Error('Model tidak mengembalikan rekomendasi terstruktur.')
    }

    const result = toolUse.input as {
      estimatedScore: number
      strengths: string[]
      weaknesses: string[]
      suggestions: string[]
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        estimatedScore: result.estimatedScore,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
        suggestions: result.suggestions,
        generatedAt: new Date().toISOString(),
      }),
    }
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err instanceof Error ? err.message : 'AI request gagal.' }),
    }
  }
}
