import confetti from 'canvas-confetti'

export function fireSuccessConfetti() {
  const colors = ['#5B8CFF', '#7DD3FC', '#A855F7', '#ffffff']
  const duration = 2200
  const end = Date.now() + duration

  confetti({
    particleCount: 120,
    spread: 100,
    origin: { y: 0.6 },
    colors,
    startVelocity: 45,
    scalar: 1.1,
  })
  ;(function frame() {
    confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0 }, colors })
    confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1 }, colors })
    if (Date.now() < end) requestAnimationFrame(frame)
  })()
}
