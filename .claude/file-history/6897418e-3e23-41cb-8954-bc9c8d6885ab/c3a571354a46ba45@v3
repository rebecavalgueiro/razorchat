import fs from 'fs/promises'
import { existsSync, mkdirSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, '../../data')

if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true })

const FILES = {
  connections:  path.join(DATA_DIR, 'connections.json'),
  business:     path.join(DATA_DIR, 'business.json'),
  rules:        path.join(DATA_DIR, 'rules.json'),
  blastHistory: path.join(DATA_DIR, 'blastHistory.json'),
  automationLog:path.join(DATA_DIR, 'automationLog.json'),
  cooldowns:    path.join(DATA_DIR, 'cooldowns.json'),
  leads:        path.join(DATA_DIR, 'leads.json'),
  columns:      path.join(DATA_DIR, 'columns.json'),
  tags:         path.join(DATA_DIR, 'tags.json'),
  followUps:    path.join(DATA_DIR, 'followUpQueue.json'),
  leadMessages: path.join(DATA_DIR, 'leadMessages.json'),
  lidMaps:      path.join(DATA_DIR, 'lidMaps.json'),
}

const DEFAULTS = {
  lidMaps: {},
  connections: [],
  business: {
    name: '', segment: '', description: '', address: '', hours: '',
    phone: '', email: '', website: '',
    socialMedia: { instagram: '', facebook: '' },
    customFields: [],
    units: [],
  },
  rules: [],
  blastHistory: [],
  automationLog: [],
  cooldowns: [],
  leads: [],
  columns: [
    { id: 'novo_lead',     label: 'Novo Lead',         color: '#3b82f6', order: 1, isDefault: true },
    { id: 'em_conversa',   label: 'Em Conversa',       color: '#f59e0b', order: 2, isDefault: true },
    { id: 'proposta',      label: 'Proposta Enviada',  color: '#8b5cf6', order: 3, isDefault: true },
    { id: 'negociacao',    label: 'Negociação',        color: '#ec4899', order: 4, isDefault: true },
    { id: 'cliente',       label: 'Cliente',           color: '#25D366', order: 5, isDefault: true },
    { id: 'sem_interesse', label: 'Sem Interesse',     color: '#6b7280', order: 6, isDefault: true },
    { id: 'perdido',       label: 'Perdido',           color: '#ef4444', order: 7, isDefault: true },
  ],
  tags: [
    { id: 'novo_lead',    label: 'Novo Lead',    color: '#3b82f6' },
    { id: 'em_conversa',  label: 'Em Conversa',  color: '#f59e0b' },
    { id: 'cliente',      label: 'Cliente',      color: '#25D366' },
    { id: 'vip',          label: 'VIP',          color: '#fbbf24' },
    { id: 'urgente',      label: 'Urgente',      color: '#ef4444' },
    { id: 'indicacao',    label: 'Indicação',    color: '#8b5cf6' },
    { id: 'instagram',    label: 'Instagram',    color: '#ec4899' },
    { id: 'site',         label: 'Site',         color: '#06b6d4' },
    { id: 'sem_resposta', label: 'Sem Resposta', color: '#6b7280' },
    { id: 'follow_up',    label: 'Follow-up',    color: '#f97316' },
  ],
  followUps: [],
  leadMessages: [],
}

// ─── Generic ────────────────────────────────────────────────────────────────
async function readFile(key) {
  try {
    const raw = await fs.readFile(FILES[key], 'utf-8')
    return JSON.parse(raw)
  } catch {
    return JSON.parse(JSON.stringify(DEFAULTS[key]))
  }
}

async function writeFile(key, data) {
  await fs.writeFile(FILES[key], JSON.stringify(data, null, 2), 'utf-8')
}

