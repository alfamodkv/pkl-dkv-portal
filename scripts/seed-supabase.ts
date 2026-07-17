// One-time provisioning script — creates real Supabase Auth accounts + profile
// rows for every student and teacher/admin.
//
// Run once after you've created your Supabase project and pasted its
// credentials into .env:
//
//   node --experimental-strip-types --env-file=.env scripts/seed-supabase.ts
//
// Safe to re-run: existing accounts (matched by email) are skipped, not duplicated.

import { createClient } from '@supabase/supabase-js'
import { REAL_STUDENTS } from './real-students.ts'
import { REAL_ADMINS } from './admins-seed-data.ts'

const url = process.env.VITE_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error(
    'Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env — copy .env.example to .env and fill both in first.'
  )
  process.exit(1)
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

function usernameToEmail(username: string) {
  return `${username.trim().toLowerCase()}@akun.pkldkv.internal`
}

async function findExistingUserId(email: string): Promise<string | null> {
  // admin.listUsers is paginated; the roster is small enough that a single
  // generous page covers everyone. Re-run with a bigger perPage if you grow past 1000 accounts.
  const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 })
  if (error) throw error
  return data.users.find((u) => u.email === email)?.id ?? null
}

async function upsertAccount(params: {
  username: string
  password: string
  role: 'student' | 'admin'
  name: string
  nis?: string
  nisn?: string
  gender?: 'L' | 'P'
  kelas?: string
  company?: string
  companyCity?: string
  companyAddress?: string
}) {
  const email = usernameToEmail(params.username)
  let userId = await findExistingUserId(email)

  if (!userId) {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password: params.password,
      email_confirm: true,
    })
    if (error) throw new Error(`createUser(${params.username}): ${error.message}`)
    userId = data.user.id
    console.log(`  + created auth user  ${params.username}`)
  } else {
    console.log(`  = auth user already exists  ${params.username}`)
  }

  const { error: profileError } = await admin.from('profiles').upsert({
    id: userId,
    role: params.role,
    username: params.username,
    name: params.name,
    nis: params.nis ?? null,
    nisn: params.nisn ?? null,
    gender: params.gender ?? null,
    kelas: params.kelas ?? null,
    company: params.company ?? null,
    company_city: params.companyCity ?? null,
    company_address: params.companyAddress ?? null,
    avatar_seed: params.username,
  })
  if (profileError) throw new Error(`profile upsert(${params.username}): ${profileError.message}`)
}

async function main() {
  console.log(`Seeding ${REAL_STUDENTS.length} students...`)
  for (const s of REAL_STUDENTS) {
    await upsertAccount({
      username: s.username,
      password: s.password,
      role: 'student',
      name: s.name,
      nis: s.nis,
      nisn: s.nisn,
      gender: s.gender,
      kelas: s.kelas,
      company: s.company,
      companyCity: s.companyCity,
      companyAddress: s.companyAddress,
    })
  }

  console.log(`\nSeeding ${REAL_ADMINS.length} admin/teacher accounts...`)
  for (const a of REAL_ADMINS) {
    await upsertAccount({
      username: a.username,
      password: a.password,
      role: 'admin',
      name: a.name,
    })
  }

  console.log('\nDone. Students log in with their username + NIS as password.')
  console.log('Teachers log in with their username + the default password set in scripts/admins-seed-data.ts.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
