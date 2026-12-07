import React, { useEffect, useRef } from 'react'
import './CursorTrail.css'

// Renders a small trail of glowing "leaf" dots that follow the mouse cursor.
const CursorTrail: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const dotsRef = useRef<HTMLDivElement[]>([])
  const pos = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const DOT_COUNT = 6
    dotsRef.current = []
    container.innerHTML = ''
    for (let i = 0; i < DOT_COUNT; i++) {
      const dot = document.createElement('div')
      dot.className = 'cursor-dot'
      dot.style.opacity = `${1 - i / DOT_COUNT}`
      dot.style.background = i % 2 === 0 ? 'radial-gradient(circle, #6FCF7C, #1B4D3E)' : 'radial-gradient(circle, #F2B705, #e08e00)'
      dot.style.borderRadius = '50%'
      container.appendChild(dot)
      dotsRef.current.push(dot)
    }

    const positions = Array.from({ length: DOT_COUNT }, () => ({ x: 0, y: 0 }))

    const handleMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('mousemove', handleMove)

    let raf: number
    const animate = () => {
      positions[0].x += (pos.current.x - positions[0].x) * 0.35
      positions[0].y += (pos.current.y - positions[0].y) * 0.35
      for (let i = 1; i < DOT_COUNT; i++) {
        positions[i].x += (positions[i - 1].x - positions[i].x) * 0.35
        positions[i].y += (positions[i - 1].y - positions[i].y) * 0.35
      }
      dotsRef.current.forEach((dot, i) => {
        const scale = 1 - i * 0.12
        dot.style.transform = `translate(${positions[i].x}px, ${positions[i].y}px) translate(-50%, -50%) scale(${scale})`
      })
      raf = requestAnimationFrame(animate)
    }
    raf = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('mousemove', handleMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return <div ref={containerRef} className="cursor-trail-root" />
}

export default CursorTrail
