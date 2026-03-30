import { useState, useEffect, useCallback } from 'react'
import { Plus, Trash2, X } from 'lucide-react'
import { updateLead, updateLeadTags, getTags, createTag, getColumns, moveLeadToColumn } from '../../api/api.js'
import { Toggle } from '../ui/Toggle.jsx'
import { displayPhone } from '../../utils/lead.js'
import toast from 'react-hot-toast'

function debounce(fn, ms) {
  let t
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms) }
}

const COLORS = ['#3b82f6','#f59e0b','#25D366','#ef4444','#8b5cf6','#ec4899','#06b6d4','#f97316','#fbbf24','#6b7280']

export function DetailsTab({ lead, onLeadUpdate }) {
  const [form, setForm] = useState({ name: lead.name || '', notes: lead.notes || '', customFields: lead.customFields || {} })
  const [tags, setTags]     = useState([])
  const [columns, setColumns] = useState([])
  const [newTagLabel, setNewTagLabel] = useState('')
  const [newTagColor, setNewTagColor] = useState('#3b82f6')
  const [addingTag, setAddingTag]     = useState(false)

  useEffect(() => {
    getTags().then(setTags).catch(() => {})
    getColumns().then(setColumns).catch(() => {})
  }, [])

  useEffect(() => {
    setForm({ name: lead.name || '', notes: lead.notes || '', customFields: lead.customFields || {} })
  }, [lead.id])

  const save = useCallback(
    debounce(async (updates) => {
      try {
        const updated = await updateLead(lead.id, updates)
        onLeadUpdate?.(updated)
      } catch (err) {
        toast.error(err.message)
      }
    }, 800),
    [lead.id]
  )

  const setField = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }))
    save({ [key]: val })
  }

  const setCustomField = (key, val) => {
    const cf = { ...form.customFields, [key]: val }
    setForm((f) => ({ ...f, customFields: cf }))
    save({ customFields: cf })
  }

  const toggleTag = async (tagId) => {
    const current = lead.tags || []
    const next = current.includes(tagId) ? current.filter((t) => t !== tagId) : [...current, tagId]
    try {
      const updated = await updateLeadTags(lead.id, next)
      onLeadUpdate?.(updated)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleCreateTag = async () => {
    if (!newTagLabel.trim()) return
    try {
      const tag = await createTag({ label: newTagLabel.trim(), color: newTagColor })
      setTags((prev) => [...prev, tag])
      const updated = await updateLeadTags(lead.id, [...(lead.tags || []), tag.id])
      onLeadUpdate?.(updated)
      setNewTagLabel('')
      setAddingTag(false)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleMoveColumn = async (columnId) => {
    try {
      const updated = await moveLeadToColumn(lead.id, columnId)
      onLeadUpdate?.(updated)
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="p-4 space-y-5 overflow-y-auto h-full">
      {/* Name */}
      <div>
        <label className="block text-xs text-gray-400 mb-1.5">Nome</label>
        <input
          className="input-field"
          value={form.name}
          onChange={(e) => setField('name', e.target.value)}
        />
      </div>

      {/* Phone + Connection */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-400 mb-1.5">Número</label>
          <input
            className="input-field font-mono text-xs"
            value={displayPhone(lead) ? `+${displayPhone(lead)}` : ''}
            placeholder="identificando..."
            readOnly
          />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1.5">Coluna</label>
          <select
            className="input-field text-xs"
            value={lead.column}
            onChange={(e) => handleMoveColumn(e.target.value)}
          >
            {columns.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tags */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs text-gray-400">Etiquetas</label>
          <button onClick={() => setAddingTag(!addingTag)} className="text-xs text-primary hover:text-primary/80 transition-colors">
            + Nova
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => {
            const active = (lead.tags || []).includes(tag.id)
            return (
              <button
                key={tag.id}
                onClick={() => toggleTag(tag.id)}
                className="px-2.5 py-1 text-xs font-medium rounded-full transition-all"
                style={active
                  ? { background: `${tag.color}25`, color: tag.color, border: `1px solid ${tag.color}60` }
                  : { background: 'transparent', color: '#6b7280', border: '1px solid #1f2937' }
                }
              >
                {tag.label}
              </button>
            )
          })}
        </div>
        {addingTag && (
          <div className="mt-2 p-3 bg-surface-2 rounded-lg border border-border space-y-2">
            <input
              className="input-field text-sm"
              placeholder="Nome da etiqueta"
              value={newTagLabel}
              onChange={(e) => setNewTagLabel(e.target.value)}
            />
            <div className="flex gap-1.5 flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setNewTagColor(c)}
                  className="w-5 h-5 rounded-full border-2 transition-all"
                  style={{ background: c, borderColor: newTagColor === c ? 'white' : 'transparent' }}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={handleCreateTag} className="btn-primary text-xs px-3 py-1.5">Criar</button>
              <button onClick={() => setAddingTag(false)} className="btn-secondary text-xs px-3 py-1.5">Cancelar</button>
            </div>
          </div>
        )}
      </div>

      {/* Dates */}
      <div className="grid grid-cols-2 gap-3 text-xs text-muted">
        <div>
          <p className="font-medium mb-0.5">Primeiro contato</p>
          <p className="font-mono">{lead.firstContactAt ? new Date(lead.firstContactAt).toLocaleString('pt-BR') : '—'}</p>
        </div>
        <div>
          <p className="font-medium mb-0.5">Última mensagem</p>
          <p className="font-mono">{lead.lastMessageAt ? new Date(lead.lastMessageAt).toLocaleString('pt-BR') : '—'}</p>
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-xs text-gray-400 mb-1.5">Notas</label>
        <textarea
          className="input-field resize-none text-sm"
          rows={4}
          placeholder="Observações sobre este lead..."
          value={form.notes}
          onChange={(e) => setField('notes', e.target.value)}
        />
      </div>

      {/* Custom fields */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs text-gray-400">Campos personalizados</label>
          <button
            onClick={() => setCustomField(`campo_${Date.now()}`, '')}
            className="text-xs text-primary hover:text-primary/80 transition-colors"
          >
            + Adicionar
          </button>
        </div>
        <div className="space-y-2">
          {Object.entries(form.customFields || {}).map(([key, val]) => (
            <div key={key} className="flex gap-2">
              <input
                className="input-field w-32 text-xs"
                value={key}
                readOnly
              />
              <input
                className="input-field flex-1 text-xs"
                value={val}
                onChange={(e) => setCustomField(key, e.target.value)}
              />
              <button
                onClick={() => {
                  const cf = { ...form.customFields }
                  delete cf[key]
                  setForm((f) => ({ ...f, customFields: cf }))
                  save({ customFields: cf })
                }}
                className="text-muted hover:text-danger transition-colors"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
