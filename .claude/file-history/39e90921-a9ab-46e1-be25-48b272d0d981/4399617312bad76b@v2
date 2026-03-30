import { useEffect, useState } from 'react'
import { Smartphone, Zap, MessageSquare, Send, AlertTriangle, RefreshCw } from 'lucide-react'
import { getStats, reconnectConnection } from '../api/api.js'
import { Badge } from '../components/ui/Badge.jsx'
import { SkeletonCard } from '../components/ui/SkeletonLoader.jsx'
import socket from '../socket/socket.js'
import toast from 'react-hot-toast'

function StatCard({ icon: Icon, label, value, sub, variant = 'default' }) {
  const colors = {
    default: 'text-muted',
    primary: 'text-primary',
    warning: 'text-secondary',
    danger: 'text-danger',
  }
  return (
    <div className="card flex items-start gap-4">
      <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0
        ${variant === 'primary' ? 'bg-primary/10 border-primary/20' :
          variant === 'warning' ? 'bg-secondary/10 border-secondary/20' :
          variant === 'danger' ? 'bg-danger/10 border-danger/20' :
          'bg-surface-2 border-border'}`}
      >
        <Icon size={20} className={colors[variant]} />
      </div>
      <div>
        <p className="text-muted text-xs font-medium uppercase tracking-wider">{label}</p>
        <p className="font-display font-bold text-white text-2xl mt-1 leading-none">{value ?? '—'}</p>
        {sub && <p className="text-muted text-xs mt-1">{sub}</p>}
      </div>
    </div>
  )
}

function ActivityChart({ data = [] }) {
  const max = Math.max(...data, 1)
  const hours = Array.from({ length: 24 }, (_, i) => {
    const h = new Date()
    h.setHours(h.getHours() - (23 - i))
    return h.getHours()
  })

  return (
    <div className="card">
      <p className="section-title text-sm mb-4">Atividade — Últimas 24h</p>
      <div className="flex items-end gap-1 h-24">
        {data.map((val, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full bg-primary/70 rounded-t-sm origin-bottom"
              style={{
                height: `${Math.max((val / max) * 80, val > 0 ? 4 : 0)}px`,
                minHeight: val > 0 ? '4px' : '0',
              }}
              title={`${hours[i]}h: ${val} automações`}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-xs text-muted mt-1">
        <span>24h atrás</span>
        <span>Agora</span>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [feed, setFeed] = useState([])

  const load = async () => {
    try {
      const data = await getStats()
      setStats(data)
      setFeed(data.recentAutomations || [])
    } catch (err) {
      toast.error('Erro ao carregar estatísticas')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 30000)

    const onTriggered = (data) => {
      setFeed((prev) => [
        { ...data, timestamp: new Date().toISOString(), status: 'sent' },
        ...prev.slice(0, 19),
      ])
    }
    socket.on('automation:triggered', onTriggered)
    return () => {
      clearInterval(interval)
      socket.off('automation:triggered', onTriggered)
    }
  }, [])

  const handleReconnect = async (conn) => {
    try {
      await reconnectConnection(conn.id)
      toast.success('Reconexão iniciada')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-white text-2xl">Dashboard</h1>
          <p className="text-muted text-sm mt-1">Visão geral do sistema de automação</p>
        </div>
        <button onClick={load} className="btn-secondary">
          <RefreshCw size={15} />
          Atualizar
        </button>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Smartphone}
            label="Conexões ativas"
            value={stats?.connections.active}
            sub={`de ${stats?.connections.total} total`}
            variant="primary"
          />
          <StatCard
            icon={Zap}
            label="Regras ativas"
            value={stats?.rules.active}
            sub={`de ${stats?.rules.total} total`}
            variant="default"
          />
          <StatCard
            icon={MessageSquare}
            label="Automações hoje"
            value={stats?.automationToday}
            sub="respostas automáticas"
            variant="primary"
          />
          <StatCard
            icon={Send}
            label="Disparados hoje"
            value={stats?.messagesToday}
            sub="mensagens em massa"
            variant="warning"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity chart */}
        <div className="lg:col-span-2">
          {!loading && <ActivityChart data={stats?.hourlyActivity || []} />}
        </div>

        {/* Disconnected alerts */}
        <div className="card space-y-3">
          <p className="section-title text-sm">Alertas</p>
          {stats?.connections.disconnected > 0 ? (
            <div className="flex items-start gap-3 p-3 bg-danger/5 border border-danger/20 rounded-lg">
              <AlertTriangle size={16} className="text-danger shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-white font-medium">
                  {stats.connections.disconnected} conexão{stats.connections.disconnected > 1 ? 'ões' : ''} desconectada{stats.connections.disconnected > 1 ? 's' : ''}
                </p>
                <p className="text-xs text-muted mt-0.5">Verifique a página de Conexões</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-primary text-sm">
              <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              Todas as conexões ok
            </div>
          )}
        </div>
      </div>

      {/* Live feed */}
      <div className="card">
        <p className="section-title text-sm mb-4">Feed ao vivo — Últimas automações</p>
        {feed.length === 0 ? (
          <p className="text-muted text-sm py-6 text-center">Nenhuma automação disparada ainda</p>
        ) : (
          <div className="space-y-2">
            {feed.map((entry, i) => (
              <div key={i} className="flex items-center gap-4 py-2.5 px-3 bg-surface-2 rounded-lg text-sm">
                <Badge variant={entry.status === 'sent' ? 'success' : 'danger'}>
                  {entry.status === 'sent' ? 'Enviado' : 'Erro'}
                </Badge>
                <span className="text-gray-300 flex-1 truncate">{entry.ruleName || entry.ruleId}</span>
                <span className="font-mono text-muted text-xs">{entry.phone}</span>
                <span className="text-muted text-xs whitespace-nowrap">
                  {entry.timestamp ? new Date(entry.timestamp).toLocaleTimeString() : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
