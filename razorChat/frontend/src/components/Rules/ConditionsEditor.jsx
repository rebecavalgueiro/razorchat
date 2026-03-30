import { Toggle } from '../ui/Toggle.jsx'

const DAYS = [
  { value: 'sun', label: 'Dom' },
  { value: 'mon', label: 'Seg' },
  { value: 'tue', label: 'Ter' },
  { value: 'wed', label: 'Qua' },
  { value: 'thu', label: 'Qui' },
  { value: 'fri', label: 'Sex' },
  { value: 'sat', label: 'Sáb' },
]

export function ConditionsEditor({ value = {}, onChange }) {
  const update = (patch) => onChange?.({ ...value, ...patch })

  const toggleDay = (day) => {
    const current = value.allowedDays || []
    const next = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day]
    update({ allowedDays: next })
  }

  return (
    <div className="space-y-5">
      {/* Cooldown */}
      <div className="flex items-start gap-4">
        <Toggle
          checked={!!value.cooldownMinutes}
          onChange={(v) => update({ cooldownMinutes: v ? 60 : 0 })}
        />
        <div className="flex-1">
          <p className="text-sm font-medium text-white">Cooldown (intervalo mínimo)</p>
          <p className="text-xs text-muted mt-0.5">Evita múltiplos disparos para o mesmo contato em pouco tempo</p>
          {!!value.cooldownMinutes && (
            <div className="flex items-center gap-2 mt-3">
              <input
                type="number"
                min={1}
                className="input-field w-28"
                value={value.cooldownMinutes || 60}
                onChange={(e) => update({ cooldownMinutes: Number(e.target.value) })}
              />
              <span className="text-sm text-muted">minutos</span>
            </div>
          )}
        </div>
      </div>

      {/* Only once */}
      <div className="flex items-start gap-4">
        <Toggle
          checked={!!value.onlyOnce}
          onChange={(v) => update({ onlyOnce: v })}
        />
        <div>
          <p className="text-sm font-medium text-white">Disparar apenas uma vez por contato</p>
          <p className="text-xs text-muted mt-0.5">Após disparar uma vez, nunca mais dispara para o mesmo número</p>
        </div>
      </div>

      {/* Only new contacts */}
      <div className="flex items-start gap-4">
        <Toggle
          checked={!!value.onlyNewContacts}
          onChange={(v) => update({ onlyNewContacts: v })}
        />
        <div>
          <p className="text-sm font-medium text-white">Somente novos contatos</p>
          <p className="text-xs text-muted mt-0.5">Apenas contatos que nunca interagiram com esta conexão</p>
        </div>
      </div>

      {/* Allowed hours */}
      <div className="flex items-start gap-4">
        <Toggle
          checked={!!(value.allowedHours?.start)}
          onChange={(v) =>
            update({ allowedHours: v ? { start: '08:00', end: '18:00' } : {} })
          }
        />
        <div className="flex-1">
          <p className="text-sm font-medium text-white">Horário permitido</p>
          <p className="text-xs text-muted mt-0.5">Só dispara dentro deste intervalo de horário</p>
          {value.allowedHours?.start && (
            <div className="flex items-center gap-3 mt-3">
              <input
                type="time"
                className="input-field w-32"
                value={value.allowedHours.start}
                onChange={(e) => update({ allowedHours: { ...value.allowedHours, start: e.target.value } })}
              />
              <span className="text-muted text-sm">até</span>
              <input
                type="time"
                className="input-field w-32"
                value={value.allowedHours.end}
                onChange={(e) => update({ allowedHours: { ...value.allowedHours, end: e.target.value } })}
              />
            </div>
          )}
        </div>
      </div>

      {/* Allowed days */}
      <div>
        <p className="text-sm font-medium text-white mb-2">Dias da semana permitidos</p>
        <p className="text-xs text-muted mb-3">Deixe sem seleção para todos os dias</p>
        <div className="flex gap-2 flex-wrap">
          {DAYS.map(({ value: day, label }) => {
            const active = (value.allowedDays || []).includes(day)
            return (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`w-11 h-10 rounded-lg text-xs font-medium transition-colors border
                  ${active
                    ? 'bg-primary/10 border-primary/40 text-primary'
                    : 'bg-surface-2 border-border text-muted hover:text-white hover:border-border/80'
                  }`}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
