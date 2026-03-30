import { Smartphone, Trash2, QrCode, RefreshCw, Zap } from 'lucide-react'
import { Badge } from '../ui/Badge.jsx'

function statusInfo(status) {
  switch (status) {
    case 'connected':
      return { variant: 'success', label: 'Conectado', dot: true }
    case 'qr_pending':
      return { variant: 'warning', label: 'Aguardando QR', dot: true }
    default:
      return { variant: 'danger', label: 'Desconectado', dot: false }
  }
}

export function ConnectionCard({ connection, onShowQR, onDelete, onReconnect }) {
  const s = statusInfo(connection.status)

  return (
    <div className="card hover:border-border/80 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5
            ${connection.status === 'connected' ? 'bg-success/10 border border-success/20' : 'bg-surface-2 border border-border'}`}>
            <Smartphone size={18} className={connection.status === 'connected' ? 'text-success' : 'text-muted'} />
          </div>
          <div className="min-w-0">
            <p className="font-display text-white text-base truncate">{connection.name}</p>
            {connection.phone && (
              <p className="font-mono text-xs text-muted mt-0.5">+{connection.phone}</p>
            )}
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <Badge variant={s.variant} dot={s.dot}>{s.label}</Badge>
              {connection.rulesCount > 0 && (
                <Badge variant="default">
                  <Zap size={10} />
                  {connection.rulesCount} {connection.rulesCount === 1 ? 'regra' : 'regras'}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {connection.status === 'disconnected' && (
            <button
              onClick={() => onReconnect?.(connection)}
              className="p-2 text-muted hover:text-secondary hover:bg-secondary/10 rounded-lg transition-colors"
              title="Reconectar"
            >
              <RefreshCw size={15} />
            </button>
          )}
          {(connection.status === 'qr_pending' || connection.status === 'disconnected') && (
            <button
              onClick={() => onShowQR?.(connection)}
              className="p-2 text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
              title="Ver QR Code"
            >
              <QrCode size={15} />
            </button>
          )}
          {connection.status === 'connected' && (
            <button
              onClick={() => onShowQR?.(connection)}
              className="p-2 text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
              title="Ver QR Code"
            >
              <QrCode size={15} />
            </button>
          )}
          <button
            onClick={() => onDelete?.(connection)}
            className="p-2 text-muted hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
            title="Remover conexão"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
