// Creates two throwaway accounts for manual testing/demoing the portal:
//   testguru  — admin role
//   testsiswa — student role, with placeholder PKL data so student pages render
//
// Run:
//   node --experimental-strip-types --env-file=.env scripts/seed-test-accounts.ts
//
// Safe to re-run: existing accounts (matched by email) are updated, not duplicated.

import { createClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env')
  process.exit(1)
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

function usernameToEmail(username: string) {
  return `${username.trim().toLowerCase()}@akun.pkldkv.internal`
}

async function findExistingUserId(email: string): Promise<string | null> {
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
    const { error } = await admin.auth.admin.updateUserById(userId, { password: params.password })
    if (error) throw new Error(`updateUser(${params.username}): ${error.message}`)
    console.log(`  = auth user already exists, password reset  ${params.username}`)
  }

  const { error: profileError } = await admin.from('profiles').upsert({
    id: userId,
    role: params.role,
    username: params.username,
    name: params.name,
    nis: params.nis ?? null,
    kelas: params.kelas ?? null,
    company: params.company ?? null,
    company_city: params.companyCity ?? null,
    company_address: params.companyAddress ?? null,
    avatar_seed: params.username,
  })
  if (profileError) throw new Error(`profile upsert(${params.username}): ${profileError.message}`)
}

async function main() {
  await upsertAccount({
    username: 'testguru',
    password: 'TestGuru2026!',
    role: 'admin',
    name: 'Test Guru',
  })

  await upsertAccount({
    username: 'testsiswa',
    password: 'TestSiswa2026!',
    role: 'student',
    name: 'Test Siswa',
    nis: '0000000000',
    kelas: 'XII DKV 1',
    company: 'PT Contoh Kreatif Studio',
    companyCity: 'Pemalang',
    companyAddress: 'Jl. Contoh No. 1, Kec. Pemalang, Kab. Pemalang',
  })

  console.log('\nDone.')
  console.log('  testguru  / TestGuru2026!   (guru/admin)')
  console.log('  testsiswa / TestSiswa2026!  (siswa/student)')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
