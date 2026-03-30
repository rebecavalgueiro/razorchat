const GROUPS = [
  {
    label: 'Negócio',
    vars: [
      { key: '{business.name}', label: 'Nome' },
      { key: '{business.segment}', label: 'Segmento' },
      { key: '{business.website}', label: 'Site' },
    ],
  },
  {
    label: 'Unidade',
    highlight: true,
    vars: [
      { key: '{unit.name}', label: 'Unidade' },
      { key: '{unit.address}', label: 'Endereço' },
      { key: '{unit.phone}', label: 'Telefone' },
      { key: '{unit.hours}', label: 'Horário' },
      { key: '{unit.email}', label: 'E-mail' },
    ],
  },
  {
    label: 'Contato',
    vars: [
      { key: '{contact.name}', label: 'Contato' },
      { key: '{contact.phone}', label: 'Nº Contato' },
    ],
  },
  {
    label: 'Data/Hora',
    vars: [
      { key: '{date}', label: 'Data' },
      { key: '{time}', label: 'Hora' },
      { key: '{weekday}', label: 'Dia Semana' },
    ],
  },
]

export function VariableInserter({ onInsert }) {
  return (
    <div className="mt-2 space-y-2">
      {GROUPS.map(({ label, vars, highlight }) => (
        <div key={label} className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs font-medium shrink-0 ${highlight ? 'text-primary' : 'text-muted'}`}>
            {label}:
          </span>
          {vars.map(({ key, label: varLabel }) => (
            <button
              key={key}
              type="button"
              onClick={() => onInsert?.(key)}
              title={key}
              className={`px-2 py-1 text-xs font-mono rounded-md transition-colors duration-150
                ${highlight
                  ? 'bg-primary/10 border border-primary/30 text-primary hover:border-primary/60 hover:bg-primary/20'
                  : 'bg-surface-2 border border-border text-muted hover:border-primary/40 hover:text-primary'
                }`}
            >
              {varLabel}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}
