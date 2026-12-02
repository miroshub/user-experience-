import { useId, useRef } from 'react'
import { Button } from './Button'

// a choose file button with the file name and the real input is hidden but still read by screen readers
export function FilePicker({ label, accept, file, onPick, hint }) {
  const input = useRef(null)
  const id = useId()

  return (
    <div className="dialog__field">
      <label className="dialog__label" htmlFor={id}>
        {label}
      </label>
      <div className="file-picker">
        <Button variant="secondary" onClick={() => input.current.click()} aria-describedby={`${id}-name`}>
          {file ? 'Choose another file' : 'Choose file'}
        </Button>
        <span className="file-picker__name" id={`${id}-name`}>
          {file ? file.name : 'No file chosen'}
        </span>
      </div>
      {hint && <p className="file-picker__hint">{hint}</p>}
      <input
        ref={input}
        id={id}
        type="file"
        accept={accept}
        className="visually-hidden"
        tabIndex={-1}
        onChange={(event) => onPick(event.target.files[0] || null)}
      />
    </div>
  )
}
