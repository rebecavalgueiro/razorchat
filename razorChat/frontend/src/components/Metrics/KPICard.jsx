export function KPICard({ label, value, sub, color = 'primary', icon: Icon }) {
  const colorMap = {
    primary: { text: 'text-primary', border: 'border-primary/20', bg: 'bg-primary/5', top: 'bg-primary' },
    success: { text: 'text-success', border: 'border-success/20', bg: 'bg-success/5', top: 'bg-success' },
    warning: { text: 'text-secondary', border: 'border-secondary/20', bg: 'bg-secondary/5', top: 'bg-secondary' },
    danger:  { text: 'text-danger', border: 'border-danger/20', bg: 'bg-danger/5', top: 'bg-danger' },
    muted:   { text: 'text-muted', border: 'border-border', bg: 'bg-surface-2', top: 'bg-border' },
  }
  const c = colorMap[color] || colorMap.primary

  return (
    <div className={`rounded-2xl border ${c.border} ${c.bg} overflow-hidden flex flex-col`}>
      <div className={`h-0.5 w-full ${c.top}`} />
      <div className="p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="page-label">{label}</span>
          {Icon && <Icon size={15} className={`${c.text} opacity-50`} />}
        </div>
        <p className={`text-3xl font-display font-mono text-white leading-none`}>{value ?? '—'}</p>
        {sub && <p className={`text-xs ${c.text} opacity-70`}>{sub}</p>}
      </div>
    </div>
  )
}
