import { initials } from '../services/format'
import './Avatar.css'

// companies are square and people are round and the colour comes from the id so it never changes
const TONES = ['ink', 'info', 'pending', 'brand']

function toneFor(id = '') {
  let sum = 0
  for (const char of String(id)) sum += char.charCodeAt(0)
  return TONES[sum % TONES.length]
}

export function Avatar({ name, id, role, size = 40 }) {
  const shape = role === 'company' ? 'square' : 'round'
  return (
    <span
      className={`avatar avatar--${shape} avatar--${toneFor(id || name)}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  )
}
