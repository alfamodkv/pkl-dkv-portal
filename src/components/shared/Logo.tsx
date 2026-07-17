import { cn } from '@/lib/utils'

/** Brand mark — a 4-point "spark" cut out of a gradient badge, representing creative work
 *  (DKV) produced during the internship (PKL). Mirrors public/favicon.svg exactly, so the
 *  browser tab icon and the in-app logo are always the same mark. */
export function Logo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-secondary to-accent',
        className
      )}
    >
      <svg viewBox="0 0 24 24" className="h-[60%] w-[60%]">
        <path
          d="M12 4.2 L13.7 10.3 L19.8 12 L13.7 13.7 L12 19.8 L10.3 13.7 L4.2 12 L10.3 10.3 Z"
          fill="#050505"
        />
      </svg>
    </div>
  )
}
