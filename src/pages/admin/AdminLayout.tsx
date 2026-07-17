import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, FileStack, Users, Crown, LogOut, ShieldCheck, CalendarCheck, KeyRound } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MeshBackground } from '@/components/shared/MeshBackground'
import { PageTransition } from '@/components/shared/PageTransition'
import { NotificationCenter } from '@/components/shared/NotificationCenter'
import { ChangePasswordDialog } from '@/components/shared/ChangePasswordDialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useAuthStore } from '@/store/authStore'
import { initials } from '@/lib/utils'

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/submissions', label: 'Submissions', icon: FileStack, end: false },
  { to: '/admin/students', label: 'Siswa', icon: Users, end: false },
  { to: '/admin/attendance', label: 'Presensi', icon: CalendarCheck, end: false },
  { to: '/admin/hall-of-fame', label: 'Hall of Fame', icon: Crown, end: false },
]

export function AdminLayout() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false)

  return (
    <div className="relative min-h-screen">
      <MeshBackground variant="subtle" />
      <div className="relative z-10 mx-auto flex max-w-[1400px] gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="glass sticky top-6 flex h-[calc(100vh-3rem)] flex-col rounded-3xl border border-border p-5">
            <Link to="/admin" className="mb-8 flex items-center gap-2.5 px-1">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-secondary to-accent font-display text-sm font-bold text-black">
                DK
              </div>
              <div className="leading-tight">
                <p className="font-display text-sm font-semibold text-white">Admin Panel</p>
                <p className="text-[10px] text-white/40">PKL DKV Portal</p>
              </div>
            </Link>
            <nav className="flex flex-1 flex-col gap-1">
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'focus-ring flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                      isActive ? 'bg-gradient-to-r from-primary/20 to-accent/10 text-white' : 'text-white/50 hover:bg-white/5 hover:text-white'
                    )
                  }
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="space-y-1 border-t border-border pt-4">
              <div className="flex items-center gap-2.5 px-1 py-1.5">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">{user ? initials(user.name) : 'AD'}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-sm text-white">{user?.name}</p>
                  <p className="flex items-center gap-1 text-[10px] text-white/40">
                    <ShieldCheck className="h-2.5 w-2.5" /> Guru Pembimbing
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPasswordDialogOpen(true)}
                className="focus-ring flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-white/50 hover:bg-white/5 hover:text-white"
              >
                <KeyRound className="h-4 w-4" /> Ganti Password
              </button>
              <button
                onClick={() => {
                  logout()
                  navigate('/')
                }}
                className="focus-ring flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
              >
                <LogOut className="h-4 w-4" /> Keluar
              </button>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <p className="font-display text-lg font-semibold text-white">Admin Panel</p>
            <NotificationCenter />
          </div>
          <div className="mb-6 hidden justify-end lg:flex">
            <NotificationCenter />
          </div>
          <PageTransition>
            <Outlet />
          </PageTransition>
        </div>
      </div>

      <ChangePasswordDialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen} />
    </div>
  )
}
