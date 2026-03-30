import { Copy, Trash2, Edit2, Zap } from 'lucide-react'
import { Badge } from '../ui/Badge.jsx'
import { Toggle } from '../ui/Toggle.jsx'

const TRIGGER_LABELS = {
  keyword: { label: 'Palavra-chave', variant: 'info' },
  first_message: { label: 'Primeira msg', variant: 'purple' },
  any_message: { label: 'Qualquer msg', variant: 'warning' },
  schedule: { label: 'Agendado', variant: 'default' },
  no_reply: { label: 'Sem resposta', variant: 'danger' },
}

export function RuleCard({ rule, onEdit, onToggle, onDuplicate, onDelete }) {
  const trigger = TRIGGER_LABELS[rule.trigger?.type] || { label: rule.trigger?.type, variant: 'default' }

  return (
    <div className={`card hover:border-border/80 transition-colors ${!rule.enabled ? 'opacity-60' : ''}`}>
      <div className="flex items-start gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-8 h-8 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center shrink-0">
            <Zap size={14} className="text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-display font-bold text-white text-sm truncate">{rule.name}</p>
              <Badge variant={trigger.variant}>{trigger.label}</Badge>
              {rule.conditions?.cooldownMinutes > 0 && (
                <Badge variant="default">⏱ {rule.conditions.cooldownMinutes}min</Badge>
              )}
            </div>
            {rule.trigger?.type === 'keyword' && rule.trigger.keywords?.length > 0 && (
              <p className="text-xs text-muted mt-1 truncate">
                Palavras: {rule.trigger.keywords.slice(0, 3).join(', ')}
                {rule.trigger.keywords.length > 3 && ` +${rule.trigger.keywords.length - 3}`}
              </p>
            )}
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs text-muted">
                Resposta: <span className="text-gray-400">{rule.response?.type || 'text'}</span>
              </span>
              <span className="text-muted">·</span>
              <span className="text-xs text-muted">Prioridade: {rule.priority ?? '—'}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Toggle checked={rule.enabled} onChange={() => onToggle?.(rule)} size="sm" />
          <button onClick={() => onEdit?.(rule)} className="p-1.5 text-muted hover:text-white hover:bg-surface-2 rounded-lg transition-colors">
            <Edit2 size={14} />
          </button>
          <button onClick={() => onDuplicate?.(rule)} className="p-1.5 text-muted hover:text-white hover:bg-surface-2 rounded-lg transition-colors">
            <Copy size={14} />
          </button>
          <button onClick={() => onDelete?.(rule)} className="p-1.5 text-muted hover:text-danger hover:bg-danger/10 rounded-lg transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
