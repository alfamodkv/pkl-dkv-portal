import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Menu,
  X,
  LayoutDashboard,
  Info,
  ClipboardList,
  UploadCloud,
  CalendarCheck,
  HelpCircle,
  LogOut,
  ChevronDown,
  Trophy,
  Images,
  Crown,
  ShieldCheck,
  KeyRound,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { initials } from '@/lib/utils'
import { NotificationCenter } from '@/components/shared/NotificationCenter'
import { ChangePasswordDialog } from '@/components/shared/ChangePasswordDialog'

const NAV_ITEMS = [
  { to: '/about', label: 'Tentang PKL', icon: Info },
  { to: '/assignments', label: 'Tugas', icon: ClipboardList },
  { to: '/upload', label: 'Upload', icon: UploadCloud },
  { to: '/attendance', label: 'Presensi', icon: CalendarCheck },
  { to: '/faq', label: 'FAQ', icon: HelpCircle },
]

const COMMUNITY_ITEMS = [
  { to: '/portfolio', label: 'Portofolio Saya', icon: Images },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/hall-of-fame', label: 'Hall of Fame', icon: Crown },
]

export function Navbar() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled ? 'py-3' : 'py-5'
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={cn(
            'flex items-center justify-between rounded-2xl border px-4 py-2.5 transition-all duration-300',
            scrolled ? 'glass-strong border-white/10 shadow-xl' : 'border-transparent'
          )}
        >
          <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2.5" data-cursor-pointer>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-secondary to-accent font-display text-sm font-bold text-black">
              DK
            </div>
            <div className="hidden flex-col leading-tight sm:flex">
              <span className="font-display text-sm font-semibold text-white">PKL DKV Portal</span>
              <span className="text-[10px] text-white/40">SMK Al Falah Moga</span>
            </div>
          </Link>

          {user && (
            <nav className="hidden items-center gap-1 lg:flex">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'focus-ring rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
                      isActive ? 'bg-white/10 text-white' : 'text-white/55 hover:text-white'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <DropdownMenu>
                <DropdownMenuTrigger className="focus-ring flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium text-white/55 transition-colors hover:text-white">
                  Komunitas <ChevronDown className="h-3.5 w-3.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {COMMUNITY_ITEMS.map((item) => (
                    <DropdownMenuItem key={item.to} asChild>
                      <Link to={item.to} className="flex items-center gap-2">
                        <item.icon className="h-4 w-4 text-white/50" />
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              {user.role === 'admin' && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    cn(
                      'focus-ring flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
                      isActive ? 'bg-white/10 text-white' : 'text-white/55 hover:text-white'
                    )
                  }
                >
                  <ShieldCheck className="h-4 w-4" /> Admin
                </NavLink>
              )}
            </nav>
          )}

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <NotificationCenter />
                <DropdownMenu>
                  <DropdownMenuTrigger className="focus-ring flex items-center gap-2 rounded-full border border-white/10 py-1 pl-1 pr-3 transition-colors hover:bg-white/5" data-cursor-pointer>
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="text-[11px]">{initials(user.name)}</AvatarFallback>
                    </Avatar>
                    <span className="hidden max-w-[120px] truncate text-sm text-white/80 sm:block">
                      {user.name.split(' ')[0]}
                    </span>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link to="/dashboard" className="flex items-center gap-2">
                        <LayoutDashboard className="h-4 w-4 text-white/50" /> Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setPasswordDialogOpen(true)} className="flex items-center gap-2">
                      <KeyRound className="h-4 w-4 text-white/50" /> Ganti Password
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2 text-red-400 focus:bg-red-500/10 focus:text-red-300">
                      <LogOut className="h-4 w-4" /> Keluar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <button
                  className="focus-ring rounded-full p-2 text-white/70 hover:bg-white/10 lg:hidden"
                  onClick={() => setMobileOpen((o) => !o)}
                  aria-label="Buka menu"
                >
                  {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="focus-ring rounded-full bg-gradient-to-r from-primary to-secondary px-5 py-2 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
                data-cursor-pointer
              >
                Masuk
              </Link>
            )}
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && user && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="glass-strong mt-2 overflow-hidden rounded-2xl border border-white/10 lg:hidden"
            >
              <nav className="flex flex-col gap-1 p-3">
                {[...NAV_ITEMS, ...COMMUNITY_ITEMS].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                        isActive ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'
                      )
                    }
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                ))}
                {user.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/60 hover:bg-white/5 hover:text-white"
                  >
                    <ShieldCheck className="h-4 w-4" /> Admin
                  </NavLink>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ChangePasswordDialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen} />
    </header>
  )
}