// ─── Connections ─────────────────────────────────────────────────────────────
export async function getConnections() { return readFile('connections') }
export async function getConnection(id) {
  return (await getConnections()).find((c) => c.id === id) || null
}
export async function saveConnection(conn) {
  const list = await getConnections()
  const idx = list.findIndex((c) => c.id === conn.id)
  if (idx >= 0) list[idx] = { ...list[idx], ...conn }
  else list.push(conn)
  await writeFile('connections', list)
}
export async function updateConnection(id, updates) {
  const list = await getConnections()
  const idx = list.findIndex((c) => c.id === id)
  if (idx < 0) return null
  list[idx] = { ...list[idx], ...updates }
  await writeFile('connections', list)
  return list[idx]
}
export async function deleteConnection(id) {
  await writeFile('connections', (await getConnections()).filter((c) => c.id !== id))
}

// ─── Business ────────────────────────────────────────────────────────────────
export async function getBusiness() { return readFile('business') }
export async function saveBusiness(data) { await writeFile('business', data) }

// ─── Rules ───────────────────────────────────────────────────────────────────
export async function getRules() { return readFile('rules') }
export async function getRule(id) {
  return (await getRules()).find((r) => r.id === id) || null
}
export async function saveRule(rule) {
  const list = await getRules()
  const idx = list.findIndex((r) => r.id === rule.id)
  if (idx >= 0) list[idx] = rule; else list.push(rule)
  await writeFile('rules', list)
  return rule
}
export async function updateRule(id, updates) {
  const list = await getRules()
  const idx = list.findIndex((r) => r.id === id)
  if (idx < 0) return null
  list[idx] = { ...list[idx], ...updates }
  await writeFile('rules', list)
  return list[idx]
}
export async function deleteRule(id) {
  await writeFile('rules', (await getRules()).filter((r) => r.id !== id))
}
export async function getRulesByConnection(connectionId) {
  return (await getRules())
    .filter((r) => r.connectionId === connectionId && r.enabled)
    .sort((a, b) => (a.priority || 99) - (b.priority || 99))
}

// ─── Blast History ────────────────────────────────────────────────────────────
export async function getBlastHistory() { return readFile('blastHistory') }
export async function saveBlast(blast) {
  const list = await getBlastHistory()
  const idx = list.findIndex((b) => b.id === blast.id)
  if (idx >= 0) list[idx] = { ...list[idx], ...blast }; else list.unshift(blast)
  await writeFile('blastHistory', list.slice(0, 500))
}
export async function getBlast(id) {
  return (await getBlastHistory()).find((b) => b.id === id) || null
}

// ─── Automation Log ───────────────────────────────────────────────────────────
export async function addAutomationLog(entry) {
  const list = await readFile('automationLog')
  list.unshift({ ...entry, timestamp: new Date().toISOString() })
  await writeFile('automationLog', list.slice(0, 1000))
}
export async function getAutomationLog({ connectionId, limit = 50, offset = 0 } = {}) {
  let list = await readFile('automationLog')
  if (connectionId) list = list.filter((e) => e.connectionId === connectionId)
  return list.slice(offset, offset + limit)
}

// ─── Cooldowns ────────────────────────────────────────────────────────────────
export async function getCooldown(connectionId, phone, ruleId) {
  return (await readFile('cooldowns')).find(
    (c) => c.connectionId === connectionId && c.phone === phone && c.ruleId === ruleId
  ) || null
}
export async function setCooldown(connectionId, phone, ruleId) {
  const list = await readFile('cooldowns')
  const idx = list.findIndex(
    (c) => c.connectionId === connectionId && c.phone === phone && c.ruleId === ruleId
  )
  const entry = { connectionId, phone, ruleId, lastFiredAt: Date.now() }
  if (idx >= 0) list[idx] = entry; else list.push(entry)
  const cutoff = Date.now() - 24 * 60 * 60 * 1000
  await writeFile('cooldowns', list.filter((c) => c.lastFiredAt > cutoff))
}
export async function getContactFirstMessage(connectionId, phone) {
  return (await readFile('automationLog')).find(
    (e) => e.connectionId === connectionId && e.phone === phone
  ) || null
}

