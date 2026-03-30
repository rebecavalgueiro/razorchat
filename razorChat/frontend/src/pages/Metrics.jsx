import { useEffect, useState, useCallback } from 'react'
import { RefreshCw, Users, UserCheck, Clock, BellOff, TrendingUp, Bell } from 'lucide-react'
import {
  getLeadMetrics, getLeadsTimeline, getLeadsByColumn, getLeadsByTag, getNoReplyLeads, getConnections, getColumns,
} from '../api/api.js'
import { KPICard }            from '../components/Metrics/KPICard.jsx'
import { LeadsTimeline }      from '../components/Metrics/LeadsTimeline.jsx'
import { ColumnDistribution } from '../components/Metrics/ColumnDistribution.jsx'
import { TagDistribution }    from '../components/Metrics/TagDistribution.jsx'
import { NoReplyTable }       from '../components/Metrics/NoReplyTable.jsx'
import { LeadDrawer }         from '../components/CRM/LeadDrawer.jsx'
import toast from 'react-hot-toast'

const PERIODS = [
  { label: '7 dias',  days: 7 },
  { label: '30 dias', days: 30 },
  { label: '90 dias', days: 90 },
]

const GRANULARITIES = [
  { label: 'Dia',    value: 'day' },
  { label: 'Semana', value: 'week' },
]

export default function Metrics() {
  const [connections, setConnections] = useState([])
  const [columns, setColumns]         = useState([])
  const [filterConn, setFilterConn]   = useState('')
  const [filterColumn, setFilterColumn] = useState('')
  const [period, setPeriod]           = useState(30)
  const [granularity, setGranularity] = useState('day')
  const [loading, setLoading]         = useState(false)

  const [kpis, setKpis]         = useState(null)
  const [timeline, setTimeline] = useState([])
  const [byColumn, setByColumn] = useState([])
  const [byTag, setByTag]       = useState([])
  const [noReply, setNoReply]   = useState([])
  const [drawerLead, setDrawerLead] = useState(null)

  const buildFrom = (days) => new Date(Date.now() - days * 86400000).toISOString()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const from = buildFrom(period)
      const to   = new Date().toISOString()
      const baseParams = {
        from, to,
        ...(filterConn   ? { connectionId: filterConn }   : {}),
        ...(filterColumn ? { column: filterColumn }        : {}),
      }

      const [k, tl, byCols, byTags, nr, conns, cols] = await Promise.all([
        getLeadMetrics(baseParams),
        getLeadsTimeline({ ...baseParams, granularity }),
        getLeadsByColumn({ ...(filterConn ? { connectionId: filterConn } : {}) }),
        getLeadsByTag(baseParams),
        getNoReplyLeads({ minMinutes: 60, ...baseParams }),
        getConnections(),
        getColumns(),
      ])
      setKpis(k)
      setTimeline(tl)
      setByColumn(byCols)
      setByTag(byTags)
      setNoReply(nr)
      setConnections(conns)
      setColumns(cols)
    } catch (err) {
      toast.error('Erro ao carregar métricas: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [period, granularity, filterConn, filterColumn])

  useEffect(() => { load() }, [load])

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-border shrink-0 flex-wrap gap-y-3">
        <div>
          <h1 className="font-display font-bold text-white text-xl">Métricas de Leads</h1>
          <p className="text-muted text-xs mt-0.5">Análise do funil de vendas</p>
        </div>

        <div className="flex-1 flex items-center gap-3 flex-wrap">
          <select className="input-field w-40 py-2 text-sm" value={filterConn} onChange={(e) => setFilterConn(e.target.value)}>
            <option value="">Todas conexões</option>
            {connections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          <select className="input-field w-44 py-2 text-sm" value={filterColumn} onChange={(e) => setFilterColumn(e.target.value)}>
            <option value="">Todas categorias</option>
            {columns.map((col) => (
              <option key={col.id} value={col.id}>{col.label}</option>
            ))}
          </select>

          <div className="flex gap-1 bg-surface-2 border border-border rounded-lg p-1">
            {PERIODS.map(({ label, days }) => (
              <button
                key={label}
                onClick={() => setPeriod(days)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors
                  ${period === days ? 'bg-surface text-white border border-border' : 'text-muted hover:text-white'}`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex gap-1 bg-surface-2 border border-border rounded-lg p-1">
            {GRANULARITIES.map(({ label, value }) => (
              <button
                key={value}
                onClick={() => setGranularity(value)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors
                  ${granularity === value ? 'bg-surface text-white border border-border' : 'text-muted hover:text-white'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button onClick={load} disabled={loading} className="btn-secondary py-2 px-3">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          <KPICard label="Total de leads"    value={kpis?.total}          color="primary" icon={Users} />
          <KPICard label="Leads hoje"        value={kpis?.leadsToday}     color="success" icon={TrendingUp} />
          <KPICard label="Convertidos"       value={kpis?.converted}      color="success" icon={UserCheck}
            sub={kpis?.conversionRate != null ? `${kpis.conversionRate}% de conversão` : undefined} />
          <KPICard label="Sem resposta"      value={kpis?.noReply}        color="warning" icon={BellOff} />
          <KPICard label="Espera média"      value={kpis?.avgWaitHours != null ? `${kpis.avgWaitHours}h` : '—'}
            color="warning" icon={Clock} />
          <KPICard label="Follow-ups pend."  value={kpis?.followUpsPending} color="muted" icon={Bell} />
        </div>

        {/* Timeline */}
        <LeadsTimeline data={timeline} />

        {/* Column + Tag */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ColumnDistribution data={byColumn} selectedColumn={filterColumn} />
          <TagDistribution data={byTag} />
        </div>

        {/* No reply */}
        <NoReplyTable data={noReply} onLeadClick={setDrawerLead} />
      </div>

      {drawerLead && (
        <LeadDrawer
          lead={drawerLead}
          onClose={() => setDrawerLead(null)}
          onLeadUpdate={(updated) => setDrawerLead(updated)}
        />
      )}
    </div>
  )
}
