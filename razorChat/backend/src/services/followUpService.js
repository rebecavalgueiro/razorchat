import cron from 'node-cron'
import * as db from '../db/db.js'
import { interpolate } from './templateEngine.js'
import { getInstance } from './baileys.js'
import path from 'path'
import { fileURLToPath } from 'url'
import mime from 'mime-types'
import { existsSync } from 'fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const UPLOADS_DIR = path.join(__dirname, '../uploads')

let _io = null
export function setIO(io) { _io = io }
function emit(event, data) { if (_io) _io.emit(event, data) }

export function startFollowUpScheduler() {
  // Roda a cada minuto
  cron.schedule('* * * * *', async () => {
    try {
      await processPendingFollowUps()
    } catch (err) {
      console.error('[followUpService] Scheduler error:', err.message)
    }
  })
  console.log('[followUpService] Scheduler iniciado (a cada minuto)')
}

async function processPendingFollowUps() {
  const pending = await db.getPendingFollowUps()
  if (pending.length === 0) return

  for (const fu of pending) {
    try {
      const lead = await db.getLead(fu.leadId)
      if (!lead) {
        await db.updateFollowUp(fu.id, { status: 'failed', error: 'Lead não encontrado' })
        continue
      }

      const socket = getInstance(fu.connectionId)
      if (!socket) {
        await db.updateFollowUp(fu.id, { status: 'failed', error: 'Conexão não disponível' })
        continue
      }

      const business = await db.getBusiness()
      const context = {
        business,
        contact: { name: lead.name, phone: lead.phone },
      }
      const jid = lead.jid || `${lead.phone}@s.whatsapp.net`
      const now = new Date().toISOString()

      if (fu.type === 'text' || !fu.type) {
        const text = interpolate(fu.message || '', context)
        await socket.sendMessage(jid, { text })

        const message = { id: `msg_${Date.now()}`, leadId: lead.id, from: 'us', body: text, type: 'text', timestamp: now }
        await db.saveLeadMessage(message)
        emit('lead:message', { leadId: lead.id, message })
      } else if (fu.type === 'file' && fu.fileUrl) {
        const filePath = path.isAbsolute(fu.fileUrl) ? fu.fileUrl : path.join(UPLOADS_DIR, fu.fileUrl)
        if (existsSync(filePath)) {
          const mimeType = mime.lookup(filePath) || 'application/octet-stream'
          const cap = interpolate(fu.caption || '', context)
          if (mimeType.startsWith('image/')) await socket.sendMessage(jid, { image: { url: filePath }, caption: cap })
          else await socket.sendMessage(jid, { document: { url: filePath }, mimetype: mimeType, fileName: path.basename(filePath), caption: cap })

          const message = { id: `msg_${Date.now()}`, leadId: lead.id, from: 'us', body: cap, type: 'file', timestamp: now }
          await db.saveLeadMessage(message)
          emit('lead:message', { leadId: lead.id, message })
        }
      }

      const sentAt = now
      await db.updateFollowUp(fu.id, { status: 'sent', sentAt })
      const updatedLead = await db.updateLead(lead.id, {
        lastMessageAt: sentAt,
        lastMessageFrom: 'us',
        lastMessageBody: fu.message || '[arquivo]',
      })

      emit('followup:sent', { followUpId: fu.id, leadId: fu.leadId })
      emit('lead:updated', updatedLead)
    } catch (err) {
      console.error(`[followUpService] Failed ${fu.id}:`, err.message)
      await db.updateFollowUp(fu.id, { status: 'failed', error: err.message })
      emit('followup:failed', { followUpId: fu.id, leadId: fu.leadId, error: err.message })
    }
  }
}
