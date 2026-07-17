import { Bell, CheckCheck, Sparkles, RotateCcw, XCircle, Trophy, CalendarClock } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuthStore } from '@/store/authStore'
import { useDataStore } from '@/store/dataStore'
import { cn } from '@/lib/utils'

const ICONS: Record<string, typeof Bell> = {
  received: Sparkles,
  revision: RotateCcw,
  approved: CheckCheck,
  score: Trophy,
  deadline: CalendarClock,
  rejected: XCircle,
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'baru saja'
  if (mins < 60) return `${mins} menit lalu`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} jam lalu`
  const days = Math.floor(hours / 24)
  return `${days} hari lalu`
}

export function NotificationCenter() {
  const user = useAuthStore((s) => s.user)
  const notifications = useDataStore((s) => s.notifications)
  const markRead = useDataStore((s) => s.markNotificationRead)
  const markAllRead = useDataStore((s) => s.markAllNotificationsRead)

  if (!user) return null

  const mine = notifications
    .filter((n) => user.role === 'admin' || n.studentId === user.studentId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 12)
  const unread = mine.filter((n) => !n.read).length

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="focus-ring relative rounded-full p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white" data-cursor-pointer>
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-2 py-1">
          <DropdownMenuLabel className="px-0">Notifikasi</DropdownMenuLabel>
          {unread > 0 && user.studentId && (
            <button
              onClick={() => markAllRead(user.studentId!)}
              className="text-xs text-primary hover:underline"
            >
              Tandai semua dibaca
            </button>
          )}
        </div>
        <DropdownMenuSeparator />
        <div className="max-h-96 overflow-y-auto">
          {mine.length === 0 && (
            <div className="flex flex-col items-center gap-2 px-2.5 py-8 text-center">
              <Bell className="h-6 w-6 text-white/20" />
              <p className="text-sm text-white/40">Belum ada notifikasi saat ini.</p>
            </div>
          )}
          {mine.map((n) => {
            const Icon = ICONS[n.type] ?? Bell
            return (
              <DropdownMenuItem
                key={n.id}
                onClick={() => markRead(n.id)}
                className={cn('flex items-start gap-3 py-2.5', !n.read && 'bg-primary/5')}
              >
                <div className={cn('mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg', !n.read ? 'bg-primary/15 text-primary' : 'bg-white/5 text-white/40')}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="flex-1 space-y-0.5">
                  <p className={cn('text-sm', !n.read ? 'font-medium text-white' : 'text-white/70')}>{n.title}</p>
                  <p className="text-xs leading-snug text-white/45">{n.message}</p>
                  <p className="text-[10px] text-white/30">{timeAgo(n.createdAt)}</p>
                </div>
                {!n.read && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}
              </DropdownMenuItem>
            )
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
