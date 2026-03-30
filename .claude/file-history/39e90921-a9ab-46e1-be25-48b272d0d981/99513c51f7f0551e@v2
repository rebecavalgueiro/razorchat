import { useEffect, useState } from 'react'
import { History as HistoryIcon, ChevronDown, ChevronUp, CheckCircle, XCircle, Clock } from 'lucide-react'
import { getBlastHistory, getConnections } from '../api/api.js'
import { Badge } from '../components/ui/Badge.jsx'
import { SkeletonRow } from '../components/ui/SkeletonLoader.jsx'
import toast from 'react-hot-toast'

const AUTOMATION_LOG_KEY = 'wa_automation_log'

function AutomationTab({ connections }) {
  const [log, setLog] = useState([])
  const [filterConn, setFilterConn] = useState('')
  const [page, setPage] = useState(0)
  const PER = 20

  useEffect(() => {
    fetch('/api/stats').then((r) => r.json()).then((d) => setLog(d.recentAutomations || [])).catch(() => {})
  }, [])

  const filtered = log.filter((e) => !filterConn || e.connectionId === filterConn)
  const paged = filtered.slice(page * PER, (page + 1) * PER)

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <select className="input-field w-52" value={filterConn} onChange={(e) => setFilterConn(e.target.value)}>
          <option value="">Todas as conexões</option>
          {connections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="grid grid-cols-5 gap-4 px-4 py-3 border-b border-border text-xs text-muted font-medium uppercase tracking-wider">
          <span className="col-span-1">Data/Hora</span>
          <span className="col-span-1">Regra</span>
          <span className="col-span-1">Número</span>
          <span className="col-span-1">Tipo</span>
          <span className="col-span-1">Status</span>
        </div>
        {paged.length === 0 ? (
          <p className="text-muted text-sm text-center py-10">Nenhum registro</p>
        ) : (
          paged.map((entry, i) => (
            <div key={i} className="grid grid-cols-5 gap-4 px-4 py-3 border-b border-border/50 text-sm hover:bg-surface-2 transition-colors">
              <span className="font-mono text-xs text-muted col-span-1">
                {entry.timestamp ? new Date(entry.timestamp).toLocaleString('pt-BR') : '—'}
              </span>
              <span className="text-gray-300 truncate col-span-1">{entry.ruleName || entry.ruleId || '—'}</span>
              <span className="font-mono text-xs text-gray-400 col-span-1">{entry.phone || '—'}</span>
              <span className="text-muted text-xs col-span-1">{entry.responseType || '—'}</span>
              <span className="col-span-1">
                <Badge variant={entry.status === 'sent' ? 'success' : 'danger'}>
                  {entry.status === 'sent' ? 'Enviado' : 'Erro'}
                </Badge>
              </span>
            </div>
          ))
        )}
      </div>

      {filtered.length > PER && (
        <div className="flex justify-center gap-3">
          <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="btn-secondary px-3 py-2 text-xs disabled:opacity-40">
            Anterior
          </button>
          <span className="text-muted text-sm self-center">
            {page + 1} / {Math.ceil(filtered.length / PER)}
          </span>
          <button disabled={(page + 1) * PER >= filtered.length} onClick={() => setPage((p) => p + 1)} className="btn-secondary px-3 py-2 text-xs disabled:opacity-40">
            Próxima
          </button>
        </div>
      )}
    </div>
  )
}

function BlastRow({ blast }) {
  const [open, setOpen] = useState(false)
  const statusMap = {
    done: { variant: 'success', label: 'Concluído' },
    running: { variant: 'warning', label: 'Executando' },
    cancelled: { variant: 'danger', label: 'Cancelado' },
    scheduled: { variant: 'info', label: 'Agendado' },
  }
  const s = statusMap[blast.status] || { variant: 'default', label: blast.status }

  return (
    <>
      <div
        className="grid grid-cols-6 gap-4 px-4 py-3 border-b border-border/50 text-sm hover:bg-surface-2 transition-colors cursor-pointer"
        onClick={() => setOpen(!open)}
      >
        <span className="font-mono text-xs text-muted col-span-1">
          {blast.startedAt ? new Date(blast.startedAt).toLocaleString('pt-BR') : '—'}
        </span>
        <span className="text-gray-300 capitalize col-span-1">{blast.type}</span>
        <span className="font-mono text-xs text-gray-400 col-span-1">{blast.total ?? 0}</span>
        <span className="text-primary font-mono text-xs col-span-1">{blast.sent ?? 0}</span>
        <span className="text-danger font-mono text-xs col-span-1">{blast.failed ?? 0}</span>
        <div className="flex items-center justify-between col-span-1">
          <Badge variant={s.variant}>{s.label}</Badge>
          {open ? <ChevronUp size={13} className="text-muted" /> : <ChevronDown size={13} className="text-muted" />}
        </div>
      </div>
      {open && blast.results && blast.results.length > 0 && (
        <div className="px-4 py-3 bg-surface-2 border-b border-border">
          <div className="max-h-48 overflow-y-auto space-y-1">
            {blast.results.map((r, i) => (
              <div key={i} className="flex items-center gap-3 text-xs font-mono">
                {r.status === 'sent'
                  ? <CheckCircle size={11} className="text-primary shrink-0" />
                  : <XCircle size={11} className="text-danger shrink-0" />
                }
                <span className="text-gray-400">{r.phone}</span>
                {r.error && <span className="text-danger text-xs">{r.error}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

function BlastsTab({ connections }) {
  const [blasts, setBlasts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getBlastHistory().then(setBlasts).catch(() => toast.error('Erro ao carregar histórico')).finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden p-0">
        <div className="grid grid-cols-6 gap-4 px-4 py-3 border-b border-border text-xs text-muted font-medium uppercase tracking-wider">
          <span>Data/Hora</span>
          <span>Tipo</span>
          <span>Total</span>
          <span>Enviados</span>
          <span>Falhas</span>
          <span>Status</span>
        </div>
        {loading ? (
          Array(5).fill(0).map((_, i) => <SkeletonRow key={i} />)
        ) : blasts.length === 0 ? (
          <p className="text-muted text-sm text-center py-10">Nenhum disparo registrado</p>
        ) : (
          blasts.map((b) => <BlastRow key={b.id} blast={b} />)
        )}
      </div>
    </div>
  )
}

export default function History() {
  const [tab, setTab] = useState('automation')
  const [connections, setConnections] = useState([])

  useEffect(() => {
    getConnections().then(setConnections).catch(() => {})
  }, [])

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-display font-bold text-white text-2xl">Histórico</h1>
        <p className="text-muted text-sm mt-1">Registros de automações e disparos em massa</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-surface-2 border border-border rounded-xl w-fit">
        {[
          { value: 'automation', label: 'Automação' },
          { value: 'blasts', label: 'Disparos em Massa' },
        ].map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${tab === value ? 'bg-surface border border-border text-white' : 'text-muted hover:text-white'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'automation' && <AutomationTab connections={connections} />}
      {tab === 'blasts' && <BlastsTab connections={connections} />}
    </div>
  )
}
