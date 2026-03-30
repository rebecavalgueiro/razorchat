import { useState, useEffect } from 'react'
import { Users, X } from 'lucide-react'

function normalizePhone(raw) {
  let n = String(raw).replace(/[^0-9]/g, '')
  if (n.startsWith('0')) n = n.substring(1)
  if (n.length === 10 || n.length === 11) n = '55' + n
  return n
}

function parseNumbers(raw) {
  const lines = raw.split(/[\n,;]+/).map((l) => l.trim()).filter(Boolean)
  const normalized = lines.map(normalizePhone)
  return [...new Set(normalized)].filter((n) => n.length >= 10)
}

export function NumbersInput({ value, onChange }) {
  const [raw, setRaw] = useState(value || '')
  const [count, setCount] = useState(0)

  useEffect(() => {
    const nums = parseNumbers(raw)
    setCount(nums.length)
    onChange?.(raw, nums)
  }, [raw])

  const dedup = () => {
    const nums = parseNumbers(raw)
    setRaw(nums.join('\n'))
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
          <Users size={15} className="text-muted" />
          Lista de números
        </label>
        <div className="flex items-center gap-3">
          {count > 0 && (
            <span className="text-xs text-primary font-mono">
              {count} número{count !== 1 ? 's' : ''} detectado{count !== 1 ? 's' : ''}
            </span>
          )}
          {raw && (
            <button type="button" onClick={dedup} className="text-xs text-secondary hover:text-secondary/80 transition-colors">
              Remover duplicatas
            </button>
          )}
          {raw && (
            <button type="button" onClick={() => setRaw('')} className="text-muted hover:text-danger transition-colors">
              <X size={13} />
            </button>
          )}
        </div>
      </div>
      <textarea
        className="input-field font-mono text-sm resize-none"
        rows={8}
        placeholder={'5511999990000\n5521988887777\n5531977776666\n\nUm por linha (DDI + DDD + número)'}
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
      />
      <p className="text-xs text-muted">
        Aceita qualquer formato — DDI 55 é adicionado automaticamente para números brasileiros
      </p>
    </div>
  )
}
