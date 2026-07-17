# PKL DKV Portal

Portal PKL untuk siswa Kelas XII DKV SMK Al Falah Moga — Tahun Ajaran 2026/2027.
Vite + React + TypeScript + Tailwind v4 + Supabase + Netlify Functions (AI scoring via Gemini/Claude).

## 1. Setup Supabase (database, auth, storage)

1. Buat akun & project baru di [supabase.com](https://supabase.com) (gratis).
2. Buka **Project Settings → API**, salin `Project URL` dan `anon public` key.
3. Copy `.env.example` menjadi `.env` di root project, isi:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...   # dari halaman API yang sama, bagian "service_role" (secret)
   ```
4. Buka **SQL Editor** di dashboard Supabase → New query → paste seluruh isi
   [`supabase/schema.sql`](supabase/schema.sql) → Run. Ini membuat semua tabel, RLS policy, dan
   storage bucket yang dibutuhkan.
5. Jalankan script provisioning akun (membuat akun login untuk 65 siswa asli + 4 guru):
   ```bash
   node --experimental-strip-types --env-file=.env scripts/seed-supabase.ts
   ```
   Aman dijalankan berkali-kali — akun yang sudah ada tidak akan diduplikasi.

   **Password default:**
   - Siswa: NIS masing-masing (lihat `scripts/real-students.ts`)
   - Guru/Admin: `DKVGuru2026!` (ganti di `scripts/admins-seed-data.ts` sebelum seeding jika mau beda)

## 2. Setup AI Scoring Assistant

Ada dua pilihan provider AI, `netlify/functions/ai-score.ts` otomatis pakai Gemini kalau
`GEMINI_API_KEY` diisi (diprioritaskan), atau Claude kalau hanya `ANTHROPIC_API_KEY` yang diisi.

**Opsi gratis (rekomendasi) — Google Gemini, tanpa kartu kredit:**
1. Buka [aistudio.google.com/apikey](https://aistudio.google.com/apikey) → login akun Google →
   **Create API key**.
2. Isi `GEMINI_API_KEY` di `.env` (lokal) dan di Netlify environment variables (production).

**Opsi berbayar — Claude API:**
1. Buat API key di [console.anthropic.com](https://console.anthropic.com) → API Keys → Create Key
   (perlu isi saldo/kartu kredit dulu).
2. Isi `ANTHROPIC_API_KEY` di `.env` / Netlify env variables. Hanya dipakai kalau `GEMINI_API_KEY`
   kosong.

Jika kedua key belum diisi, tombol "Generate Rekomendasi" di panel AI Scoring Assistant tetap
jalan memakai heuristik lokal (bukan AI sungguhan) sebagai fallback, jadi aplikasi tidak error
saat key belum tersedia.

## 3. Jalankan secara lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:5173`.

## 4. Deploy ke Netlify

1. Push project ini ke repository GitHub baru.
2. Di [app.netlify.com](https://app.netlify.com) → Add new site → Import an existing project →
   pilih repo GitHub tadi.
3. Build settings biasanya otomatis terbaca dari `netlify.toml` (`npm run build`, publish `dist`,
   functions `netlify/functions`) — cukup konfirmasi.
4. Di **Site settings → Environment variables**, tambahkan:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY` (atau `ANTHROPIC_API_KEY` kalau pakai Claude)
5. Deploy. Setiap push ke branch utama akan otomatis rebuild & redeploy.

## Struktur penting

- `src/` — aplikasi React (halaman, komponen, store Zustand yang terhubung ke Supabase)
- `supabase/schema.sql` — skema database + Row Level Security + storage bucket
- `scripts/seed-supabase.ts` — provisioning akun siswa/guru dari data roster asli
- `netlify/functions/ai-score.ts` — endpoint serverless yang memanggil Gemini/Claude API
- `.env.example` — daftar environment variable yang dibutuhkan

## Akun login

Setelah seeding, siswa & guru login dengan **username** (bukan email), misal `abdul.alfarizi` untuk
siswa atau `salafudin` untuk guru — sistem otomatis memetakannya ke akun Supabase Auth di baliknya.
