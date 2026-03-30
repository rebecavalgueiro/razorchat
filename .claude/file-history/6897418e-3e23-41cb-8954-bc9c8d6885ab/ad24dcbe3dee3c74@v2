import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, Loader2, Square, Clock } from 'lucide-react'
import socket from '../../socket/socket.js'
import { cancelBlast } from '../../api/api.js'
import toast from 'react-hot-toast'

export function ProgressPanel({ blastId, onDone }) {
  const [progress, setProgress] = useState({ total: 0, sent: 0, failed: 0, current: '', index: 0 })
  const [done, setDone] = useState(null)
  const [cancelled, setCancelled] = useState(false)
  const [log, setLog] = useState([])
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    if (!blastId) return

    const onProgress = (data) => {
      if (data.blastId !== blastId) return
      setProgress(data)
      setLog((prev) => [
        { phone: data.current, status: 'sent', time: new Date().toLocaleTimeString() },
        ...prev.slice(0, 49),
      ])
    }

    const onDoneEvt = (data) => {
      if (data.blastId !== blastId) return
      setDone(data.summary)
      onDone?.()
    }

    const onCancelled = (data) => {
      if (data.blastId !== blastId) return
      setCancelled(true)
    }

    socket.on('blast:progress', onProgress)
    socket.on('blast:done', onDoneEvt)
    socket.on('blast:cancelled', onCancelled)

    return () => {
      socket.off('blast:progress', onProgress)
      socket.off('blast:done', onDoneEvt)
      socket.off('blast:cancelled', onCancelled)
    }
  }, [blastId])

  const handleCancel = async () => {
    if (cancelling) return
    setCancelling(true)
    try {
      await cancelBlast(blastId)
      toast.success('Cancelamento solicitado')
    } catch (err) {
      toast.error(err.message)
      setCancelling(false)
    }
  }

  const pct = progress.total > 0 ? Math.round((progress.index / progress.total) * 100) : 0

  if (!blastId) return null

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-white text-base tracking-wider">
          {done ? 'DISPARO CONCLUÍDO' : cancelled ? 'DISPARO CANCELADO' : 'DISPARO EM ANDAMENTO'}
        </h3>
        {!done && !cancelled && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="flex items-center gap-1.5 text-xs text-danger hover:text-danger/80 transition-colors"
          >
            <Square size={12} />
            {cancelling ? 'Cancelando...' : 'Cancelar'}
          </button>
        )}
      </div>

      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted font-mono">
          <span>{progress.index} de {progress.total}</span>
          <span>{pct}%</span>
        </div>
        <div className="h-2 bg-surface-2 rounded-full overflow-hidden">
          {pct > 0 && (
            <div
              className={`h-full rounded-full transition-all duration-500 ${!done && !cancelled ? 'progress-shine' : 'bg-primary'}`}
              style={{ width: `${pct}%` }}
            />
          )}
        </div>
      </div>

      {/* Counters */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-surface-2 rounded-lg text-center">
          <p className="font-mono text-lg font-bold text-primary">{progress.sent}</p>
          <p className="page-label mt-0.5">Enviados</p>
        </div>
        <div className="p-3 bg-surface-2 rounded-lg text-center">
          <p className="font-mono text-lg font-bold text-danger">{progress.failed}</p>
          <p className="page-label mt-0.5">Falhas</p>
        </div>
        <div className="p-3 bg-surface-2 rounded-lg text-center">
          <p className="font-mono text-lg font-bold text-muted">{progress.total}</p>
          <p className="page-label mt-0.5">Total</p>
        </div>
      </div>

      {/* Current */}
      {progress.current && !done && !cancelled && (
        <div className="flex items-center gap-2 text-xs text-muted">
          <Loader2 size={12} className="animate-spin text-primary" />
          Enviando para: <span className="font-mono text-gray-300">{progress.current}</span>
        </div>
      )}

      {/* Summary */}
      {done && (
        <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg text-sm">
          <div className="flex items-center gap-2 text-primary font-medium mb-2">
            <CheckCircle size={15} />
            Concluído com sucesso
          </div>
          <div className="flex items-center gap-2 text-muted text-xs font-mono">
            <Clock size={12} />
            Duração: {Math.round((done.duration || 0) / 1000)}s
          </div>
        </div>
      )}

      {cancelled && (
        <div className="p-3 bg-danger/5 border border-danger/20 rounded-lg text-sm text-danger flex items-center gap-2">
          <XCircle size={15} />
          Disparo cancelado pelo usuário
        </div>
      )}

      {/* Log */}
      {log.length > 0 && (
        <div>
          <p className="page-label mb-2">Log de envio</p>
          <div className="bg-surface-2 rounded-lg p-3 max-h-40 overflow-y-auto space-y-1">
            {log.map((entry, i) => (
              <div key={i} className="flex items-center gap-2 text-xs font-mono">
                <CheckCircle size={10} className="text-primary shrink-0" />
                <span className="text-muted">{entry.time}</span>
                <span className="text-gray-300">{entry.phone}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
