export function Badge({ variant = 'default', children, dot = false }) {
  const variants = {
    default:  'bg-surface-2 border border-border text-gray-300',
    primary:  'bg-primary/10 border border-primary/20 text-primary',
    success:  'bg-success/10 border border-success/20 text-success',
    warning:  'bg-secondary/10 border border-secondary/20 text-secondary',
    danger:   'bg-danger/10 border border-danger/30 text-danger',
    info:     'bg-blue-500/10 border border-blue-500/20 text-blue-400',
    purple:   'bg-purple-500/10 border border-purple-500/20 text-purple-400',
  }

  const dotColors = {
    default:  'bg-gray-500',
    primary:  'bg-primary',
    success:  'bg-success',
    warning:  'bg-secondary',
    danger:   'bg-danger',
    info:     'bg-blue-400',
    purple:   'bg-purple-400',
  }

  return (
    <span className={`badge ${variants[variant] || variants.default}`}>
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${dotColors[variant] || dotColors.default} ${
            variant === 'success' ? 'animate-pulse' : ''
          }`}
        />
      )}
      {children}
    </span>
  )
}
