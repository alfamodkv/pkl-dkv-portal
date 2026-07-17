import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    '[Supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum diisi di .env — ' +
      'aplikasi tidak bisa login atau menyimpan data sampai ini diisi. Lihat README.md.'
  )
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
)

/** Students/admins log in with a plain username; Supabase Auth needs an email,
 *  so every account is provisioned with a synthetic address in this shape. */
export function usernameToEmail(username: string) {
  return `${username.trim().toLowerCase()}@akun.pkldkv.internal`
}
