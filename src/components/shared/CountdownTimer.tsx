import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const DEADLINE = new Date('2026-09-24T23:59:00+07:00')

function getTimeLeft() {
  const diff = DEADLINE.getTime() - Date.now()
  const clamped = Math.max(diff, 0)
  return {
    days: Math.floor(clamped / (1000 * 60 * 60 * 24)),
    hours: Math.floor((clamped / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((clamped / (1000 * 60)) % 60),
    seconds: Math.floor((clamped / 1000) % 60),
    done: diff <= 0,
  }
}

function Digit({ value, label }: { value: number; label: string }) {
  const padded = String(value).padStart(2, '0')
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="glass relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-white/10 sm:h-20 sm:w-20">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={padded}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="font-mono text-2xl font-bold text-white sm:text-3xl"
          >
            {padded}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="text-[10px] font-medium uppercase tracking-widest text-white/40 sm:text-xs">
        {label}
      </span>
    </div>
  )
}

export function CountdownTimer() {
  const [time, setTime] = useState(getTimeLeft())

  useEffect(() => {
    const id = setInterval(() => setTime(getTimeLeft()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2 rounded-full border border-border bg-white/[0.03] px-4 py-1.5 text-xs text-white/60">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
        </span>
        Deadline Batch 1 · Kamis, 24 September 2026 · 23:59 WIB
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <Digit value={time.days} label="Hari" />
        <span className="pb-6 text-2xl text-white/20">:</span>
        <Digit value={time.hours} label="Jam" />
        <span className="pb-6 text-2xl text-white/20">:</span>
        <Digit value={time.minutes} label="Menit" />
        <span className="pb-6 text-2xl text-white/20">:</span>
        <Digit value={time.seconds} label="Detik" />
      </div>
    </div>
  )
}
