import { useEffect, useRef } from 'react'

export default function DecorativeCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: -1000, y: -1000 }
    let particles = []
    let frameId
    let previousFrame = 0
    let width = 0
    let height = 0

    function resizeCanvas() {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)

      const count = Math.min(48, Math.max(12, Math.floor((width * height) / 30000)))
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.018 + 0.012,
        drift: Math.random() * 0.35 + 0.1,
        phase: Math.random() * Math.PI * 2,
        flake: Math.random() > 0.65,
      }))
      draw()
    }

    function draw(timestamp = 0) {
      context.clearRect(0, 0, width, height)
      const delta = Math.max(0, Math.min(timestamp - previousFrame, 40))
      previousFrame = timestamp

      particles.forEach((particle) => {
        if (!motionPreference.matches) {
          particle.y += particle.speed * delta
          particle.phase += 0.0007 * delta
          particle.x += Math.sin(particle.phase) * particle.drift

          const dx = particle.x - pointer.x
          const dy = particle.y - pointer.y
          const distance = Math.hypot(dx, dy)
          if (distance > 0 && distance < 110) {
            particle.x += (dx / distance) * 0.8
            particle.y += (dy / distance) * 0.25
          }
          if (particle.y > height + 8) {
            particle.y = -8
            particle.x = Math.random() * width
          }
          if (particle.x < -8) particle.x = width + 8
          if (particle.x > width + 8) particle.x = -8
        }

        if (particle.flake) {
          context.save()
          context.translate(particle.x, particle.y)
          context.rotate(particle.phase)
          context.strokeStyle = 'rgba(126, 160, 194, 0.24)'
          context.lineWidth = 0.8
          for (let arm = 0; arm < 3; arm += 1) {
            context.rotate(Math.PI / 3)
            context.beginPath()
            context.moveTo(0, -particle.size * 2)
            context.lineTo(0, particle.size * 2)
            context.stroke()
          }
          context.restore()
        } else {
          context.beginPath()
          context.fillStyle = 'rgba(126, 160, 194, 0.32)'
          context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
          context.fill()
        }
      })

      if (!motionPreference.matches && !document.hidden) {
        frameId = window.requestAnimationFrame(draw)
      }
    }

    function handlePointerMove(event) {
      pointer.x = event.clientX
      pointer.y = event.clientY
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        window.cancelAnimationFrame(frameId)
      } else if (!motionPreference.matches) {
        previousFrame = 0
        frameId = window.requestAnimationFrame(draw)
      }
    }

    resizeCanvas()
    if (!motionPreference.matches) {
      frameId = window.requestAnimationFrame(draw)
    }
    window.addEventListener('resize', resizeCanvas, { passive: true })
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return <canvas aria-hidden="true" className="nexora-particle-canvas" ref={canvasRef} />
}
