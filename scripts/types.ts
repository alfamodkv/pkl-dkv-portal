export interface StudentSeed {
  username: string
  password: string
  name: string
  nis: string
  nisn: string
  gender: 'L' | 'P'
  kelas: string
  company: string
  companyCity: string
  companyAddress: string
}

export interface AdminSeed {
  username: string
  password: string
  name: string
}
