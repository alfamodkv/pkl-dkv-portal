export type Difficulty = 'Easy' | 'Medium' | 'Medium+' | 'Hard' | 'Expert' | 'Master'

export type UserRole = 'student' | 'admin'

export interface AuthUser {
  uid: string
  username: string
  role: UserRole
  name: string
  nis?: string
  studentId?: string
}

export interface AssignmentSpec {
  id: string
  slug: string
  index: number
  title: string
  category: string
  icon: string
  image: string
  difficulty: Difficulty
  weight: number
  estimatedHours: string
  summary: string
  requirements: string[]
  deliverables: string[]
  evaluation: string[]
  btsRequired: boolean
}

export type SubmissionStatus = 'submitted' | 'in_review' | 'revision' | 'approved' | 'rejected'

export interface RubricScores {
  originality: number // 1-5
  creativity: number
  technicalExecution: number
  followingBrief: number
  detailCraftsmanship: number
  presentation: number
  behindTheScenes: number
  submissionDeadline: number
}

export interface AiRecommendation {
  estimatedScore: number
  strengths: string[]
  weaknesses: string[]
  suggestions: string[]
  generatedAt: string
}

export interface Submission {
  id: string
  studentId: string
  studentName: string
  nis: string
  assignmentId: string
  driveLink: string
  editableLink?: string
  notes?: string
  fileUrl?: string
  status: SubmissionStatus
  submittedAt: string
  rubric?: RubricScores
  difficultyBonus?: number
  bonusScore?: number
  finalScore?: number
  feedback?: string
  aiRecommendation?: AiRecommendation
  reviewedAt?: string
}

export interface Student {
  id: string
  username: string
  password?: string
  name: string
  nis: string
  className: string
  company: string
  companyCity: string
  companyAddress?: string
  supervisor?: string
  avatarSeed: string
  joinedAt: string
}

export type AttendanceStatus = 'H' | 'S' | 'I' | 'L' | 'A'

export interface AttendanceRecord {
  id: string
  studentId: string
  studentName: string
  nis: string
  tanggal: string
  hari: string
  guruPengampu: string
  mataPelajaran: string
  materi: string
  materiImagePaths: string[]
  materiFilePaths: string[]
  materiLink?: string
  tempatPkl: string
  status: AttendanceStatus
  fotoPath?: string
  pembelajaran: string
  pernyataanJujur: boolean
  createdAt: string
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  color: string
  condition: string
}

export interface Notification {
  id: string
  studentId: string
  type: 'received' | 'revision' | 'approved' | 'score' | 'deadline' | 'rejected'
  title: string
  message: string
  createdAt: string
  read: boolean
}

export interface HallOfFameEntry {
  id: string
  submissionId: string
  studentId: string
  studentName: string
  company: string
  assignmentTitle: string
  image: string
  caption: string
  featuredAt: string
}
