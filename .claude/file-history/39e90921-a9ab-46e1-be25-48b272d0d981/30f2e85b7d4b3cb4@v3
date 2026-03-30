/**
 * Template Engine — substitui variáveis {business.*}, {unit.*}, {contact.*}, {date}, {time}, {weekday}
 */

const WEEKDAYS = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
]

/**
 * @param {string} text - texto com variáveis
 * @param {object} context - { business, unit, contact }
 * @returns {string}
 */
export function interpolate(text, context = {}) {
  if (!text) return text

  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const date = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`
  const weekday = WEEKDAYS[now.getDay()]

  const business = context.business || {}
  const contact = context.contact || {}

  // unit resolve: usa a unidade passada no context, ou fallback para a primeira unidade,
  // ou fallback para campos legados do negócio (compatibilidade com dados antigos)
  const unit = context.unit ||
    (business.units && business.units.length > 0 ? business.units[0] : null) ||
    {
      name: business.name || '',
      address: business.address || '',
      phone: business.phone || '',
      hours: business.hours || '',
      email: business.email || '',
    }

  // Para {business.address|phone|hours|email}, usa a primeira unidade (backward compat)
  const firstUnit = (business.units && business.units.length > 0)
    ? business.units[0]
    : { address: business.address || '', phone: business.phone || '', hours: business.hours || '', email: business.email || '' }

  const vars = {
    // Negócio global
    'business.name': business.name || '',
    'business.segment': business.segment || '',
    'business.description': business.description || '',
    'business.website': business.website || '',
    // Campos legados → primeira unidade (backward compat)
    'business.address': firstUnit.address || '',
    'business.phone': firstUnit.phone || '',
    'business.hours': firstUnit.hours || '',
    'business.email': firstUnit.email || '',
    // Unidade da regra
    'unit.name': unit.name || '',
    'unit.address': unit.address || '',
    'unit.phone': unit.phone || '',
    'unit.hours': unit.hours || '',
    'unit.email': unit.email || '',
    // Contato
    'contact.name': contact.name || '',
    'contact.phone': contact.phone || '',
    // Data/hora
    date,
    time,
    weekday,
  }

  // Campos personalizados do negócio
  if (business.customFields && Array.isArray(business.customFields)) {
    for (const field of business.customFields) {
      if (field.label) {
        vars[`business.custom.${field.label}`] = field.value || ''
      }
    }
  }

  return text.replace(/\{([^}]+)\}/g, (match, key) => {
    return Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : match
  })
}

/**
 * Lista todas as variáveis disponíveis para exibição no frontend
 */
export function listAvailableVariables() {
  return [
    // Negócio
    { key: '{business.name}', label: 'Nome do negócio', group: 'Negócio' },
    { key: '{business.segment}', label: 'Segmento', group: 'Negócio' },
    { key: '{business.description}', label: 'Descrição', group: 'Negócio' },
    { key: '{business.website}', label: 'Site', group: 'Negócio' },
    // Unidade (resolve conforme regra)
    { key: '{unit.name}', label: 'Nome da unidade', group: 'Unidade' },
    { key: '{unit.address}', label: 'Endereço da unidade', group: 'Unidade' },
    { key: '{unit.phone}', label: 'Telefone da unidade', group: 'Unidade' },
    { key: '{unit.hours}', label: 'Horário da unidade', group: 'Unidade' },
    { key: '{unit.email}', label: 'E-mail da unidade', group: 'Unidade' },
    // Backward compat
    { key: '{business.address}', label: 'Endereço (1ª unidade)', group: 'Negócio' },
    { key: '{business.phone}', label: 'Telefone (1ª unidade)', group: 'Negócio' },
    { key: '{business.hours}', label: 'Horário (1ª unidade)', group: 'Negócio' },
    { key: '{business.email}', label: 'E-mail (1ª unidade)', group: 'Negócio' },
    // Contato
    { key: '{contact.name}', label: 'Nome do contato', group: 'Contato' },
    { key: '{contact.phone}', label: 'Telefone do contato', group: 'Contato' },
    // Data/hora
    { key: '{date}', label: 'Data atual', group: 'Data/Hora' },
    { key: '{time}', label: 'Hora atual', group: 'Data/Hora' },
    { key: '{weekday}', label: 'Dia da semana', group: 'Data/Hora' },
  ]
}
