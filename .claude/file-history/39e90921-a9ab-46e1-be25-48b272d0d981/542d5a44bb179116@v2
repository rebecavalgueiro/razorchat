export function TagDistribution({ data = [] }) {
  const max = Math.max(...data.map((d) => d.count), 1)

  return (
    <div className="card">
      <p className="font-display font-bold text-white text-sm mb-4">Leads por etiqueta</p>
      {data.length === 0 ? (
        <p className="text-muted text-sm text-center py-8">Sem dados</p>
      ) : (
        <div className="space-y-2.5">
          {data.map((item) => (
            <div key={item.id}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium" style={{ color: item.color }}>{item.label}</span>
                <span className="text-muted">{item.count}</span>
              </div>
              <div className="h-1.5 rounded-full bg-surface-2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${(item.count / max) * 100}%`, background: item.color }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
