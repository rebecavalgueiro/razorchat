import { useState } from 'react'
import { X, Plus } from 'lucide-react'

const TRIGGER_TYPES = [
  { value: 'keyword', label: 'Palavra-chave', desc: 'Dispara quando a mensagem contém uma palavra específica' },
  { value: 'first_message', label: 'Primeira mensagem', desc: 'Dispara apenas na primeira mensagem do contato' },
  { value: 'any_message', label: 'Qualquer mensagem', desc: 'Dispara para qualquer mensagem recebida (use com cooldown)' },
  { value: 'no_reply', label: 'Sem resposta', desc: 'Dispara se o contato não recebeu resposta após X minutos' },
]

const MATCH_MODES = [
  { value: 'contains', label: 'Contém' },
  { value: 'exact', label: 'Exata' },
  { value: 'starts_with', label: 'Começa com' },
]

export function TriggerEditor({ value = {}, onChange }) {
  const [kw, setKw] = useState('')

  const update = (patch) => onChange?.({ ...value, ...patch })

  const addKeyword = () => {
    const trimmed = kw.trim()
    if (!trimmed) return
    const keywords = [...(value.keywords || []), trimmed]
    update({ keywords })
    setKw('')
  }

  const removeKeyword = (idx) => {
    const keywords = [...(value.keywords || [])]
    keywords.splice(idx, 1)
    update({ keywords })
  }

  return (
    <div className="space-y-4">
      {/* Type selector */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Tipo de gatilho</label>
        <div className="space-y-2">
          {TRIGGER_TYPES.map((t) => (
            <label
              key={t.value}
              className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors
                ${value.type === t.value ? 'border-primary/40 bg-primary/5' : 'border-border hover:border-border/80'}`}
            >
              <input
                type="radio"
                name="trigger-type"
                value={t.value}
                checked={value.type === t.value}
                onChange={() => update({ type: t.value })}
                className="mt-0.5 accent-primary"
              />
              <div>
                <p className="text-sm font-medium text-white">{t.label}</p>
                <p className="text-xs text-muted mt-0.5">{t.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Keyword-specific options */}
      {value.type === 'keyword' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Palavras-chave</label>
            <div className="flex gap-2">
              <input
                className="input-field flex-1"
                placeholder="Digite uma palavra ou frase..."
                value={kw}
                onChange={(e) => setKw(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
              />
              <button type="button" onClick={addKeyword} className="btn-secondary px-3">
                <Plus size={15} />
              </button>
            </div>
            {(value.keywords || []).length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {(value.keywords || []).map((k, i) => (
                  <span key={i} className="flex items-center gap-1.5 bg-surface-2 border border-border rounded-full px-3 py-1 text-xs text-gray-300">
                    {k}
                    <button type="button" onClick={() => removeKeyword(i)} className="text-muted hover:text-danger">
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Modo de correspondência</label>
              <select
                className="input-field"
                value={value.matchMode || 'contains'}
                onChange={(e) => update({ matchMode: e.target.value })}
              >
                {MATCH_MODES.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Sensibilidade</label>
              <label className="flex items-center gap-3 p-2.5 border border-border rounded-lg cursor-pointer hover:border-border/80">
                <input
                  type="checkbox"
                  checked={value.caseSensitive || false}
                  onChange={(e) => update({ caseSensitive: e.target.checked })}
                  className="accent-primary"
                />
                <span className="text-sm text-gray-300">Diferenciar maiúsculas</span>
              </label>
            </div>
          </div>
        </>
      )}

      {value.type === 'no_reply' && (
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Disparar após (minutos sem resposta)</label>
          <input
            type="number"
            min={1}
            className="input-field w-32"
            value={value.noReplyAfterMinutes || 30}
            onChange={(e) => update({ noReplyAfterMinutes: Number(e.target.value) })}
          />
        </div>
      )}

      {value.type === 'any_message' && (
        <div className="p-3 bg-secondary/5 border border-secondary/20 rounded-lg">
          <p className="text-secondary text-sm">
            ⚠️ Use este gatilho com <strong>cooldown obrigatório</strong> para evitar flood de mensagens.
          </p>
        </div>
      )}

      {/* Preview */}
      <div className="p-3 bg-surface-2 rounded-lg border border-border">
        <p className="text-xs text-muted mb-1">Resumo do gatilho</p>
        <p className="text-sm text-gray-300">
          {value.type === 'keyword' && value.keywords?.length > 0
            ? `Dispara quando a mensagem ${value.matchMode === 'exact' ? 'for exatamente' : value.matchMode === 'starts_with' ? 'começar com' : 'contiver'}: "${value.keywords.join('", "')}"`
            : value.type === 'first_message'
            ? 'Dispara apenas na primeira mensagem de cada contato'
            : value.type === 'any_message'
            ? 'Dispara para qualquer mensagem recebida'
            : value.type === 'no_reply'
            ? `Dispara se o contato não recebeu resposta após ${value.noReplyAfterMinutes || 30} minutos`
            : 'Configure o gatilho acima'}
        </p>
      </div>
    </div>
  )
}
