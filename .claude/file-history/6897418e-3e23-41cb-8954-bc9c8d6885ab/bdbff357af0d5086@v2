import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface border border-border rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="text-muted mb-1">{label}</p>
      <p className="text-white font-bold">{payload[0].value} leads</p>
    </div>
  )
}

export function ColumnDistribution({ data = [], selectedColumn = '' }) {
  return (
    <div className="card">
      <p className="font-display font-bold text-white text-sm mb-4">Leads por coluna</p>
      {data.length === 0 ? (
        <p className="text-muted text-sm text-center py-8">Sem dados</p>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <XAxis dataKey="label" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#1f2937' }} />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {data.map((entry, i) => {
                const isSelected = selectedColumn && entry.id === selectedColumn
                const isDimmed   = selectedColumn && !isSelected
                return (
                  <Cell
                    key={i}
                    fill={entry.color || '#7c3aed'}
                    opacity={isDimmed ? 0.3 : 1}
                    stroke={isSelected ? '#fff' : 'none'}
                    strokeWidth={isSelected ? 1.5 : 0}
                  />
                )
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
