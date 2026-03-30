import { useEffect, useState } from 'react'
import { Plus, Zap, Search } from 'lucide-react'
import { getRules, getConnections, createRule, updateRule, deleteRule, toggleRule, duplicateRule } from '../api/api.js'
import { RuleCard } from '../components/Rules/RuleCard.jsx'
import { RuleDrawer } from '../components/Rules/RuleDrawer.jsx'
import { SkeletonCard } from '../components/ui/SkeletonLoader.jsx'
import toast from 'react-hot-toast'

export default function Rules() {
  const [rules, setRules] = useState([])
  const [connections, setConnections] = useState([])
  const [loading, setLoading] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingRule, setEditingRule] = useState(null)
  const [search, setSearch] = useState('')
  const [filterConn, setFilterConn] = useState('')

  const load = async () => {
    try {
      const [r, c] = await Promise.all([getRules(), getConnections()])
      setRules(r)
      setConnections(c)
    } catch (err) {
      toast.error('Erro ao carregar regras')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setEditingRule(null)
    setDrawerOpen(true)
  }

  const openEdit = (rule) => {
    setEditingRule(rule)
    setDrawerOpen(true)
  }

  const handleSave = async (data) => {
    try {
      if (editingRule?.id) {
        const updated = await updateRule(editingRule.id, data)
        setRules((prev) => prev.map((r) => r.id === updated.id ? updated : r))
        toast.success('Regra atualizada!')
      } else {
        const created = await createRule(data)
        setRules((prev) => [...prev, created])
        toast.success('Regra criada!')
      }
      setDrawerOpen(false)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleToggle = async (rule) => {
    try {
      const updated = await toggleRule(rule.id)
      setRules((prev) => prev.map((r) => r.id === updated.id ? updated : r))
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDuplicate = async (rule) => {
    try {
      const clone = await duplicateRule(rule.id)
      setRules((prev) => [...prev, clone])
      toast.success('Regra duplicada!')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDelete = async (rule) => {
    if (!confirm(`Excluir "${rule.name}"?`)) return
    try {
      await deleteRule(rule.id)
      setRules((prev) => prev.filter((r) => r.id !== rule.id))
      toast.success('Regra excluída')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const filtered = rules.filter((r) => {
    if (filterConn && r.connectionId !== filterConn) return false
    if (search) {
      const q = search.toLowerCase()
      return (
        r.name?.toLowerCase().includes(q) ||
        r.trigger?.keywords?.some((k) => k.toLowerCase().includes(q))
      )
    }
    return true
  })

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-white text-2xl">Regras de Automação</h1>
          <p className="text-muted text-sm mt-1">{rules.length} regra{rules.length !== 1 ? 's' : ''} · {rules.filter((r) => r.enabled).length} ativa{rules.filter((r) => r.enabled).length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={16} />
          Nova Regra
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="input-field pl-9"
            placeholder="Buscar regras..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field w-48"
          value={filterConn}
          onChange={(e) => setFilterConn(e.target.value)}
        >
          <option value="">Todas as conexões</option>
          {connections.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Rules list */}
      {loading ? (
        <div className="space-y-3">
          {Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 py-12">
          <div className="w-14 h-14 bg-surface-2 border border-border rounded-2xl flex items-center justify-center">
            <Zap size={24} className="text-muted" />
          </div>
          <p className="text-white font-medium">
            {search || filterConn ? 'Nenhuma regra encontrada' : 'Nenhuma regra criada'}
          </p>
          <p className="text-muted text-sm text-center max-w-xs">
            {search || filterConn
              ? 'Tente outros filtros ou crie uma nova regra'
              : 'Crie sua primeira regra de automação para responder mensagens automaticamente'
            }
          </p>
          {!search && !filterConn && (
            <button onClick={openCreate} className="btn-primary mt-2">
              <Plus size={15} />
              Criar primeira regra
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((rule) => (
            <RuleCard
              key={rule.id}
              rule={rule}
              onEdit={openEdit}
              onToggle={handleToggle}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Drawer */}
      {drawerOpen && (
        <RuleDrawer
          rule={editingRule}
          connections={connections}
          onSave={handleSave}
          onClose={() => setDrawerOpen(false)}
        />
      )}
    </div>
  )
}
