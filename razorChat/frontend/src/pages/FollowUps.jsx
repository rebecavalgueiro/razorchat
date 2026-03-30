import { useEffect, useState, useCallback } from 'react'
import { Plus, RefreshCw, Filter } from 'lucide-react'
import { getFollowUps, getConnections } from '../api/api.js'
import { FollowUpList }      from '../components/FollowUps/FollowUpList.jsx'
import { BulkFollowUpModal } from '../components/FollowUps/BulkFollowUpModal.jsx'
import toast from 'react-hot-toast'

const STATUS_OPTS = [
  { value: '',          label: 'Todos' },
  { value: 'pending',   label: 'Pendentes' },
  { value: 'sent',      label: 'Enviados' },
  { value: 'cancelled', label: 'Cancelados' },
  { value: 'failed',    label: 'Falhos' },
]

export default function FollowUps() {
  const [followUps, setFollowUps]   = useState([])
  const [connections, setConnections] = useState([])
  const [filterStatus, setFilterStatus] = useState('pending')
  const [filterConn, setFilterConn]     = useState('')
  const [showBulk, setShowBulk]         = useState(false)
  const [loading, setLoading]           = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (filterStatus) params.status = filterStatus
      if (filterConn)   params.connectionId = filterConn
      const [list, conns] = await Promise.all([getFollowUps(params), getConnections()])
      setFollowUps(list)
      setConnections(conns)
    } catch (err) {
      toast.error('Erro ao carregar follow-ups: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [filterStatus, filterConn])

  useEffect(() => { load() }, [load])

  const handleCancel = (id) => {
    setFollowUps((prev) => prev.map((f) => f.id === id ? { ...f, status: 'cancelled' } : f))
  }

  const pending = followUps.filter((f) => f.status === 'pending').length

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-border shrink-0 flex-wrap gap-y-3">
        <div>
          <h1 className="font-display font-bold text-white text-xl">Follow-ups</h1>
          <p className="text-muted text-xs mt-0.5">{pending} pendente{pending !== 1 ? 's' : ''}</p>
        </div>

        <div className="flex-1 flex items-center gap-3 flex-wrap">
          {/* Status filter */}
          <div className="flex gap-1 bg-surface-2 border border-border rounded-lg p-1">
            {STATUS_OPTS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setFilterStatus(value)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors
                  ${filterStatus === value ? 'bg-surface text-white border border-border' : 'text-muted hover:text-white'}`}
              >
                {label}
              </button>
            ))}
          </div>

          <select className="input-field w-40 py-2 text-sm" value={filterConn} onChange={(e) => setFilterConn(e.target.value)}>
            <option value="">Todas conexões</option>
            {connections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={load} disabled={loading} className="btn-secondary py-2 px-3">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setShowBulk(true)} className="btn-primary py-2 px-3 gap-2">
            <Plus size={14} />
            <span className="hidden sm:inline">Em massa</span>
          </button>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-6 py-5">
        <FollowUpList followUps={followUps} onCancel={handleCancel} />
      </div>

      {showBulk && (
        <BulkFollowUpModal
          onClose={() => setShowBulk(false)}
          onCreated={() => load()}
        />
      )}
    </div>
  )
}
