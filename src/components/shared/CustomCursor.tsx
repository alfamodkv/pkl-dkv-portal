import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

export function CustomCursor() {
  const [isPointer, setIsPointer] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [isTouch, setIsTouch] = useState(false)
  const cursorX = useMotionValue(-100)
  const cursorY = useMotionValue(-100)
  const springConfig = { damping: 28, stiffness: 320, mass: 0.4 }
  const x = useSpring(cursorX, springConfig)
  const y = useSpring(cursorY, springConfig)
  const dotX = useSpring(cursorX, { damping: 40, stiffness: 900 })
  const dotY = useSpring(cursorY, { damping: 40, stiffness: 900 })
  const raf = useRef<number | null>(null)

  useEffect(() => {
    const touch = window.matchMedia('(pointer: coarse)').matches
    setIsTouch(touch)
    if (touch) return

    const move = (e: MouseEvent) => {
      if (raf.current) cancelAnimationFrame(raf.current)
      raf.current = requestAnimationFrame(() => {
        cursorX.set(e.clientX)
        cursorY.set(e.clientY)
      })
      setIsVisible(true)
      const target = e.target as HTMLElement
      setIsPointer(!!target.closest('a, button, [role="button"], input, select, textarea, [data-cursor-pointer]'))
    }
    const leave = () => setIsVisible(false)

    window.addEventListener('mousemove', move)
    document.addEventListener('mouseleave', leave)
    return () => {
      window.removeEventListener('mousemove', move)
      document.removeEventListener('mouseleave', leave)
      if (raf.current) cancelAnimationFrame(raf.current)
    }
  }, [cursorX, cursorY])

  if (isTouch) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] hidden md:block">
      <motion.div
        className="fixed left-0 top-0 rounded-full border border-primary/50 mix-blend-difference"
        style={{
          x,
          y,
          translateX: '-50%',
          translateY: '-50%',
          width: isPointer ? 52 : 32,
          height: isPointer ? 52 : 32,
          opacity: isVisible ? 1 : 0,
        }}
        transition={{ width: { duration: 0.25 }, height: { duration: 0.25 } }}
      />
      <motion.div
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-primary"
        style={{
          x: dotX,
          y: dotY,
          translateX: '-50%',
          translateY: '-50%',
          opacity: isVisible ? 1 : 0,
        }}
      />
    </div>
  )
}
