import { useEffect, useState, useCallback } from 'react'
import {
  DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { Plus, Settings, Search, RefreshCw, Filter } from 'lucide-react'
import { getColumns, getLeads, getTags, getConnections, moveLeadToColumn, createLead, archiveLead } from '../api/api.js'
import { KanbanColumn }   from '../components/CRM/KanbanColumn.jsx'
import { LeadCard }       from '../components/CRM/LeadCard.jsx'
import { LeadDrawer }     from '../components/CRM/LeadDrawer.jsx'
import { ColumnSettings } from '../components/CRM/ColumnSettings.jsx'
import socket from '../socket/socket.js'
import toast from 'react-hot-toast'

const PERIODS = [
  { label: 'Hoje',    days: 0 },
  { label: '7 dias',  days: 7 },
  { label: '30 dias', days: 30 },
  { label: 'Tudo',    days: null },
]

export default function CRM() {
  const [columns, setColumns]         = useState([])
  const [leadsByCol, setLeadsByCol]   = useState({})
  const [tags, setTags]               = useState([])
  const [connections, setConnections] = useState([])
  const [activeLead, setActiveLead]   = useState(null) // drag
  const [drawerLead, setDrawerLead]   = useState(null) // detail
  const [showSettings, setShowSettings] = useState(false)
  const [showNewLead, setShowNewLead]   = useState(null) // columnId
  const [newLeadPhone, setNewLeadPhone] = useState('')
  const [newLeadName, setNewLeadName]   = useState('')
  const [search, setSearch]           = useState('')
  const [filterConn, setFilterConn]   = useState('')
  const [filterTag, setFilterTag]     = useState('')
  const [period, setPeriod]           = useState(null) // days

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  const buildFrom = (days) => {
    if (!days) return undefined
    if (days === 0) {
      const d = new Date(); d.setHours(0,0,0,0)
      return d.toISOString()
    }
    return new Date(Date.now() - days * 86400000).toISOString()
  }

  const load = useCallback(async () => {
    try {
      const [cols, ts, conns] = await Promise.all([getColumns(), getTags(), getConnections()])
      setColumns(cols)
      setTags(ts)
      setConnections(conns)

      const params = { page: 1, limit: 50, archived: false }
      if (filterConn) params.connectionId = filterConn
      if (filterTag)  params.tags = filterTag
      if (search)     params.search = search
      const from = buildFrom(period)
      if (from) params.from = from

      const result = await getLeads(params)
      const byCol = {}
      for (const col of cols) byCol[col.id] = []
      for (const lead of result.data) {
        if (!byCol[lead.column]) byCol[lead.column] = []
        byCol[lead.column].push(lead)
      }
      setLeadsByCol(byCol)
    } catch (err) {
      toast.error('Erro ao carregar CRM: ' + err.message)
    }
  }, [filterConn, filterTag, search, period])

  useEffect(() => { load() }, [load])

  // Real-time updates
  useEffect(() => {
    const onNew = (lead) => {
      setLeadsByCol((prev) => {
        const col = lead.column || 'novo_lead'
        return { ...prev, [col]: [lead, ...(prev[col] || [])] }
      })
    }
    const onUpdated = (lead) => {
      setLeadsByCol((prev) => {
        const next = {}
        for (const [colId, leads] of Object.entries(prev)) {
          next[colId] = leads.filter((l) => l.id !== lead.id)
        }
        const col = lead.column || 'novo_lead'
        if (!next[col]) next[col] = []
        next[col] = [lead, ...next[col].filter((l) => l.id !== lead.id)]
        return next
      })
    }
    socket.on('lead:new',     onNew)
    socket.on('lead:updated', onUpdated)
    return () => { socket.off('lead:new', onNew); socket.off('lead:updated', onUpdated) }
  }, [])

  // Drag handlers
  function handleDragStart({ active }) {
    const lead = Object.values(leadsByCol).flat().find((l) => l.id === active.id)
    setActiveLead(lead || null)
  }

  async function handleDragEnd({ active, over }) {
    setActiveLead(null)
    if (!over) return
    const targetColId = over.data?.current?.columnId || over.id
    const lead = Object.values(leadsByCol).flat().find((l) => l.id === active.id)
    if (!lead || lead.column === targetColId) return

    // Optimistic update
    setLeadsByCol((prev) => {
      const next = { ...prev }
      next[lead.column] = (next[lead.column] || []).filter((l) => l.id !== lead.id)
      next[targetColId] = [{ ...lead, column: targetColId }, ...(next[targetColId] || [])]
      return next
    })
    try {
      await moveLeadToColumn(lead.id, targetColId)
    } catch (err) {
      toast.error(err.message)
      load() // revert
    }
  }

  function handleDragOver({ active, over }) {
    if (!over) return
    const targetColId = over.data?.current?.columnId || over.id
    const lead = Object.values(leadsByCol).flat().find((l) => l.id === active.id)
    if (!lead || lead.column === targetColId) return
  }

  const handleMoveColumn = async (lead, colId) => {
    setLeadsByCol((prev) => {
      const next = { ...prev }
      next[lead.column] = (next[lead.column] || []).filter((l) => l.id !== lead.id)
      next[colId] = [{ ...lead, column: colId }, ...(next[colId] || [])]
      return next
    })
    try { await moveLeadToColumn(lead.id, colId) }
    catch (err) { toast.error(err.message); load() }
  }

  const handleArchiveLead = async (lead) => {
    try {
      await archiveLead(lead.id)
      setLeadsByCol((prev) => {
        const next = { ...prev }
        next[lead.column] = (next[lead.column] || []).filter((l) => l.id !== lead.id)
        return next
      })
    } catch (err) { toast.error(err.message) }
  }

  const handleCreateLead = async () => {
    if (!newLeadPhone.trim()) { toast.error('Informe o número'); return }
    try {
      const lead = await createLead({
        phone: newLeadPhone.replace(/\D/g, ''),
        name: newLeadName || newLeadPhone,
        connectionId: filterConn || connections.find((c) => c.status === 'connected')?.id || null,
        column: showNewLead,
      })
      setLeadsByCol((prev) => ({
        ...prev,
        [showNewLead]: [lead, ...(prev[showNewLead] || [])],
      }))
      setNewLeadPhone('')
      setNewLeadName('')
      setShowNewLead(null)
    } catch (err) { toast.error(err.message) }
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-border shrink-0 flex-wrap gap-y-3">
        <div>
          <h1 className="font-display font-bold text-white text-xl">CRM Kanban</h1>
          <p className="text-muted text-xs mt-0.5">
            {Object.values(leadsByCol).flat().length} leads visíveis
          </p>
        </div>

        <div className="flex-1 flex items-center gap-3 flex-wrap">
          {/* Search */}
          <div className="relative w-48">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              className="input-field pl-8 py-2 text-sm"
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Connection filter */}
          <select className="input-field w-40 py-2 text-sm" value={filterConn} onChange={(e) => setFilterConn(e.target.value)}>
            <option value="">Todas conexões</option>
            {connections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          {/* Tag filter */}
          <select className="input-field w-40 py-2 text-sm" value={filterTag} onChange={(e) => setFilterTag(e.target.value)}>
            <option value="">Todas etiquetas</option>
            {tags.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>

          {/* Period */}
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
        </div>

        <div className="flex items-center gap-2">
          <button onClick={load} className="btn-secondary py-2 px-3"><RefreshCw size={14} /></button>
          <button onClick={() => setShowSettings(true)} className="btn-secondary py-2 px-3"><Settings size={14} /></button>
        </div>
      </div>

      {/* New lead inline form */}
      {showNewLead && (
        <div className="px-6 py-3 bg-surface-2 border-b border-border flex items-center gap-3 animate-fade-in">
          <span className="text-sm text-muted">Novo lead em <strong className="text-white">{columns.find((c) => c.id === showNewLead)?.label}</strong></span>
          <input className="input-field w-44 py-1.5 text-sm font-mono" placeholder="Número (ex: 5511...)" value={newLeadPhone} onChange={(e) => setNewLeadPhone(e.target.value)} autoFocus onKeyDown={(e) => e.key === 'Enter' && handleCreateLead()} />
          <input className="input-field w-36 py-1.5 text-sm" placeholder="Nome (opcional)" value={newLeadName} onChange={(e) => setNewLeadName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleCreateLead()} />
          <button onClick={handleCreateLead} className="btn-primary py-1.5 px-3 text-sm">Criar</button>
          <button onClick={() => setShowNewLead(null)} className="text-muted hover:text-white transition-colors text-sm">Cancelar</button>
        </div>
      )}

      {/* Kanban board */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOver={handleDragOver}
        >
          <div className="flex gap-4 px-6 py-4 h-full min-w-max">
            {columns.map((col) => (
              <KanbanColumn
                key={col.id}
                column={col}
                leads={leadsByCol[col.id] || []}
                tags={tags}
                columns={columns}
                onLeadClick={setDrawerLead}
                onMoveColumn={handleMoveColumn}
                onAddLead={(colId) => setShowNewLead(colId)}
                onArchiveLead={handleArchiveLead}
              />
            ))}
          </div>

          {/* Drag overlay */}
          <DragOverlay>
            {activeLead && (
              <div className="rotate-2 opacity-90 w-72">
                <LeadCard lead={activeLead} tags={tags} columns={columns} />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Lead detail drawer */}
      {drawerLead && (
        <LeadDrawer
          lead={drawerLead}
          onClose={() => setDrawerLead(null)}
          onLeadUpdate={(updated) => {
            setDrawerLead(updated)
            setLeadsByCol((prev) => {
              const next = {}
              for (const [colId, leads] of Object.entries(prev)) {
                next[colId] = leads.filter((l) => l.id !== updated.id)
              }
              if (!updated.archived) {
                const col = updated.column || 'novo_lead'
                next[col] = [updated, ...(next[col] || [])]
              }
              return next
            })
          }}
        />
      )}

      {/* Column settings */}
      {showSettings && (
        <ColumnSettings
          onClose={() => setShowSettings(false)}
          onColumnsChange={(cols) => { setColumns(cols); load() }}
        />
      )}
    </div>
  )
}
