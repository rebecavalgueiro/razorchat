import * as db from '../db/db.js'

/**
 * KPIs e métricas gerais de leads
 */
export async function getLeadMetrics({ from, to, connectionId, column } = {}) {
  let leads = (await db.getLeads({ archived: false, page: 1, limit: 9999 })).data
  const allLeads = (await db.getLeads({ page: 1, limit: 9999 })).data

  if (connectionId) leads = leads.filter((l) => l.connectionId === connectionId)
  if (column)       leads = leads.filter((l) => l.column === column)

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayStr = today.toISOString()

  const periodLeads = from || to
    ? leads.filter((l) => (!from || l.createdAt >= from) && (!to || l.createdAt <= to))
    : leads

  const leadsToday = leads.filter((l) => l.createdAt >= todayStr)
  const converted  = leads.filter((l) => l.column === 'cliente')
  const lost       = leads.filter((l) => l.column === 'perdido')
  const archived   = allLeads.filter((l) => l.archived)

  // no-reply: última mensagem foi do contato (nós não respondemos)
  const noReply = leads.filter((l) => l.lastMessageFrom === 'contact')

  // pending follow-ups
  const followUps = await db.getFollowUps({ status: 'pending' })

  const conversionRate = leads.length > 0
    ? ((converted.length / leads.length) * 100).toFixed(1)
    : '0.0'

  // avg wait time for no-reply leads (in hours)
  let avgWaitHours = 0
  if (noReply.length > 0) {
    const now = Date.now()
    const total = noReply.reduce((sum, l) => sum + (now - new Date(l.lastMessageAt).getTime()), 0)
    avgWaitHours = Math.round((total / noReply.length) / (1000 * 60 * 60) * 10) / 10
  }

  return {
    total: leads.length,
    totalPeriod: periodLeads.length,
    leadsToday: leadsToday.length,
    converted: converted.length,
    lost: lost.length,
    archived: archived.length,
    noReply: noReply.length,
    conversionRate: Number(conversionRate),
    avgWaitHours,
    followUpsPending: followUps.length,
  }
}

/**
 * Contagem de leads por coluna
 */
export async function getLeadsByColumn({ connectionId } = {}) {
  const leads = (await db.getLeads({ archived: false, page: 1, limit: 9999 })).data
  const columns = await db.getColumns()
  const counts = {}
  for (const l of leads) {
    if (!connectionId || l.connectionId === connectionId) {
      counts[l.column] = (counts[l.column] || 0) + 1
    }
  }
  return columns.map((col) => ({
    ...col,
    count: counts[col.id] || 0,
  }))
}

/**
 * Contagem de leads por etiqueta
 */
export async function getLeadsByTag({ connectionId, column } = {}) {
  let leads = (await db.getLeads({ archived: false, page: 1, limit: 9999 })).data
  const tags = await db.getTags()
  if (connectionId) leads = leads.filter((l) => l.connectionId === connectionId)
  if (column)       leads = leads.filter((l) => l.column === column)
  const counts = {}
  for (const l of leads) {
    for (const tag of (l.tags || [])) {
      counts[tag] = (counts[tag] || 0) + 1
    }
  }
  return tags.map((tag) => ({
    ...tag,
    count: counts[tag.id] || 0,
  })).filter((t) => t.count > 0)
}

/**
 * Timeline de entradas de leads (agrupado por hora/dia/semana)
 */
export async function getLeadsTimeline({ from, to, granularity = 'day', connectionId, column } = {}) {
  let leads = (await db.getLeads({ archived: false, page: 1, limit: 9999 })).data
  if (connectionId) leads = leads.filter((l) => l.connectionId === connectionId)
  if (column)       leads = leads.filter((l) => l.column === column)
  if (from) leads = leads.filter((l) => l.createdAt >= from)
  if (to)   leads = leads.filter((l) => l.createdAt <= to)

  const buckets = {}
  for (const lead of leads) {
    const d = new Date(lead.createdAt)
    let key
    if (granularity === 'hour') {
      key = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}h`
    } else if (granularity === 'week') {
      const weekStart = new Date(d)
      weekStart.setDate(d.getDate() - d.getDay())
      key = `${weekStart.getFullYear()}-${pad(weekStart.getMonth()+1)}-${pad(weekStart.getDate())}`
    } else {
      key = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`
    }
    if (!buckets[key]) buckets[key] = { label: key, total: 0, converted: 0 }
    buckets[key].total++
    if (lead.column === 'cliente') buckets[key].converted++
  }

  return Object.values(buckets).sort((a, b) => a.label.localeCompare(b.label))
}

/**
 * Leads aguardando resposta (no-reply ordenados por espera)
 */
export async function getNoReplyLeads({ minMinutes = 0, connectionId, column } = {}) {
  let leads = (await db.getLeads({ archived: false, page: 1, limit: 9999 })).data
  if (connectionId) leads = leads.filter((l) => l.connectionId === connectionId)
  if (column)       leads = leads.filter((l) => l.column === column)

  const now = Date.now()
  const minMs = Number(minMinutes) * 60000

  return leads
    .filter((l) => {
      if (l.lastMessageFrom !== 'contact') return false
      if (minMs > 0 && (now - new Date(l.lastMessageAt).getTime()) < minMs) return false
      return true
    })
    .map((l) => ({
      ...l,
      waitMinutes: Math.round((now - new Date(l.lastMessageAt).getTime()) / 60000),
    }))
    .sort((a, b) => b.waitMinutes - a.waitMinutes)
}

function pad(n) { return String(n).padStart(2, '0') }
