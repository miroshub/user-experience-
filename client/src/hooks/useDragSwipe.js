import { useRef, useState } from 'react'

const THRESHOLD = 120 // a shorter drag springs back
const HINT_AT = 40 // when interested or skip starts to show

// drag works with a mouse finger or pen and the buttons and keys do the same
export function useDragSwipe({ onLeft, onRight, enabled = true }) {
  const [dx, setDx] = useState(0)
  const startX = useRef(null)
  const moved = useRef(0)

  function down(event) {
    if (!enabled || event.button > 0) return
    // links and buttons inside the card still work
    if (event.target.closest('a, button, input, textarea, select')) return
    startX.current = event.clientX
    moved.current = 0
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  function move(event) {
    if (startX.current === null) return
    moved.current = event.clientX - startX.current
    setDx(moved.current)
  }

  function end() {
    if (startX.current === null) return
    const distance = moved.current
    startX.current = null
    moved.current = 0
    setDx(0)
    if (distance > THRESHOLD) onRight()
    else if (distance < -THRESHOLD) onLeft()
  }

  const direction = dx > HINT_AT ? 'yes' : dx < -HINT_AT ? 'no' : undefined

  return {
    onPointerDown: down,
    onPointerMove: move,
    onPointerUp: end,
    onPointerCancel: end,
    'data-drag': direction,
    style: dx ? { transform: `translateX(${dx}px) rotate(${dx / 20}deg)`, transition: 'none' } : undefined,
  }
}
