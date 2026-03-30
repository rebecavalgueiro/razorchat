import { CheckCircle, Clock, XCircle, Trash2 } from 'lucide-react'
import { cancelFollowUp } from '../../api/api.js'
import toast from 'react-hot-toast'

const STATUS_MAP = {
  pending:   { label: 'Pendente',  cls: 'text-secondary', icon: Clock },
  sent:      { label: 'Enviado',   cls: 'text-primary',   icon: CheckCircle },
  cancelled: { label: 'Cancelado', cls: 'text-muted',     icon: XCircle },
  failed:    { label: 'Falhou',    cls: 'text-danger',    icon: XCircle },
}

export function FollowUpList({ followUps, onCancel }) {
  const handleCancel = async (id) => {
    try {
      await cancelFollowUp(id)
      onCancel(id)
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (followUps.length === 0) {
    return <p className="text-muted text-sm text-center py-12">Nenhum follow-up encontrado</p>
  }

  return (
    <div className="space-y-2">
      {followUps.map((fu) => {
        const s = STATUS_MAP[fu.status] || STATUS_MAP.pending
        const Icon = s.icon
        return (
          <div key={fu.id} className="p-4 bg-surface border border-border rounded-xl flex items-start gap-4">
            <Icon size={16} className={`${s.cls} mt-0.5 shrink-0`} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs font-medium ${s.cls}`}>{s.label}</span>
                <span className="text-xs text-muted">·</span>
                <span className="text-xs text-muted font-medium truncate">{fu.leadName || fu.leadId}</span>
                {fu.leadPhone && <span className="text-xs text-muted font-mono hidden sm:inline">+{fu.leadPhone}</span>}
              </div>
              <p className="text-sm text-gray-300 font-mono line-clamp-2">{fu.message}</p>
              <p className="text-xs text-muted mt-1">
                {fu.status === 'sent' && fu.sentAt
                  ? `Enviado: ${new Date(fu.sentAt).toLocaleString('pt-BR')}`
                  : `Agendado: ${new Date(fu.scheduledAt).toLocaleString('pt-BR')}`
                }
              </p>
            </div>
            {fu.status === 'pending' && (
              <button onClick={() => handleCancel(fu.id)} className="text-muted hover:text-danger transition-colors shrink-0 mt-0.5">
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}
