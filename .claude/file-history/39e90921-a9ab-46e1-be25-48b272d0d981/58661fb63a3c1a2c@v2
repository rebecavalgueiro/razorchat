import { useRef, useState } from 'react'
import { Plus, Trash2, GripVertical, FileText, Type } from 'lucide-react'
import { VariableInserter } from './VariableInserter.jsx'

const RESPONSE_TYPES = [
  { value: 'text', label: 'Texto simples', icon: Type },
  { value: 'file', label: 'Arquivo', icon: FileText },
  { value: 'sequence', label: 'Sequência', icon: Plus },
]

function TextArea({ value, onChange, placeholder }) {
  const ref = useRef(null)

  const insertVariable = (variable) => {
    const el = ref.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const newText = value.slice(0, start) + variable + value.slice(end)
    onChange(newText)
    setTimeout(() => {
      el.focus()
      el.selectionStart = el.selectionEnd = start + variable.length
    }, 0)
  }

  return (
    <div>
      <textarea
        ref={ref}
        className="input-field font-mono text-sm resize-none"
        rows={5}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <VariableInserter onInsert={insertVariable} />
    </div>
  )
}

function SequenceStep({ step, idx, onChange, onRemove }) {
  const ref = useRef(null)

  const insertVar = (variable) => {
    const field = step.type === 'text' ? 'content' : 'caption'
    const el = ref.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const cur = step[field] || ''
    onChange({ ...step, [field]: cur.slice(0, start) + variable + cur.slice(end) })
  }

  return (
    <div className="flex gap-3 p-3 bg-surface-2 border border-border rounded-xl">
      <div className="flex flex-col items-center gap-1 pt-1 text-muted">
        <GripVertical size={14} className="cursor-grab" />
        <span className="text-xs font-mono">{idx + 1}</span>
      </div>
      <div className="flex-1 space-y-3">
        <div className="flex gap-3">
          <select
            className="input-field flex-1"
            value={step.type}
            onChange={(e) => onChange({ ...step, type: e.target.value })}
          >
            <option value="text">Texto</option>
            <option value="file">Arquivo</option>
          </select>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              className="input-field w-24"
              value={(step.delayMs || 0) / 1000}
              onChange={(e) => onChange({ ...step, delayMs: Number(e.target.value) * 1000 })}
            />
            <span className="text-xs text-muted whitespace-nowrap">s delay</span>
          </div>
        </div>

        {step.type === 'text' ? (
          <div>
            <textarea
              ref={ref}
              className="input-field font-mono text-sm resize-none"
              rows={3}
              placeholder="Texto da mensagem..."
              value={step.content || ''}
              onChange={(e) => onChange({ ...step, content: e.target.value })}
            />
            <VariableInserter onInsert={insertVar} />
          </div>
        ) : (
          <div className="space-y-2">
            <input
              className="input-field"
              placeholder="Nome do arquivo (ex: menu.pdf)"
              value={step.fileUrl || ''}
              onChange={(e) => onChange({ ...step, fileUrl: e.target.value })}
            />
            <div>
              <textarea
                ref={ref}
                className="input-field font-mono text-sm resize-none"
                rows={2}
                placeholder="Legenda (opcional)..."
                value={step.caption || ''}
                onChange={(e) => onChange({ ...step, caption: e.target.value })}
              />
              <VariableInserter onInsert={insertVar} />
            </div>
          </div>
        )}
      </div>
      <button type="button" onClick={onRemove} className="text-muted hover:text-danger transition-colors self-start mt-1">
        <Trash2 size={14} />
      </button>
    </div>
  )
}

export function ResponseEditor({ value = {}, onChange }) {
  const textRef = useRef(null)
  const captionRef = useRef(null)

  const update = (patch) => onChange?.({ ...value, ...patch })

  const insertVarInText = (variable) => {
    const el = textRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const cur = value.text || ''
    const newText = cur.slice(0, start) + variable + cur.slice(end)
    update({ text: newText })
    setTimeout(() => {
      el.focus()
      el.selectionStart = el.selectionEnd = start + variable.length
    }, 0)
  }

  const addStep = () => {
    const seq = [...(value.sequence || []), { type: 'text', content: '', delayMs: 1000 }]
    update({ sequence: seq })
  }

  const updateStep = (idx, step) => {
    const seq = [...(value.sequence || [])]
    seq[idx] = step
    update({ sequence: seq })
  }

  const removeStep = (idx) => {
    const seq = [...(value.sequence || [])]
    seq.splice(idx, 1)
    update({ sequence: seq })
  }

  return (
    <div className="space-y-5">
      {/* Type selector */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Tipo de resposta</label>
        <div className="flex gap-2">
          {RESPONSE_TYPES.map(({ value: v, label, icon: Icon }) => (
            <button
              key={v}
              type="button"
              onClick={() => update({ type: v })}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border text-sm font-medium transition-colors
                ${value.type === v ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-surface-2 text-muted hover:text-white'}`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Text */}
      {value.type === 'text' && (
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Mensagem</label>
          <textarea
            ref={textRef}
            className="input-field font-mono text-sm resize-none"
            rows={5}
            placeholder="Olá {contact.name}! Bem-vindo à {business.name}..."
            value={value.text || ''}
            onChange={(e) => update({ text: e.target.value })}
          />
          <VariableInserter onInsert={insertVarInText} />
        </div>
      )}

      {/* File */}
      {value.type === 'file' && (
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Nome do arquivo</label>
            <input
              className="input-field"
              placeholder="Ex: cardapio.pdf (do diretório uploads)"
              value={value.fileUrl || ''}
              onChange={(e) => update({ fileUrl: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Legenda (opcional)</label>
            <textarea
              ref={captionRef}
              className="input-field font-mono text-sm resize-none"
              rows={3}
              placeholder="Segue nosso cardápio {business.name}..."
              value={value.caption || ''}
              onChange={(e) => update({ caption: e.target.value })}
            />
            <VariableInserter onInsert={(v) => {
              const cur = value.caption || ''
              update({ caption: cur + v })
            }} />
          </div>
        </div>
      )}

      {/* Sequence */}
      {value.type === 'sequence' && (
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-300">Passos da sequência</label>
          {(value.sequence || []).map((step, idx) => (
            <SequenceStep
              key={idx}
              step={step}
              idx={idx}
              onChange={(s) => updateStep(idx, s)}
              onRemove={() => removeStep(idx)}
            />
          ))}
          <button type="button" onClick={addStep} className="btn-secondary w-full justify-center">
            <Plus size={15} />
            Adicionar passo
          </button>
        </div>
      )}
    </div>
  )
}