// ─── Columns ──────────────────────────────────────────────────────────────────
export async function getColumns() {
  const list = await readFile('columns')
  return list.sort((a, b) => (a.order || 0) - (b.order || 0))
}
export async function getColumn(id) {
  return (await readFile('columns')).find((c) => c.id === id) || null
}
export async function saveColumn(col) {
  const list = await readFile('columns')
  const idx = list.findIndex((c) => c.id === col.id)
  if (idx >= 0) list[idx] = col; else list.push(col)
  await writeFile('columns', list)
  return col
}
export async function updateColumn(id, updates) {
  const list = await readFile('columns')
  const idx = list.findIndex((c) => c.id === id)
  if (idx < 0) return null
  list[idx] = { ...list[idx], ...updates }
  await writeFile('columns', list)
  return list[idx]
}
export async function deleteColumn(id, moveToId) {
  const list = await readFile('columns')
  await writeFile('columns', list.filter((c) => c.id !== id))
  // Move leads to another column
  if (moveToId) {
    const leads = await readFile('leads')
    const updated = leads.map((l) => l.column === id ? { ...l, column: moveToId } : l)
    await writeFile('leads', updated)
  }
}
export async function reorderColumns(orderedIds) {
  const list = await readFile('columns')
  const updated = list.map((c) => {
    const idx = orderedIds.indexOf(c.id)
    return { ...c, order: idx >= 0 ? idx + 1 : 99 }
  })
  await writeFile('columns', updated)
}

// ─── Tags ─────────────────────────────────────────────────────────────────────
export async function getTags() { return readFile('tags') }
export async function getTag(id) {
  return (await getTags()).find((t) => t.id === id) || null
}
export async function saveTag(tag) {
  const list = await getTags()
  const idx = list.findIndex((t) => t.id === tag.id)
  if (idx >= 0) list[idx] = tag; else list.push(tag)
  await writeFile('tags', list)
  return tag
}
export async function updateTag(id, updates) {
  const list = await getTags()
  const idx = list.findIndex((t) => t.id === id)
  if (idx < 0) return null
  list[idx] = { ...list[idx], ...updates }
  await writeFile('tags', list)
  return list[idx]
}
export async function deleteTag(id) {
  await writeFile('tags', (await getTags()).filter((t) => t.id !== id))
}

// ─── Leads ────────────────────────────────────────────────────────────────────
export async function getLeads(filters = {}) {
  let list = await readFile('leads')
  const {
    column, tags, connectionId, search,
    from, to, lastMessageFrom, noReplyAfterMinutes,
    archived = false, page = 1, limit = 50,
  } = filters

  if (archived !== undefined && archived !== '') {
    const archivedBool = archived === true || archived === 'true'
    list = list.filter((l) => !!l.archived === archivedBool)
  }
  if (column) list = list.filter((l) => l.column === column)
  if (connectionId) list = list.filter((l) => l.connectionId === connectionId)
  if (lastMessageFrom) list = list.filter((l) => l.lastMessageFrom === lastMessageFrom)
  if (tags) {
    const tagArr = Array.isArray(tags) ? tags : tags.split(',')
    list = list.filter((l) => tagArr.some((t) => (l.tags || []).includes(t)))
  }
  if (search) {
    const q = search.toLowerCase()
    list = list.filter((l) => l.name?.toLowerCase().includes(q) || l.phone?.includes(q))
  }
  if (from) list = list.filter((l) => l.createdAt >= from)
  if (to)   list = list.filter((l) => l.createdAt <= to)
  if (noReplyAfterMinutes) {
    const cutoff = new Date(Date.now() - Number(noReplyAfterMinutes) * 60000).toISOString()
    list = list.filter((l) => l.lastMessageFrom === 'contact' && l.lastMessageAt <= cutoff)
  }

  list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))

  const total = list.length
  const offset = (Number(page) - 1) * Number(limit)
  return { data: list.slice(offset, offset + Number(limit)), total, page: Number(page), limit: Number(limit) }
}

