import { Clock } from 'lucide-react'
import { displayPhone } from '../../utils/lead.js'

function fmtWait(minutes) {
  if (minutes < 60) return `${minutes}min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}min` : `${h}h`
}

export function NoReplyTable({ data = [], onLeadClick }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <p className="font-display text-white text-base tracking-wider">AGUARDANDO RESPOSTA</p>
        <span className="font-mono text-xs text-muted">{data.length} leads</span>
      </div>
      {data.length === 0 ? (
        <p className="text-muted text-sm text-center py-6">Nenhum lead aguardando</p>
      ) : (
        <div className="space-y-2">
          {data.map((lead) => (
            <button
              key={lead.id}
              onClick={() => onLeadClick?.(lead)}
              className="w-full flex items-center justify-between p-3 bg-surface-2 border border-border rounded-xl hover:border-primary/30 transition-colors text-left"
            >
              <div className="min-w-0">
                <p className="text-sm text-white font-medium truncate">{lead.name}</p>
                {displayPhone(lead)
                  ? <p className="text-xs text-muted font-mono">+{displayPhone(lead)}</p>
                  : <p className="text-xs text-muted/50 italic">identificando...</p>
                }
              </div>
              <div className="flex items-center gap-1.5 text-secondary shrink-0 ml-3">
                <Clock size={12} />
                <span className="text-xs font-mono">{fmtWait(lead.waitMinutes)}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
