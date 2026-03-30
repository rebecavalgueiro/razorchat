import { v4 as uuidv4 } from 'uuid'
import * as db from '../db/db.js'
import { interpolate } from './templateEngine.js'
import { getInstance } from './baileys.js'
import { existsSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import mime from 'mime-types'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const UPLOADS_DIR = path.join(__dirname, '../uploads')

// blastId -> { cancel: true/false }
const activeBlasts = new Map()

let _io = null
export function setIO(io) {
  _io = io
}

function emit(event, data) {
  if (_io) _io.emit(event, data)
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Normaliza número de telefone para o formato internacional
 */
export function normalizePhone(raw) {
  let n = String(raw).replace(/[^0-9]/g, '')
  // Remove leading 0
  if (n.startsWith('0')) n = n.substring(1)
  // Add Brazil DDI if needed
  if (n.length === 10 || n.length === 11) n = '55' + n
  return n
}

/**
 * Remove duplicatas e normaliza lista de números
 */
export function parseNumbers(raw) {
  const lines = raw.split(/[\n,;]+/).map((l) => l.trim()).filter(Boolean)
  const normalized = lines.map(normalizePhone)
  return [...new Set(normalized)].filter((n) => n.length >= 10)
}

/**
 * Inicia disparo em massa de texto
 */
export async function startTextBlast({ connectionId, numbers, message, delayMs = 3000, scheduledAt = null }) {
  const blastId = `blast_${uuidv4()}`
  const business = await db.getBusiness()

  const blast = {
    id: blastId,
    connectionId,
    type: 'text',
    total: numbers.length,
    sent: 0,
    failed: 0,
    status: scheduledAt ? 'scheduled' : 'running',
    message,
    delayMs,
    scheduledAt,
    startedAt: new Date().toISOString(),
    results: [],
  }

  await db.saveBlast(blast)

  if (scheduledAt && new Date(scheduledAt) > new Date()) {
    _scheduleBlast(blastId, new Date(scheduledAt), () =>
      _runTextBlast(blastId, connectionId, numbers, message, delayMs, business)
    )
  } else {
    _runTextBlast(blastId, connectionId, numbers, message, delayMs, business)
  }

  return blastId
}

/**
 * Inicia disparo em massa de arquivo
 */
export async function startFileBlast({ connectionId, numbers, fileUrl, caption, delayMs = 3000, scheduledAt = null }) {
  const blastId = `blast_${uuidv4()}`
  const business = await db.getBusiness()

  const blast = {
    id: blastId,
    connectionId,
    type: 'file',
    total: numbers.length,
    sent: 0,
    failed: 0,
    status: scheduledAt ? 'scheduled' : 'running',
    fileUrl,
    caption,
    delayMs,
    scheduledAt,
    startedAt: new Date().toISOString(),
    results: [],
  }

  await db.saveBlast(blast)

  if (scheduledAt && new Date(scheduledAt) > new Date()) {
    _scheduleBlast(blastId, new Date(scheduledAt), () =>
      _runFileBlast(blastId, connectionId, numbers, fileUrl, caption, delayMs, business)
    )
  } else {
    _runFileBlast(blastId, connectionId, numbers, fileUrl, caption, delayMs, business)
  }

  return blastId
}

function _scheduleBlast(blastId, date, fn) {
  const ms = date.getTime() - Date.now()
  if (ms <= 0) {
    fn()
    return
  }
  setTimeout(() => {
    if (activeBlasts.get(blastId)?.cancelled) return
    fn()
  }, ms)
}

async function _runTextBlast(blastId, connectionId, numbers, message, delayMs, business) {
  activeBlasts.set(blastId, { cancelled: false })
  const startTime = Date.now()

  await db.saveBlast({ id: blastId, status: 'running', startedAt: new Date().toISOString() })

  let sent = 0
  let failed = 0
  const results = []

  for (let i = 0; i < numbers.length; i++) {
    if (activeBlasts.get(blastId)?.cancelled) {
      emit('blast:cancelled', { blastId })
      await db.saveBlast({ id: blastId, status: 'cancelled', sent, failed, results })
      activeBlasts.delete(blastId)
      return
    }

    const phone = numbers[i]
    const jid = `${phone}@s.whatsapp.net`
    const socket = getInstance(connectionId)

    try {
      const text = interpolate(message, { business, contact: { phone } })
      await socket.sendMessage(jid, { text })
      sent++
      results.push({ phone, status: 'sent', timestamp: new Date().toISOString() })
    } catch (err) {
      failed++
      results.push({ phone, status: 'failed', error: err.message, timestamp: new Date().toISOString() })
    }

    emit('blast:progress', {
      blastId,
      total: numbers.length,
      sent,
      failed,
      current: phone,
      index: i + 1,
    })

    if (i < numbers.length - 1) await delay(delayMs)
  }

  const duration = Date.now() - startTime
  await db.saveBlast({ id: blastId, status: 'done', sent, failed, results, duration, finishedAt: new Date().toISOString() })
  emit('blast:done', { blastId, summary: { total: numbers.length, sent, failed, duration } })
  activeBlasts.delete(blastId)
}

async function _runFileBlast(blastId, connectionId, numbers, fileUrl, caption, delayMs, business) {
  activeBlasts.set(blastId, { cancelled: false })
  const startTime = Date.now()

  await db.saveBlast({ id: blastId, status: 'running', startedAt: new Date().toISOString() })

  let sent = 0
  let failed = 0
  const results = []

  const filePath = path.isAbsolute(fileUrl) ? fileUrl : path.join(UPLOADS_DIR, fileUrl)
  const mimeType = mime.lookup(filePath) || 'application/octet-stream'

  for (let i = 0; i < numbers.length; i++) {
    if (activeBlasts.get(blastId)?.cancelled) {
      emit('blast:cancelled', { blastId })
      await db.saveBlast({ id: blastId, status: 'cancelled', sent, failed, results })
      activeBlasts.delete(blastId)
      return
    }

    const phone = numbers[i]
    const jid = `${phone}@s.whatsapp.net`
    const socket = getInstance(connectionId)

    try {
      const cap = interpolate(caption || '', { business, contact: { phone } })

      if (mimeType.startsWith('image/')) {
        await socket.sendMessage(jid, { image: { url: filePath }, caption: cap })
      } else if (mimeType.startsWith('video/')) {
        await socket.sendMessage(jid, { video: { url: filePath }, caption: cap })
      } else if (mimeType.startsWith('audio/')) {
        await socket.sendMessage(jid, { audio: { url: filePath }, mimetype: mimeType })
      } else {
        await socket.sendMessage(jid, {
          document: { url: filePath },
          mimetype: mimeType,
          fileName: path.basename(filePath),
          caption: cap,
        })
      }

      sent++
      results.push({ phone, status: 'sent', timestamp: new Date().toISOString() })
    } catch (err) {
      failed++
      results.push({ phone, status: 'failed', error: err.message, timestamp: new Date().toISOString() })
    }

    emit('blast:progress', {
      blastId,
      total: numbers.length,
      sent,
      failed,
      current: phone,
      index: i + 1,
    })

    if (i < numbers.length - 1) await delay(delayMs)
  }

  const duration = Date.now() - startTime
  await db.saveBlast({ id: blastId, status: 'done', sent, failed, results, duration, finishedAt: new Date().toISOString() })
  emit('blast:done', { blastId, summary: { total: numbers.length, sent, failed, duration } })
  activeBlasts.delete(blastId)
}

/**
 * Cancela um disparo em andamento
 */
export function cancelBlast(blastId) {
  if (activeBlasts.has(blastId)) {
    activeBlasts.set(blastId, { cancelled: true })
    return true
  }
  return false
}
