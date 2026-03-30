export function Toggle({ checked, onChange, disabled = false, size = 'md' }) {
  const sizes = {
    sm: { track: 'w-8 h-4', thumb: 'w-3 h-3', translate: 'translate-x-4' },
    md: { track: 'w-11 h-6', thumb: 'w-5 h-5', translate: 'translate-x-5' },
  }

  const s = sizes[size] || sizes.md

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange?.(!checked)}
      className={`relative inline-flex items-center ${s.track} rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/30
        ${checked ? 'bg-primary' : 'bg-surface-2 border border-border'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span
        className={`${s.thumb} bg-bg rounded-full shadow toggle-thumb absolute left-0.5
          ${checked ? s.translate : 'translate-x-0.5'}`}
      />
    </button>
  )
}
