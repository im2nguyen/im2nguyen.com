'use client'

import { useEffect, useRef } from 'react'
import { createWatercolor } from '../lib/watercolor'

const INTERACTIVE = 'a, button, input, textarea, select, summary, label, video'

/** Where the first wash lands: the empty margin beside the text, or the top right corner on narrow screens. */
function openingSpot(canvas, right) {
  const { clientWidth: width, clientHeight: height } = canvas
  const margin = width - right
  return margin > 220
    ? [right + margin * .55, height * .36, Math.min(150, margin * .34)]
    : [width - 30, 50, 75]
}

function start(canvas) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const touch = window.matchMedia('(pointer: coarse)').matches
  const root = document.documentElement
  const isDark = () => root.dataset.theme === 'dark'
  const paint = createWatercolor(canvas, { maxScale: touch ? 1 : 1.5, dark: isDark() })
  if (!paint) return () => {}

  const controller = new AbortController()
  const { signal } = controller
  const opening = () => openingSpot(canvas, document.querySelector('.site-shell').getBoundingClientRect().right)
  const renderStill = () => {
    const [x, y, size] = opening()
    paint.still([[x, y, size], [x + size * .7, y + size * 1.1, size * .5]])
  }

  const themes = new MutationObserver(() => paint.setDark(isDark()))
  themes.observe(root, { attributeFilter: ['data-theme'] })

  let resizeTimer
  let seen = [canvas.clientWidth, canvas.clientHeight]
  const resizes = new ResizeObserver(() => {
    if (canvas.clientWidth === seen[0] && canvas.clientHeight === seen[1]) return
    seen = [canvas.clientWidth, canvas.clientHeight]
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      last = null
      paint.resize()
      if (reduced) renderStill()
    }, 120)
  })
  resizes.observe(canvas)

  let last = null
  let openingTimer
  if (reduced) renderStill()
  else {
    openingTimer = setTimeout(() => paint.bloom(...opening()), 350)

    window.addEventListener('pointermove', event => {
      // A finger is scrolling, not painting. Taps still bloom.
      if (event.pointerType === 'touch') return
      const { clientX: x, clientY: y } = event
      if (last && Math.hypot(x - last[0], y - last[1]) < 4) return
      if (last) paint.stroke(...last, x, y)
      last = [x, y]
    }, { signal, passive: true })
    root.addEventListener('pointerleave', () => { last = null }, { signal })

    window.addEventListener('click', event => {
      // detail is 0 when the click came from the keyboard.
      if (!event.detail || event.target.closest?.(INTERACTIVE)) return
      if (!window.getSelection()?.isCollapsed) return
      paint.bloom(event.clientX, event.clientY, (touch ? 55 : 80) + Math.random() * 30)
    }, { signal })
  }

  return () => {
    controller.abort()
    themes.disconnect()
    resizes.disconnect()
    clearTimeout(resizeTimer)
    clearTimeout(openingTimer)
    paint.destroy()
  }
}

/** Watercolor behind the page: the cursor leaves a wake of paint, and a click drops a bloom. */
export function WatercolorWake() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let stop = start(canvas)
    const restart = () => { stop(); stop = start(canvas) }
    const lost = event => { event.preventDefault(); stop(); stop = () => {} }
    motion.addEventListener('change', restart)
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restart)
    return () => {
      motion.removeEventListener('change', restart)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restart)
      stop()
    }
  }, [])

  return <canvas ref={canvasRef} className="watercolor-wake" aria-hidden="true" />
}
