import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/sonner'
import { CustomCursor } from '@/components/shared/CustomCursor'
import { ScrollProgress } from '@/components/shared/ScrollProgress'
import { Loader } from '@/components/shared/Loader'
import { ProtectedRoute } from '@/components/shared/ProtectedRoute'
import { Layout } from '@/components/shared/Layout'
import { useAuthStore } from '@/store/authStore'
import { useDataStore } from '@/store/dataStore'
import { useStudentsStore } from '@/store/studentsStore'

import Landing from '@/pages/Landing'
import Login from '@/pages/Login'
import About from '@/pages/About'
import Assignments from '@/pages/Assignments'
import Upload from '@/pages/Upload'
import Dashboard from '@/pages/Dashboard'
import Attendance from '@/pages/Attendance'
import Faq from '@/pages/Faq'
import Portfolio from '@/pages/Portfolio'
import Leaderboard from '@/pages/Leaderboard'
import HallOfFame from '@/pages/HallOfFame'
import NotFound from '@/pages/NotFound'

// Admin section (charts, export libs, scoring tools) is only ever loaded by teachers,
// so it's code-split out of the bundle every student downloads on first visit.
const AdminOverview = lazy(() => import('@/pages/admin/AdminOverview'))
const AdminSubmissions = lazy(() => import('@/pages/admin/AdminSubmissions'))
const AdminStudents = lazy(() => import('@/pages/admin/AdminStudents'))
const AdminHallOfFame = lazy(() => import('@/pages/admin/AdminHallOfFame'))
const AdminAttendance = lazy(() => import('@/pages/admin/AdminAttendance'))
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })))

function AdminFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-primary" />
    </div>
  )
}

function App() {
  const init = useAuthStore((s) => s.init)
  const user = useAuthStore((s) => s.user)
  const fetchAllData = useDataStore((s) => s.fetchAll)
  const fetchStudents = useStudentsStore((s) => s.fetchStudents)

  useEffect(() => {
    init()
  }, [init])

  useEffect(() => {
    if (user) {
      fetchAllData()
      fetchStudents()
    }
  }, [user, fetchAllData, fetchStudents])

  return (
    <TooltipProvider delayDuration={150}>
      <BrowserRouter>
        <Loader />
        <CustomCursor />
        <ScrollProgress />
        <Toaster />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          <Route path="/about" element={<ProtectedRoute><Layout><About /></Layout></ProtectedRoute>} />
          <Route path="/assignments" element={<ProtectedRoute><Layout><Assignments /></Layout></ProtectedRoute>} />
          <Route path="/upload" element={<ProtectedRoute><Layout><Upload /></Layout></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute><Layout><Attendance /></Layout></ProtectedRoute>} />
          <Route path="/faq" element={<ProtectedRoute><Layout><Faq /></Layout></ProtectedRoute>} />
          <Route path="/portfolio" element={<ProtectedRoute><Layout><Portfolio /></Layout></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><Layout><Leaderboard /></Layout></ProtectedRoute>} />
          <Route path="/hall-of-fame" element={<ProtectedRoute><Layout><HallOfFame /></Layout></ProtectedRoute>} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <Suspense fallback={<AdminFallback />}>
                  <AdminLayout />
                </Suspense>
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="submissions" element={<AdminSubmissions />} />
            <Route path="students" element={<AdminStudents />} />
            <Route path="attendance" element={<AdminAttendance />} />
            <Route path="hall-of-fame" element={<AdminHallOfFame />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  )
}

export default App
