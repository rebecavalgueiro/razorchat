import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  isLidUser,
  Browsers,
  USyncQuery,
  USyncUser,
} from '@whiskeysockets/baileys'
import { Boom } from '@hapi/boom'
import QRCode from 'qrcode'
import path from 'path'
import fs from 'fs/promises'
import { existsSync, mkdirSync } from 'fs'
import { fileURLToPath } from 'url'
import pino from 'pino'
import * as db from '../db/db.js'
import { processIncomingMessage } from './automationEngine.js'
import { handleLeadUpsert } from './leadService.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SESSIONS_DIR = path.join(__dirname, '../../sessions')

// connectionId -> { socket, retries, reconnecting }
const instances = new Map()

// Mapeamento LID → phone por conexão, construído via contacts events + USync lookup
const lidPhoneMap = new Map() // connectionId → Map<lidNum, phone>

// Resolve um @lid para o telefone real via USync query ao WhatsApp
async function resolveLidViaUSync(socket, lidJid) {
  try {
    const query = new USyncQuery().withContactProtocol().withLIDProtocol()
    query.withUser(new USyncUser().withLid(lidJid))
    const result = await socket.executeUSyncQuery(query)
    if (result?.list?.length) {
      const entry = result.list[0]
      // entry.id = phone@s.whatsapp.net, entry.lid = lidNum@lid
      if (entry.id && !isLidUser(entry.id)) {
        return entry.id.replace(/@.+$/, '').replace(/[^0-9]/g, '')
      }
    }
  } catch (err) {
    console.error('[baileys] resolveLidViaUSync error:', err.message)
  }
  return null
}

let _io = null

export function setIO(io) {
  _io = io
}

function emit(event, data) {
  if (_io) _io.emit(event, data)
}

function getSessionPath(connectionId) {
  return path.join(SESSIONS_DIR, connectionId)
}

function silentLogger() {
  return pino({ level: 'silent' })
}

/**
 * Cria e inicializa uma instância Baileys para um connectionId
 */
export async function createInstance(connectionId) {
  if (instances.has(connectionId)) {
    await destroyInstance(connectionId)
  }

  const sessionPath = getSessionPath(connectionId)
  if (!existsSync(sessionPath)) mkdirSync(sessionPath, { recursive: true })

  await _startSocket(connectionId, 0)
}

