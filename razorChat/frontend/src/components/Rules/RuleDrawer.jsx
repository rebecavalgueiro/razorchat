import { useState, useEffect } from 'react'
import { X, ChevronDown, ChevronUp, MapPin } from 'lucide-react'
import { TriggerEditor } from './TriggerEditor.jsx'
import { ConditionsEditor } from './ConditionsEditor.jsx'
import { ResponseEditor } from './ResponseEditor.jsx'
import { getBusiness } from '../../api/api.js'

const DEFAULT_RULE = {
  name: '',
  connectionId: '',
  unitId: '',
  priority: 10,
  enabled: true,
  trigger: { type: 'keyword', keywords: [], matchMode: 'contains', caseSensitive: false },
  conditions: { cooldownMinutes: 0 },
  response: { type: 'text', text: '' },
}

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        type="button"
        className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-surface-2 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <span className="font-display font-bold text-white text-sm">{title}</span>
        {open ? <ChevronUp size={16} className="text-muted" /> : <ChevronDown size={16} className="text-muted" />}
      </button>
      {open && (
        <div className="px-4 pb-4 pt-1 border-t border-border bg-surface">
          {children}
        </div>
      )}
    </div>
  )
}

export function RuleDrawer({ rule, connections = [], onSave, onClose }) {
  const [form, setForm] = useState(rule ? { ...rule } : { ...DEFAULT_RULE })
  const [saving, setSaving] = useState(false)
  const [units, setUnits] = useState([])

  // Carrega as unidades do negócio
  useEffect(() => {
    getBusiness()
      .then((b) => setUnits(b.units || []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    setForm(rule ? { ...rule } : { ...DEFAULT_RULE })
  }, [rule])

  const handleSave = async (enabled = true) => {
    if (!form.name.trim()) return
    setSaving(true)
    try {
      await onSave?.({ ...form, enabled })
    } finally {
      setSaving(false)
    }
  }

  const selectedUnit = units.find((u) => u.id === form.unitId)

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="flex-1 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Drawer */}
      <div className="w-full max-w-xl bg-bg border-l border-border flex flex-col h-full animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <h2 className="font-display font-bold text-white text-lg">
              {rule?.id ? 'Editar Regra' : 'Nova Regra'}
            </h2>
            <p className="text-muted text-sm mt-0.5">Configure o gatilho e a resposta automática</p>
          </div>
          <button onClick={onClose} className="text-muted hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Identification */}
          <Section title="1. Identificação">
            <div className="space-y-4 mt-3">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nome da regra <span className="text-danger">*</span>
                </label>
                <input
                  className="input-field"
                  placeholder="Ex: Boas-vindas, Menu principal..."
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Conexão</label>
                  <select
                    className="input-field"
                    value={form.connectionId || ''}
                    onChange={(e) => setForm({ ...form, connectionId: e.target.value })}
                  >
                    <option value="">Todas as conexões</option>
                    {connections.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Prioridade</label>
                  <input
                    type="number"
                    min={1}
                    className="input-field"
                    value={form.priority || 10}
                    onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}
                  />
                </div>
              </div>

              {/* Unit selector */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                  <MapPin size={13} className="text-primary" />
                  Unidade vinculada
                </label>
                {units.length === 0 ? (
                  <p className="text-xs text-muted p-3 bg-surface-2 rounded-lg border border-border">
                    Nenhuma unidade cadastrada. Configure em <span className="text-primary">Negócio → Unidades</span>.
                  </p>
                ) : (
                  <>
                    <select
                      className="input-field"
                      value={form.unitId || ''}
                      onChange={(e) => setForm({ ...form, unitId: e.target.value })}
                    >
                      <option value="">
                        {units.length === 1 ? units[0].name || 'Unidade Principal' : 'Usar 1ª unidade (padrão)'}
                      </option>
                      {units.length > 1 && units.map((u) => (
                        <option key={u.id} value={u.id}>{u.name || `Unidade ${u.id}`}</option>
                      ))}
                    </select>

                    {/* Preview da unidade selecionada */}
                    {(selectedUnit || units[0]) && (
                      <div className="mt-2 p-2.5 bg-primary/5 border border-primary/15 rounded-lg">
                        <p className="text-xs text-primary font-medium mb-1">
                          {selectedUnit?.name || units[0]?.name || 'Unidade Principal'}
                        </p>
                        {(selectedUnit || units[0])?.address && (
                          <p className="text-xs text-muted">{(selectedUnit || units[0]).address}</p>
                        )}
                        {(selectedUnit || units[0])?.phone && (
                          <p className="text-xs text-muted font-mono">{(selectedUnit || units[0]).phone}</p>
                        )}
                        {(selectedUnit || units[0])?.hours && (
                          <p className="text-xs text-muted">{(selectedUnit || units[0]).hours}</p>
                        )}
                      </div>
                    )}

                    <p className="text-xs text-muted mt-1.5">
                      Use <span className="font-mono text-primary">{'{unit.address}'}</span>, <span className="font-mono text-primary">{'{unit.phone}'}</span>, <span className="font-mono text-primary">{'{unit.hours}'}</span> na resposta para inserir dados desta unidade.
                    </p>
                  </>
                )}
              </div>
            </div>
          </Section>

          {/* Trigger */}
          <Section title="2. Gatilho (Trigger)">
            <div className="mt-3">
              <TriggerEditor
                value={form.trigger}
                onChange={(trigger) => setForm({ ...form, trigger })}
              />
            </div>
          </Section>

          {/* Conditions */}
          <Section title="3. Condições" defaultOpen={false}>
            <div className="mt-3">
              <ConditionsEditor
                value={form.conditions}
                onChange={(conditions) => setForm({ ...form, conditions })}
              />
            </div>
          </Section>

          {/* Response */}
          <Section title="4. Resposta">
            <div className="mt-3">
              <ResponseEditor
                value={form.response}
                onChange={(response) => setForm({ ...form, response })}
              />
            </div>
          </Section>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-border flex gap-3">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => handleSave(false)}
            disabled={!form.name.trim() || saving}
            className="btn-secondary flex-1 justify-center opacity-70"
          >
            Salvar Rascunho
          </button>
          <button
            type="button"
            onClick={() => handleSave(true)}
            disabled={!form.name.trim() || saving}
            className="btn-primary flex-1 justify-center"
          >
            {saving ? 'Salvando...' : 'Salvar e Ativar'}
          </button>
        </div>
      </div>
    </div>
  )
}
