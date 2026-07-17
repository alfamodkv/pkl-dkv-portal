import type { AdminSeed } from './types'

// Default password for all teacher/admin accounts. Change this before running the
// seed script in production, and have each teacher change it after first login.
const DEFAULT_ADMIN_PASSWORD = 'DKVGuru2026!'

export const REAL_ADMINS: AdminSeed[] = [
  { username: 'diky.prasetya', password: DEFAULT_ADMIN_PASSWORD, name: 'Diky Oktavian Fajar Prasetya, S.Ds.' },
  { username: 'salafudin', password: DEFAULT_ADMIN_PASSWORD, name: 'Salafudin, S.Pd.I.' },
  { username: 'aenur.mulia', password: DEFAULT_ADMIN_PASSWORD, name: 'Aenur Hakim Mulia, S.Kom.' },
  { username: 'farrel.zaidan', password: DEFAULT_ADMIN_PASSWORD, name: 'Farrel Az Zaidan, S.Sos' },
]

/** Display list for the "Guru Pengampu" dropdown on the attendance form. */
export const GURU_PENGAMPU = REAL_ADMINS.map((a) => a.name)
