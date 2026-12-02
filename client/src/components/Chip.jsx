import './Chip.css'

// a chip for filters skills and fit reasons and a missing skill is dashed not just coloured
export function Chip({ state = 'default', onClick, children, ...rest }) {
  const className = `chip chip--${state}`
  if (onClick) {
    return (
      <button type="button" className={`${className} chip--button`} onClick={onClick} {...rest}>
        {children}
      </button>
    )
  }
  return (
    <span className={className} {...rest}>
      {children}
    </span>
  )
}
