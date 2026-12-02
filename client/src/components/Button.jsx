import './Button.css'

// primary for the main action secondary for the other one and ghost for links
export function Button({ variant = 'primary', size = 'md', fullWidth = false, type = 'button', className, children, ...rest }) {
  const classes = ['button', `button--${variant}`, `button--${size}`]
  if (fullWidth) classes.push('button--full')
  if (className) classes.push(className)
  return (
    <button type={type} className={classes.join(' ')} {...rest}>
      {children}
    </button>
  )
}
