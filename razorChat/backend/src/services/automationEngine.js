import * as db from '../db/db.js'
import { interpolate } from './templateEngine.js'
import { existsSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import mime from 'mime-types'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const UPLOADS_DIR = path.join(__dirname, '../../src/uploads')

// In-memory lock to prevent double-firing
const processingLock = new Set()

let _io = null
export function setIO(io) {
  _io = io
}

function emit(event, data) {
  if (_io) _io.emit(event, data)
}

function getMessageText(msg) {
  return (
    msg.message?.conversation ||
    msg.message?.extendedTextMessage?.text ||
    msg.message?.imageMessage?.caption ||
    msg.message?.documentMessage?.caption ||
    msg.message?.videoMessage?.caption ||
    ''
  )
}

function isGroup(jid) {
  return jid?.endsWith('@g.us')
}

function normalizePhone(jid) {
  return jid?.replace(/@.+$/, '').replace(/[^0-9]/g, '') || ''
}

function checkHours(conditions) {
  if (!conditions?.allowedHours?.start || !conditions?.allowedHours?.end) return true
  const now = new Date()
  const [sh, sm] = conditions.allowedHours.start.split(':').map(Number)
  const [eh, em] = conditions.allowedHours.end.split(':').map(Number)
  const current = now.getHours() * 60 + now.getMinutes()
  const start = sh * 60 + sm
  const end = eh * 60 + em
  return current >= start && current <= end
}

function checkDays(conditions) {
  if (!conditions?.allowedDays || conditions.allowedDays.length === 0) return true
  const dayMap = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
  const today = dayMap[new Date().getDay()]
  return conditions.allowedDays.includes(today)
}

function matchesTrigger(rule, text) {
  const trigger = rule.trigger
  if (!trigger) return false

  switch (trigger.type) {
    case 'any_message':
      return true
    case 'first_message':
      return true
    case 'keyword': {
      if (!trigger.keywords || trigger.keywords.length === 0) return false
      const compareText = trigger.caseSensitive ? text : text.toLowerCase()
      return trigger.keywords.some((kw) => {
        const compareKw = trigger.caseSensitive ? kw : kw.toLowerCase()
        switch (trigger.matchMode) {
          case 'exact':
            return compareText === compareKw
          case 'starts_with':
            return compareText.startsWith(compareKw)
          case 'contains':
          default:
            return compareText.includes(compareKw)
        }
      })
    }
    default:
      return false
  }
}

async function checkCooldown(rule, connectionId, phone) {
  if (!rule.conditions?.cooldownMinutes) return false
  const entry = await db.getCooldown(connectionId, phone, rule.id)
  if (!entry) return false
  const elapsed = Date.now() - entry.lastFiredAt
  return elapsed < rule.conditions.cooldownMinutes * 60 * 1000
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function sendStep(socket, jid, step, context) {
  const text = interpolate(step.content || step.text || '', context)

  if (step.type === 'text') {
    await socket.sendMessage(jid, { text })
  } else if (step.type === 'file') {
    const fileUrl = step.fileUrl
    if (!fileUrl) return
    const filePath = path.isAbsolute(fileUrl)
      ? fileUrl
      : path.join(UPLOADS_DIR, fileUrl)

    if (!existsSync(filePath)) {
      console.warn('[automationEngine] File not found:', filePath)
      return
    }

    const mimeType = mime.lookup(filePath) || 'application/octet-stream'
    const caption = interpolate(step.caption || '', context)

    if (mimeType.startsWith('image/')) {
      await socket.sendMessage(jid, { image: { url: filePath }, caption })
    } else if (mimeType.startsWith('video/')) {
      await socket.sendMessage(jid, { video: { url: filePath }, caption })
    } else if (mimeType.startsWith('audio/')) {
      await socket.sendMessage(jid, { audio: { url: filePath }, mimetype: mimeType })
    } else {
      await socket.sendMessage(jid, {
        document: { url: filePath },
        mimetype: mimeType,
        fileName: path.basename(filePath),
        caption,
      })
    }
  }
}

async function executeResponse(socket, jid, rule, context) {
  const response = rule.response
  if (!response) return

  if (response.type === 'text') {
    const text = interpolate(response.text || '', context)
    await socket.sendMessage(jid, { text })
  } else if (response.type === 'file') {
    await sendStep(socket, jid, { type: 'file', fileUrl: response.fileUrl, caption: response.caption }, context)
  } else if (response.type === 'sequence') {
    for (const step of response.sequence || []) {
      if (step.delayMs > 0) await delay(step.delayMs)
      await sendStep(socket, jid, step, context)
    }
  }
}

/**
 * Resolve a unidade vinculada à regra, com fallback para a primeira unidade do negócio
 */
function resolveUnit(business, unitId) {
  const units = business.units || []
  if (!unitId) return units[0] || null
  return units.find((u) => u.id === unitId) || units[0] || null
}

/**
 * Ponto de entrada do motor de automação — chamado pelo Baileys a cada mensagem
 */
export async function processIncomingMessage(connectionId, socket, msg, sendJid) {
  if (msg.key?.fromMe) return

  const jid = msg.key?.remoteJid
  if (!jid) return

  if (isGroup(jid)) return

  // sendJid: passado pelo baileys — usa @lid quando disponível para roteamento correto
  sendJid = sendJid || jid

  emit('connection:message_received', {
    connectionId,
    from: jid,
    body: getMessageText(msg),
    timestamp: msg.messageTimestamp,
  })

  const lockKey = `${connectionId}:${jid}`
  if (processingLock.has(lockKey)) return
  processingLock.add(lockKey)

  try {
    const rules = await db.getRulesByConnection(connectionId)
    const business = await db.getBusiness()
    const phone = normalizePhone(jid)
    const text = getMessageText(msg)

    for (const rule of rules) {
      if (rule.trigger.type === 'first_message') {
        const prior = await db.getContactFirstMessage(connectionId, phone)
        if (prior) continue
      }

      if (!matchesTrigger(rule, text)) continue
      if (!checkHours(rule.conditions)) continue
      if (!checkDays(rule.conditions)) continue

      const cooled = await checkCooldown(rule, connectionId, phone)
      if (cooled) continue

      if (rule.conditions?.onlyOnce) {
        const prior = await db.getCooldown(connectionId, phone, rule.id)
        if (prior) continue
      }

      // Resolve a unidade para esta regra
      const unit = resolveUnit(business, rule.unitId)

      const context = {
        business,
        unit,
        contact: {
          name: msg.pushName || '',
          phone,
        },
      }

      emit('automation:triggered', {
        connectionId,
        ruleId: rule.id,
        ruleName: rule.name,
        phone,
        matchedText: text,
        unitName: unit?.name || null,
      })

      try {
        await executeResponse(socket, sendJid, rule, context)
        await db.setCooldown(connectionId, phone, rule.id)
        await db.addAutomationLog({
          connectionId,
          ruleId: rule.id,
          ruleName: rule.name,
          phone,
          responseType: rule.response?.type,
          unitId: rule.unitId || null,
          unitName: unit?.name || null,
          status: 'sent',
        })
        emit('automation:sent', { connectionId, ruleId: rule.id, phone, responseType: rule.response?.type })
      } catch (err) {
        await db.addAutomationLog({
          connectionId,
          ruleId: rule.id,
          ruleName: rule.name,
          phone,
          responseType: rule.response?.type,
          status: 'error',
          error: err.message,
        })
        emit('automation:error', { connectionId, ruleId: rule.id, phone, error: err.message })
      }

      break
    }
  } finally {
    processingLock.delete(lockKey)
  }
}
