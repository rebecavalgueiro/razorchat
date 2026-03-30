import { useEffect, useState } from 'react'
import { Plus, CheckCircle, Clock, XCircle, Trash2 } from 'lucide-react'
import { getFollowUps, createFollowUp, cancelFollowUp } from '../../api/api.js'
import { VariableInserter } from '../Rules/VariableInserter.jsx'
import toast from 'react-hot-toast'

const STATUS_MAP = {
  pending:   { label: 'Pendente',  variant: 'warning', icon: Clock },
  sent:      { label: 'Enviado',   variant: 'success', icon: CheckCircle },
  cancelled: { label: 'Cancelado', variant: 'default', icon: XCircle },
  failed:    { label: 'Falhou',    variant: 'danger',  icon: XCircle },
}

export function FollowUpTab({ lead }) {
  const [followUps, setFollowUps] = useState([])
  const [adding, setAdding]       = useState(false)
  const [form, setForm] = useState({ type: 'text', message: '', scheduledAt: '', delayMinutes: '' })
  const [saving, setSaving]       = useState(false)

  const load = async () => {
    try {
      const list = await getFollowUps({ leadId: lead.id })
      setFollowUps(list)
    } catch {}
  }

  useEffect(() => { load() }, [lead.id])

  const handleCreate = async () => {
    if (!form.message.trim()) { toast.error('Escreva a mensagem'); return }
    if (!form.scheduledAt && !form.delayMinutes) { toast.error('Defina data/hora ou delay'); return }

    const pending = followUps.filter((f) => f.status === 'pending').length
    if (pending >= 3) { toast.error('Limite de 3 follow-ups pendentes atingido'); return }

    setSaving(true)
    try {
      await createFollowUp({
        leadId: lead.id,
        connectionId: lead.connectionId,
        message: form.message,
        type: form.type,
        scheduledAt: form.scheduledAt || undefined,
        delayMinutes: form.delayMinutes || undefined,
      })
      toast.success('Follow-up agendado!')
      setAdding(false)
      setForm({ type: 'text', message: '', scheduledAt: '', delayMinutes: '' })
      load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = async (id) => {
    try {
      await cancelFollowUp(id)
      setFollowUps((prev) => prev.map((f) => f.id === id ? { ...f, status: 'cancelled' } : f))
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="p-4 space-y-4 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <p className="font-display font-bold text-white text-sm">Follow-ups</p>
        <button onClick={() => setAdding(!adding)} className="btn-primary text-xs px-3 py-1.5">
          <Plus size={13} />
          Agendar
        </button>
      </div>

      {/* New form */}
      {adding && (
        <div className="card space-y-3 animate-fade-in">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, type: 'text' }))}
              className={`py-2 rounded-lg text-xs font-medium border transition-colors
                ${form.type === 'text' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted'}`}
            >
              Texto
            </button>
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, type: 'file' }))}
              className={`py-2 rounded-lg text-xs font-medium border transition-colors
                ${form.type === 'file' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted'}`}
            >
              Arquivo
            </button>
          </div>

          <div>
            <textarea
              className="input-field text-sm font-mono resize-none"
              rows={3}
              placeholder="Oi {contact.name}, tudo bem? Gostaria de..."
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            />
            <VariableInserter onInsert={(v) => setForm((f) => ({ ...f, message: f.message + v }))} />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Data e hora</label>
            <input
              type="datetime-local"
              className="input-field text-sm"
              value={form.scheduledAt}
              onChange={(e) => setForm((f) => ({ ...f, scheduledAt: e.target.value, delayMinutes: '' }))}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted">ou em</span>
            <input
              type="number"
              min={1}
              className="input-field w-24 text-sm"
              placeholder="Ex: 120"
              value={form.delayMinutes}
              onChange={(e) => setForm((f) => ({ ...f, delayMinutes: e.target.value, scheduledAt: '' }))}
            />
            <span className="text-xs text-muted">minutos</span>
          </div>

          <div className="flex gap-2">
            <button onClick={handleCreate} disabled={saving} className="btn-primary flex-1 justify-center text-xs py-2">
              {saving ? 'Salvando...' : 'Confirmar Agendamento'}
            </button>
            <button onClick={() => setAdding(false)} className="btn-secondary text-xs py-2 px-3">Cancelar</button>
          </div>
        </div>
      )}

      {/* List */}
      {followUps.length === 0 ? (
        <p className="text-muted text-sm text-center py-8">Nenhum follow-up agendado</p>
      ) : (
        <div className="space-y-2">
          {followUps.map((fu) => {
            const s = STATUS_MAP[fu.status] || STATUS_MAP.pending
            const Icon = s.icon
            return (
              <div key={fu.id} className="p-3 bg-surface-2 border border-border rounded-xl">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon size={14} className={
                      fu.status === 'sent' ? 'text-primary' :
                      fu.status === 'pending' ? 'text-secondary' :
                      'text-muted'
                    } />
                    <span className="text-xs font-medium text-gray-300">{s.label}</span>
                  </div>
                  {fu.status === 'pending' && (
                    <button onClick={() => handleCancel(fu.id)} className="text-muted hover:text-danger transition-colors">
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-1.5 line-clamp-2 font-mono">{fu.message}</p>
                <p className="text-xs text-muted mt-1">
                  {fu.status === 'sent' && fu.sentAt
                    ? `Enviado: ${new Date(fu.sentAt).toLocaleString('pt-BR')}`
                    : `Agendado: ${new Date(fu.scheduledAt).toLocaleString('pt-BR')}`
                  }
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
