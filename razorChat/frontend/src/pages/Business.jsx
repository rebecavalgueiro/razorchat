import { useEffect, useState } from 'react'
import { Save, Plus, Trash2, Info, Eye, MapPin, ChevronDown, ChevronUp, Building2 } from 'lucide-react'
import { getBusiness, saveBusiness } from '../api/api.js'
import toast from 'react-hot-toast'

// --- helpers ---
function makeUnit(overrides = {}) {
  return { id: `unit_${Math.random().toString(36).slice(2, 10)}`, name: '', address: '', phone: '', hours: '', email: '', ...overrides }
}

function interpolatePreview(text, business, previewUnit) {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const days = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']
  const unit = previewUnit || (business.units && business.units[0]) || {}
  const map = {
    'business.name': business.name || 'Nome da Empresa',
    'business.segment': business.segment || 'Segmento',
    'business.description': business.description || 'Descrição',
    'business.website': business.website || 'Site',
    'business.address': unit.address || 'Endereço',
    'business.phone': unit.phone || 'Telefone',
    'business.hours': unit.hours || 'Horário',
    'business.email': unit.email || 'E-mail',
    'unit.name': unit.name || 'Nome da Unidade',
    'unit.address': unit.address || 'Endereço da Unidade',
    'unit.phone': unit.phone || 'Telefone da Unidade',
    'unit.hours': unit.hours || 'Horário da Unidade',
    'unit.email': unit.email || 'E-mail da Unidade',
    'contact.name': 'João Silva',
    'contact.phone': '5511999990000',
    'date': `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`,
    'time': `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    'weekday': days[now.getDay()],
  }
  return text.replace(/\{([^}]+)\}/g, (_, k) => map[k] ?? `{${k}}`)
}

// --- UnitCard ---
function UnitCard({ unit, index, total, onChange, onRemove }) {
  const [open, setOpen] = useState(index === 0)
  const set = (key, val) => onChange({ ...unit, [key]: val })

  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-surface-2 transition-colors text-left"
      >
        <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
          <MapPin size={13} className="text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-display font-bold text-white truncate">
            {unit.name || `Unidade ${index + 1}`}
          </p>
          {unit.address && !open && (
            <p className="text-xs text-muted truncate mt-0.5">{unit.address}</p>
          )}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {total > 1 && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onRemove() }}
              className="p-1 text-muted hover:text-danger transition-colors"
            >
              <Trash2 size={13} />
            </button>
          )}
          {open ? <ChevronUp size={15} className="text-muted" /> : <ChevronDown size={15} className="text-muted" />}
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4 pt-1 border-t border-border bg-surface space-y-3">
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Nome da unidade</label>
            <input className="input-field" value={unit.name} onChange={(e) => set('name', e.target.value)} placeholder={`Ex: Unidade Centro, Filial Norte...`} />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Endereço</label>
            <input className="input-field" value={unit.address} onChange={(e) => set('address', e.target.value)} placeholder="Rua Exemplo, 123 — Bairro — Cidade/UF" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Telefone</label>
              <input className="input-field font-mono" value={unit.phone} onChange={(e) => set('phone', e.target.value)} placeholder="5511999990000" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">E-mail</label>
              <input className="input-field" value={unit.email} onChange={(e) => set('email', e.target.value)} placeholder="unidade@empresa.com" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Horário de funcionamento</label>
            <input className="input-field" value={unit.hours} onChange={(e) => set('hours', e.target.value)} placeholder="Seg-Sex 08h-18h, Sáb 08h-12h" />
          </div>
        </div>
      )}
    </div>
  )
}

// --- Main ---
export default function Business() {
  const [form, setForm] = useState({
    name: '', segment: '', description: '', website: '',
    socialMedia: { instagram: '', facebook: '' },
    customFields: [],
    units: [makeUnit({ name: 'Unidade Principal' })],
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [previewUnitIdx, setPreviewUnitIdx] = useState(0)
  const [preview, setPreview] = useState(
    'Olá {contact.name}! Bem-vindo à {business.name}.\nUnidade: {unit.name}\nEndereço: {unit.address}\nHorário: {unit.hours}\n{weekday}, {date} às {time}'
  )

  useEffect(() => {
    getBusiness().then((data) => {
      // migrate: se não tiver units, cria a partir dos campos legados
      if (!data.units || data.units.length === 0) {
        data.units = [makeUnit({
          name: 'Unidade Principal',
          address: data.address || '',
          phone: data.phone || '',
          hours: data.hours || '',
          email: data.email || '',
        })]
      }
      setForm(data)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const setGlobal = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  // Units helpers
  const units = form.units || []

  const setUnitCount = (count) => {
    const n = Math.max(1, Math.min(20, count))
    setForm((f) => {
      const cur = f.units || []
      if (n > cur.length) {
        const added = Array.from({ length: n - cur.length }, (_, i) =>
          makeUnit({ name: `Unidade ${cur.length + i + 1}` })
        )
        return { ...f, units: [...cur, ...added] }
      }
      return { ...f, units: cur.slice(0, n) }
    })
    setPreviewUnitIdx((i) => Math.min(i, n - 1))
  }

  const updateUnit = (idx, unit) => {
    setForm((f) => {
      const units = [...f.units]
      units[idx] = unit
      return { ...f, units }
    })
  }

  const removeUnit = (idx) => {
    setForm((f) => ({ ...f, units: f.units.filter((_, i) => i !== idx) }))
    setPreviewUnitIdx((i) => Math.min(i, Math.max(0, units.length - 2)))
  }

  const addUnit = () => {
    setForm((f) => ({ ...f, units: [...(f.units || []), makeUnit({ name: `Unidade ${(f.units || []).length + 1}` })] }))
  }

  const addCustomField = () => setForm((f) => ({ ...f, customFields: [...(f.customFields || []), { label: '', value: '' }] }))
  const updateCustomField = (idx, patch) => setForm((f) => {
    const fields = [...(f.customFields || [])]
    fields[idx] = { ...fields[idx], ...patch }
    return { ...f, customFields: fields }
  })
  const removeCustomField = (idx) => setForm((f) => ({ ...f, customFields: (f.customFields || []).filter((_, i) => i !== idx) }))

  const handleSave = async () => {
    setSaving(true)
    try {
      await saveBusiness(form)
      toast.success('Informações salvas!')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const previewUnit = units[previewUnitIdx] || units[0]

  if (loading) return <div className="p-6 text-muted">Carregando...</div>

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-white text-2xl">Informações do Negócio</h1>
          <p className="text-muted text-sm mt-1">Dados globais + unidades — usados nas variáveis das mensagens</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          <Save size={15} />
          {saving ? 'Salvando...' : 'Salvar'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — Form */}
        <div className="lg:col-span-2 space-y-4">
          {/* Global info */}
          <div className="card space-y-4">
            <p className="section-title text-sm">Dados Globais</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">Nome da empresa</label>
                <input className="input-field" value={form.name} onChange={(e) => setGlobal('name', e.target.value)} placeholder="Minha Empresa Ltda" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">Segmento</label>
                <input className="input-field" value={form.segment} onChange={(e) => setGlobal('segment', e.target.value)} placeholder="Varejo, Serviços, etc." />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm text-gray-400 mb-1.5">Descrição</label>
                <textarea className="input-field resize-none" rows={3} value={form.description} onChange={(e) => setGlobal('description', e.target.value)} placeholder="Descreva seu negócio..." />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">Site</label>
                <input className="input-field" value={form.website} onChange={(e) => setGlobal('website', e.target.value)} placeholder="https://empresa.com" />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">Instagram</label>
                <input className="input-field" value={form.socialMedia?.instagram || ''} onChange={(e) => setGlobal('socialMedia', { ...form.socialMedia, instagram: e.target.value })} placeholder="@empresa" />
              </div>
            </div>
          </div>

          {/* Units section */}
          <div className="card space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 size={16} className="text-primary" />
                <p className="section-title text-sm">Unidades / Filiais</p>
              </div>
              {/* Counter */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted">Qtd. de unidades:</span>
                <div className="flex items-center border border-border rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setUnitCount(units.length - 1)}
                    disabled={units.length <= 1}
                    className="px-3 py-1.5 text-muted hover:text-white hover:bg-surface-2 transition-colors disabled:opacity-30 text-sm font-bold"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={units.length}
                    onChange={(e) => setUnitCount(Number(e.target.value))}
                    className="w-12 text-center bg-transparent text-white text-sm font-mono py-1.5 outline-none border-x border-border"
                  />
                  <button
                    type="button"
                    onClick={() => setUnitCount(units.length + 1)}
                    disabled={units.length >= 20}
                    className="px-3 py-1.5 text-muted hover:text-white hover:bg-surface-2 transition-colors disabled:opacity-30 text-sm font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <p className="text-xs text-muted -mt-1">
              Cada unidade tem seu próprio endereço, telefone, e-mail e horário. Use <span className="font-mono text-primary">{'{unit.*}'}</span> nas mensagens para inserir os dados da unidade vinculada à regra.
            </p>

            <div className="space-y-2">
              {units.map((unit, idx) => (
                <UnitCard
                  key={unit.id || idx}
                  unit={unit}
                  index={idx}
                  total={units.length}
                  onChange={(u) => updateUnit(idx, u)}
                  onRemove={() => removeUnit(idx)}
                />
              ))}
            </div>

            <button type="button" onClick={addUnit} className="btn-secondary w-full justify-center text-xs">
              <Plus size={13} />
              Adicionar unidade manualmente
            </button>
          </div>

          {/* Custom fields */}
          <div className="card space-y-4">
            <div className="flex items-center justify-between">
              <p className="section-title text-sm">Campos Personalizados</p>
              <button onClick={addCustomField} className="btn-secondary text-xs px-3 py-2">
                <Plus size={13} />
                Adicionar
              </button>
            </div>
            {(form.customFields || []).length === 0 ? (
              <p className="text-muted text-sm">Nenhum campo. Adicione pares chave/valor extras (ex: CNPJ, Política de troca).</p>
            ) : (
              <div className="space-y-2">
                {(form.customFields || []).map((field, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <input className="input-field w-40" placeholder="Rótulo" value={field.label} onChange={(e) => updateCustomField(idx, { label: e.target.value })} />
                    <input className="input-field flex-1" placeholder="Valor" value={field.value} onChange={(e) => updateCustomField(idx, { value: e.target.value })} />
                    <button onClick={() => removeCustomField(idx)} className="text-muted hover:text-danger transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right — Preview */}
        <div className="space-y-4">
          <div className="card space-y-3">
            <div className="flex items-center gap-2">
              <Eye size={15} className="text-muted" />
              <p className="section-title text-sm">Preview</p>
            </div>

            {/* Unit selector for preview */}
            {units.length > 1 && (
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Simular com unidade:</label>
                <select
                  className="input-field text-xs"
                  value={previewUnitIdx}
                  onChange={(e) => setPreviewUnitIdx(Number(e.target.value))}
                >
                  {units.map((u, i) => (
                    <option key={u.id || i} value={i}>{u.name || `Unidade ${i + 1}`}</option>
                  ))}
                </select>
              </div>
            )}

            <textarea
              className="input-field font-mono text-xs resize-none"
              rows={6}
              value={preview}
              onChange={(e) => setPreview(e.target.value)}
              placeholder="Digite uma mensagem com variáveis..."
            />
            <div className="p-3 bg-surface-2 rounded-lg border border-border">
              <p className="text-xs text-muted mb-2">Resultado:</p>
              <p className="text-sm text-gray-300 whitespace-pre-line font-mono leading-relaxed">
                {interpolatePreview(preview, form, previewUnit)}
              </p>
            </div>
          </div>

          {/* Variables hint */}
          <div className="card space-y-3">
            <div className="flex items-center gap-2">
              <Info size={15} className="text-muted" />
              <p className="section-title text-sm">Variáveis disponíveis</p>
            </div>

            {[
              {
                label: 'Negócio (global)',
                vars: ['{business.name}', '{business.segment}', '{business.website}'],
              },
              {
                label: 'Unidade (por regra)',
                vars: ['{unit.name}', '{unit.address}', '{unit.phone}', '{unit.hours}', '{unit.email}'],
                highlight: true,
              },
              {
                label: 'Contato',
                vars: ['{contact.name}', '{contact.phone}'],
              },
              {
                label: 'Data / Hora',
                vars: ['{date}', '{time}', '{weekday}'],
              },
            ].map(({ label, vars, highlight }) => (
              <div key={label}>
                <p className={`text-xs font-medium mb-1.5 ${highlight ? 'text-primary' : 'text-muted'}`}>{label}</p>
                <div className="flex flex-wrap gap-1">
                  {vars.map((v) => (
                    <span
                      key={v}
                      className={`px-2 py-1 rounded text-xs font-mono cursor-pointer transition-colors
                        ${highlight
                          ? 'bg-primary/10 border border-primary/30 text-primary hover:border-primary/60'
                          : 'bg-surface-2 border border-border text-muted hover:text-white hover:border-border/80'
                        }`}
                      onClick={() => setPreview((p) => p + v)}
                    >
                      {v}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
