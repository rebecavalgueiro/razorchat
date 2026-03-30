import { useState } from 'react'
import { X } from 'lucide-react'
import { createFollowUp, getLeads } from '../../api/api.js'
import { VariableInserter } from '../Rules/VariableInserter.jsx'
import toast from 'react-hot-toast'

export function BulkFollowUpModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ message: '', scheduledAt: '', delayMinutes: '', type: 'text' })
  const [filter, setFilter] = useState({ column: '', tag: '' })
  const [preview, setPreview]   = useState([])
  const [previewed, setPreviewed] = useState(false)
  const [saving, setSaving]     = useState(false)

  const handlePreview = async () => {
    try {
      const params = { page: 1, limit: 100, archived: false }
      if (filter.column) params.column = filter.column
      if (filter.tag)    params.tags   = filter.tag
      const res = await getLeads(params)
      setPreview(res.data || [])
      setPreviewed(true)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleSend = async () => {
    if (!form.message.trim()) { toast.error('Escreva a mensagem'); return }
    if (!form.scheduledAt && !form.delayMinutes) { toast.error('Defina data/hora ou delay'); return }
    if (!previewed || preview.length === 0) { toast.error('Selecione leads primeiro'); return }

    setSaving(true)
    try {
      await createFollowUp({
        leadIds: preview.map((l) => l.id),
        message: form.message,
        type: form.type,
        scheduledAt: form.scheduledAt || undefined,
        delayMinutes: form.delayMinutes || undefined,
      })
      toast.success(`Follow-up agendado para ${preview.length} leads`)
      onCreated?.()
      onClose()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-lg mx-4 max-h-[90vh] flex flex-col animate-fade-in">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-display font-bold text-white">Follow-up em massa</h2>
          <button onClick={onClose} className="text-muted hover:text-white transition-colors"><X size={18} /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Message */}
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Mensagem</label>
            <textarea
              className="input-field text-sm font-mono resize-none"
              rows={4}
              placeholder="Oi {contact.name}, tudo bem?"
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            />
            <VariableInserter onInsert={(v) => setForm((f) => ({ ...f, message: f.message + v }))} />
          </div>

          {/* Schedule */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Data e hora</label>
              <input
                type="datetime-local"
                className="input-field text-sm"
                value={form.scheduledAt}
                onChange={(e) => setForm((f) => ({ ...f, scheduledAt: e.target.value, delayMinutes: '' }))}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Ou em (minutos)</label>
              <input
                type="number"
                min={1}
                className="input-field text-sm"
                placeholder="Ex: 60"
                value={form.delayMinutes}
                onChange={(e) => setForm((f) => ({ ...f, delayMinutes: e.target.value, scheduledAt: '' }))}
              />
            </div>
          </div>

          {/* Filter */}
          <div className="p-3 bg-surface-2 border border-border rounded-xl space-y-3">
            <p className="text-xs text-gray-400 font-medium">Filtrar leads</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                className="input-field text-xs"
                placeholder="ID da coluna (opcional)"
                value={filter.column}
                onChange={(e) => { setFilter((f) => ({ ...f, column: e.target.value })); setPreviewed(false) }}
              />
              <input
                className="input-field text-xs"
                placeholder="ID da etiqueta (opcional)"
                value={filter.tag}
                onChange={(e) => { setFilter((f) => ({ ...f, tag: e.target.value })); setPreviewed(false) }}
              />
            </div>
            <button onClick={handlePreview} className="btn-secondary text-xs py-1.5 px-3">
              Visualizar leads
            </button>
            {previewed && (
              <p className="text-xs text-muted">{preview.length} leads selecionados</p>
            )}
          </div>
        </div>

        <div className="px-5 py-4 border-t border-border flex gap-3">
          <button onClick={handleSend} disabled={saving || !previewed || preview.length === 0} className="btn-primary flex-1 justify-center">
            {saving ? 'Agendando...' : `Agendar para ${preview.length} leads`}
          </button>
          <button onClick={onClose} className="btn-secondary px-4">Cancelar</button>
        </div>
      </div>
    </div>
  )
}