export async function getLead(id) {
  return (await readFile('leads')).find((l) => l.id === id) || null
}

export async function findLeadByPhone(phone, connectionId) {
  return (await readFile('leads')).find(
    (l) => l.phone === phone && l.connectionId === connectionId
  ) || null
}

export async function findLeadByJid(jid, connectionId) {
  return (await readFile('leads')).find(
    (l) => l.jid === jid && l.connectionId === connectionId
  ) || null
}

export async function createLead(data) {
  const list = await readFile('leads')
  list.unshift(data)
  await writeFile('leads', list)
  return data
}

export async function updateLead(id, updates) {
  const list = await readFile('leads')
  const idx = list.findIndex((l) => l.id === id)
  if (idx < 0) return null
  list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() }
  await writeFile('leads', list)
  return list[idx]
}

export async function deleteLead(id) {
  await writeFile('leads', (await readFile('leads')).filter((l) => l.id !== id))
}

export async function countLeadsByColumn() {
  const list = (await readFile('leads')).filter((l) => !l.archived)
  const counts = {}
  for (const l of list) {
    counts[l.column] = (counts[l.column] || 0) + 1
  }
  return counts
}

// ─── Lead Messages ────────────────────────────────────────────────────────────
export async function getLeadMessages(leadId, limit = 100) {
  const list = await readFile('leadMessages')
  return list
    .filter((m) => m.leadId === leadId)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
    .slice(-limit)
}

export async function saveLeadMessage(message) {
  const list = await readFile('leadMessages')
  list.push(message)
  // Keep last 50k messages total
  if (list.length > 50000) list.splice(0, list.length - 50000)
  await writeFile('leadMessages', list)
  return message
}

// ─── Follow-ups ───────────────────────────────────────────────────────────────
export async function getFollowUps(filters = {}) {
  let list = await readFile('followUps')
  const { status, connectionId, leadId, from, to } = filters
  if (status) list = list.filter((f) => f.status === status)
  if (connectionId) list = list.filter((f) => f.connectionId === connectionId)
  if (leadId) list = list.filter((f) => f.leadId === leadId)
  if (from) list = list.filter((f) => f.scheduledAt >= from)
  if (to)   list = list.filter((f) => f.scheduledAt <= to)
  return list.sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
}

export async function getFollowUp(id) {
  return (await readFile('followUps')).find((f) => f.id === id) || null
}

export async function createFollowUp(data) {
  const list = await readFile('followUps')
  list.push(data)
  await writeFile('followUps', list)
  return data
}

export async function updateFollowUp(id, updates) {
  const list = await readFile('followUps')
  const idx = list.findIndex((f) => f.id === id)
  if (idx < 0) return null
  list[idx] = { ...list[idx], ...updates }
  await writeFile('followUps', list)
  return list[idx]
}

export async function getPendingFollowUps() {
  const now = new Date().toISOString()
  return (await readFile('followUps')).filter(
    (f) => f.status === 'pending' && f.scheduledAt <= now
  )
}

export async function countPendingFollowUpsForLead(leadId) {
  return (await readFile('followUps')).filter(
    (f) => f.leadId === leadId && f.status === 'pending'
  ).length
}

// ─── LID Map (persisted LID → phone mappings per connection) ─────────────────
export async function loadLidMap(connectionId) {
  const maps = await readFile('lidMaps')
  return new Map(Object.entries(maps[connectionId] || {}))
}

export async function saveLidEntry(connectionId, lidNum, phone) {
  const maps = await readFile('lidMaps')
  if (!maps[connectionId]) maps[connectionId] = {}
  maps[connectionId][lidNum] = phone
  await writeFile('lidMaps', maps)
}