async function _startSocket(connectionId, retryCount) {
  const sessionPath = getSessionPath(connectionId)
  const { state, saveCreds } = await useMultiFileAuthState(sessionPath)
  const { version } = await fetchLatestBaileysVersion()

  const socket = makeWASocket({
    version,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, silentLogger()),
    },
    browser: Browsers.ubuntu('Chrome'),
    logger: silentLogger(),
    printQRInTerminal: false,
    generateHighQualityLinkPreview: false,
    syncFullHistory: false,
    markOnlineOnConnect: false,
  })

  if (!lidPhoneMap.has(connectionId)) lidPhoneMap.set(connectionId, new Map())
  const lidMap = lidPhoneMap.get(connectionId)

  // Carregar mapeamentos persistidos do disco
  try {
    const persisted = await db.loadLidMap(connectionId)
    for (const [lid, phone] of persisted) {
      if (!lidMap.has(lid)) lidMap.set(lid, phone)
    }
    if (persisted.size > 0) console.log(`[baileys] Loaded ${persisted.size} LID mappings from disk for ${connectionId}`)
  } catch (err) {
    console.error('[baileys] Failed to load LID map from disk:', err.message)
  }

  // Capturar mapeamento LID → phone em todos os eventos de contatos
  const indexContacts = (contacts = []) => {
    for (const c of contacts) {
      // Formato A: c.id = phone@s.whatsapp.net, c.lid = num@lid
      if (c.id && c.lid && !isLidUser(c.id)) {
        const lid = c.lid.replace(/@.+$/, '')
        const phone = c.id.replace(/@.+$/, '').replace(/[^0-9]/g, '')
        if (lid && phone && !lidMap.has(lid)) {
          lidMap.set(lid, phone)
          db.saveLidEntry(connectionId, lid, phone).catch(() => {})
        }
      }
      // Formato B: c.id = num@lid, c.phoneNumber separado
      if (c.id && isLidUser(c.id) && c.phoneNumber) {
        const lid = c.id.replace(/@.+$/, '')
        const phone = c.phoneNumber.replace(/[^0-9]/g, '')
        if (lid && phone && !lidMap.has(lid)) {
          lidMap.set(lid, phone)
          db.saveLidEntry(connectionId, lid, phone).catch(() => {})
        }
      }
    }
  }

  instances.set(connectionId, { socket, retries: retryCount, reconnecting: false })

  // Usar socket.ev.process — API correta do Baileys 6.7.x para eventos bufferizados
  socket.ev.process(async (events) => {
    // Credenciais
    if (events['creds.update']) {
      await saveCreds()
    }

    // Mapeamento LID → telefone real via chats.phoneNumberShare
    if (events['chats.phoneNumberShare']) {
      const { lid, jid } = events['chats.phoneNumberShare']
      if (lid && jid) {
        const lidNum = lid.replace(/@.+$/, '')
        const phone = jid.replace(/@.+$/, '').replace(/[^0-9]/g, '')
        if (lidNum && phone) {
          lidMap.set(lidNum, phone)
          db.saveLidEntry(connectionId, lidNum, phone).catch(() => {})
          console.log(`[baileys] LID mapeado: ${lidNum} → ${phone}`)
        }
      }
    }

    // Mapeamento via contacts
    if (events['contacts.upsert']) indexContacts(events['contacts.upsert'])
    if (events['contacts.update']) indexContacts(events['contacts.update'])
    if (events['messaging-history.set']) indexContacts(events['messaging-history.set'].contacts || [])
    if (events['chats.upsert']) {
      for (const ch of events['chats.upsert']) {
        if (ch.id && ch.lid && !isLidUser(ch.id)) {
          const lid = ch.lid.replace(/@.+$/, '')
          const phone = ch.id.replace(/@.+$/, '').replace(/[^0-9]/g, '')
          if (lid && phone && !lidMap.has(lid)) {
            lidMap.set(lid, phone)
            db.saveLidEntry(connectionId, lid, phone).catch(() => {})
          }
        }
      }
    }

    // Conexão
    if (events['connection.update']) {
      const { connection, lastDisconnect, qr } = events['connection.update']

      if (qr) {
        try {
          const qrBase64 = await QRCode.toDataURL(qr)
          emit('connection:qr', { connectionId, qr: qrBase64 })
          await db.updateConnection(connectionId, { status: 'qr_pending', qr: qrBase64 })
        } catch (err) {
          console.error('[baileys] QR error:', err.message)
        }
      }

      if (connection === 'open') {
        const phone =
          socket.user?.id?.replace(/:[^@]+@/, '@').split('@')[0] ||
          socket.user?.id ||
          ''
        emit('connection:ready', { connectionId, phone })
        await db.updateConnection(connectionId, {
          status: 'connected',
          phone,
          qr: null,
          connectedAt: new Date().toISOString(),
        })
        instances.set(connectionId, { socket, retries: 0, reconnecting: false })
        console.log(`[baileys] Connection ready: ${connectionId} (${phone})`)
      }

      if (connection === 'close') {
        const statusCode = (lastDisconnect?.error instanceof Boom)
          ? lastDisconnect.error.output?.statusCode
          : 0

        const loggedOut = statusCode === DisconnectReason.loggedOut
        const inst = instances.get(connectionId)

        emit('connection:disconnected', { connectionId })
        await db.updateConnection(connectionId, { status: 'disconnected', qr: null })
        console.log(`[baileys] Connection closed: ${connectionId}, statusCode=${statusCode}`)

        if (!loggedOut && inst && inst.retries < 3) {
          const delay = Math.pow(2, inst.retries) * 3000
          console.log(`[baileys] Reconnecting in ${delay}ms (attempt ${inst.retries + 1})...`)
          instances.set(connectionId, { ...inst, reconnecting: true })
          setTimeout(() => {
            _startSocket(connectionId, (inst.retries || 0) + 1)
          }, delay)
        } else {
          instances.delete(connectionId)
        }
      }
    }

    // Mensagens
    if (events['messages.upsert']) {
      const { messages, type } = events['messages.upsert']
      console.log('[baileys] messages.upsert type=%s count=%d', type, messages.length)
      if (type !== 'notify' && type !== 'append') return

      for (const msg of messages) {
        const isFromMe = !!msg.key?.fromMe

        // Resolver LID → telefone real
        const rawJid = msg.key?.remoteJid || ''
        if (rawJid.endsWith('@lid')) {
          const lid = rawJid.replace('@lid', '')
          let phone = lidMap.get(lid)

          if (!phone) {
            // Tentar resolver via USync query ao WhatsApp
            phone = await resolveLidViaUSync(socket, rawJid)
            if (phone) {
              lidMap.set(lid, phone)
              db.saveLidEntry(connectionId, lid, phone).catch(() => {})
              console.log('[baileys] LID resolvido via USync:', lid, '->', phone)
            }
          }

          if (phone) {
            msg.key.remoteJid = `${phone}@s.whatsapp.net`
          } else {
            // LID não resolvido — usar número LID como fallback
            msg.key.remoteJid = `${lid}@s.whatsapp.net`
          }
        }

        // JID para envio: @lid original quando disponível (roteamento correto),
        // senão usa o remoteJid já processado acima
        const sendJid = rawJid.endsWith('@lid') ? rawJid : msg.key.remoteJid

        // Automação só processa mensagens recebidas
        if (!isFromMe && type === 'notify') {
          try {
            await processIncomingMessage(connectionId, socket, msg, sendJid)
          } catch (err) {
            console.error('[baileys] Automation error:', err.message)
          }
        }

        // CRM registra todas as mensagens
        try {
          await handleLeadUpsert(connectionId, msg, sendJid)
        } catch (err) {
          console.error('[baileys] Lead upsert error:', err.message)
        }
      }
    }
  })
}

/**
 * Destroi/desconecta uma instância
 */
export async function destroyInstance(connectionId) {
  const inst = instances.get(connectionId)
  if (inst?.socket) {
    try {
      await inst.socket.logout()
    } catch {}
    try {
      inst.socket.end()
    } catch {}
  }
  instances.delete(connectionId)
  lidPhoneMap.delete(connectionId)

  // Remove session files
  const sessionPath = getSessionPath(connectionId)
  try {
    await fs.rm(sessionPath, { recursive: true, force: true })
  } catch {}
}

/**
 * Retorna instância de socket para um connectionId
 */
export function getInstance(connectionId) {
  return instances.get(connectionId)?.socket || null
}

/**
 * Retorna todos os connectionIds ativos
 */
export function getActiveConnections() {
  return [...instances.keys()]
}

/**
 * Reinicializa conexões persistidas no banco ao iniciar o servidor
 */
export async function restoreConnections() {
  const connections = await db.getConnections()
  for (const conn of connections) {
    if (conn.status === 'connected' || conn.status === 'qr_pending') {
      console.log(`[baileys] Restoring connection: ${conn.id}`)
      try {
        await createInstance(conn.id)
      } catch (err) {
        console.error(`[baileys] Failed to restore ${conn.id}:`, err.message)
      }
    }
  }
}
