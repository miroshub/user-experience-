import { useId } from 'react'
import './TextField.css'

// a text field sized and coloured to match the button
export function TextField({ label, hint, ...inputProps }) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  return (
    <div className="text-field">
      <label className="text-field__label" htmlFor={id}>
        {label}
      </label>
      <input className="text-field__input" id={id} aria-describedby={hintId} {...inputProps} />
      {hint && (
        <p className="text-field__hint" id={hintId}>
          {hint}
        </p>
      )}
    </div>
  )
}
