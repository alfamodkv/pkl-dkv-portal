import { useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Users,
  FileStack,
  CheckCircle2,
  Clock,
  Star,
  TrendingUp,
  Award,
  Percent,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useDataStore } from '@/store/dataStore'
import { useStudentsStore } from '@/store/studentsStore'
import { ASSIGNMENTS, MIN_ASSIGNMENTS_REQUIRED } from '@/data/assignments'

const COLORS = ['#5B8CFF', '#7DD3FC', '#A855F7', '#34d399', '#fbbf24', '#f87171', '#818cf8', '#f472b6', '#38bdf8']

function StatCard({ icon: Icon, label, value, hint }: { icon: typeof Users; label: string; value: string | number; hint?: string }) {
  return (
    <Card>
      <CardContent className="p-6">
        <Icon className="h-4 w-4 text-primary" />
        <p className="mt-3 font-display text-2xl font-bold text-white">{value}</p>
        <p className="mt-1 text-xs text-white/45">{label}</p>
        {hint && <p className="mt-0.5 text-[11px] text-white/30">{hint}</p>}
      </CardContent>
    </Card>
  )
}

export default function AdminOverview() {
  const submissions = useDataStore((s) => s.submissions)
  const students = useStudentsStore((s) => s.students)
  const fetchStudents = useStudentsStore((s) => s.fetchStudents)

  useEffect(() => {
    fetchStudents()
  }, [fetchStudents])

  const stats = useMemo(() => {
    const approved = submissions.filter((s) => s.status === 'approved')
    const perStudent = new Map<string, number>()
    approved.forEach((s) => perStudent.set(s.studentId, (perStudent.get(s.studentId) ?? 0) + 1))
    const completed = Array.from(perStudent.values()).filter((c) => c >= MIN_ASSIGNMENTS_REQUIRED).length
    const pending = students.length - completed
    const avgScore = approved.length
      ? Math.round(approved.reduce((sum, s) => sum + (s.finalScore ?? 0), 0) / approved.length)
      : 0

    const assignmentCounts = ASSIGNMENTS.map((a) => ({
      name: a.title.length > 14 ? a.title.slice(0, 14) + '…' : a.title,
      full: a.title,
      count: submissions.filter((s) => s.assignmentId === a.id).length,
    }))
    const popular = [...assignmentCounts].sort((a, b) => b.count - a.count)[0]

    const difficultyMap = new Map<string, number>()
    submissions.forEach((s) => {
      const a = ASSIGNMENTS.find((x) => x.id === s.assignmentId)
      if (!a) return
      difficultyMap.set(a.difficulty, (difficultyMap.get(a.difficulty) ?? 0) + 1)
    })
    const difficultyData = Array.from(difficultyMap.entries()).map(([name, value]) => ({ name, value }))

    const timelineMap = new Map<string, number>()
    submissions.forEach((s) => {
      const d = new Date(s.submittedAt)
      const key = `${d.toLocaleString('id-ID', { month: 'short' })}`
      timelineMap.set(key, (timelineMap.get(key) ?? 0) + 1)
    })
    const timelineData = Array.from(timelineMap.entries()).map(([name, value]) => ({ name, value }))

    const topPerformer = students.map((student) => {
      const mine = approved.filter((s) => s.studentId === student.id)
      const avg = mine.length ? mine.reduce((sum, s) => sum + (s.finalScore ?? 0), 0) / mine.length : 0
      return { student, avg, count: mine.length }
    })
      .filter((x) => x.count > 0)
      .sort((a, b) => b.avg - a.avg)[0]

    const completionPct = students.length ? Math.round((completed / students.length) * 100) : 0

    return {
      totalStudents: students.length,
      totalSubmitted: submissions.length,
      completed,
      pending,
      avgScore,
      assignmentCounts,
      popular,
      difficultyData,
      timelineData,
      topPerformer,
      completionPct,
    }
  }, [submissions, students])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-white">Admin Analytics</h1>
        <p className="mt-1 text-sm text-white/50">Ringkasan performa dan progres seluruh siswa PKL DKV.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard icon={Users} label="Total Siswa" value={stats.totalStudents} />
        <StatCard icon={FileStack} label="Tugas Terkumpul" value={stats.totalSubmitted} />
        <StatCard icon={CheckCircle2} label="Siswa Selesai" value={stats.completed} hint={`dari ${stats.totalStudents} siswa`} />
        <StatCard icon={Clock} label="Siswa Belum Selesai" value={stats.pending} />
        <StatCard icon={Star} label="Rata-rata Skor" value={stats.avgScore || '–'} />
        <StatCard icon={TrendingUp} label="Tugas Terpopuler" value={stats.popular?.full ?? '–'} />
        <StatCard icon={Percent} label="Rata-rata Kelulusan" value={`${stats.completionPct}%`} />
        <StatCard icon={Award} label="Top Performer" value={stats.topPerformer?.student.name.split(' ')[0] ?? '–'} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Distribusi Tugas</CardTitle>
            </CardHeader>
            <CardContent className="h-72 pl-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.assignmentCounts} margin={{ left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} interval={0} angle={-25} textAnchor="end" height={60} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: '#111', border: '1px solid #222', borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {stats.assignmentCounts.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.05 }}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Distribusi Kesulitan</CardTitle>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.difficultyData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                    {stats.difficultyData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#111', border: '1px solid #222', borderRadius: 12, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Timeline Submission</CardTitle>
            </CardHeader>
            <CardContent className="h-64 pl-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.timelineData} margin={{ left: -20 }}>
                  <defs>
                    <linearGradient id="timelineGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5B8CFF" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#5B8CFF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: '#111', border: '1px solid #222', borderRadius: 12, fontSize: 12 }} />
                  <Area type="monotone" dataKey="value" stroke="#5B8CFF" fill="url(#timelineGradient)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
