import * as db from '../db/db.js'
import { interpolate } from './templateEngine.js'

let _io = null
export function setIO(io) { _io = io }
function emit(event, data) { if (_io) _io.emit(event, data) }

function uid() {
  return `lead_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

function msgUid() {
  return `msg_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

function extractText(msg) {
  return (
    msg.message?.conversation ||
    msg.message?.extendedTextMessage?.text ||
    msg.message?.imageMessage?.caption ||
    msg.message?.documentMessage?.caption ||
    msg.message?.videoMessage?.caption ||
    ''
  )
}

function detectType(msg) {
  if (msg.message?.imageMessage)    return 'image'
  if (msg.message?.videoMessage)    return 'video'
  if (msg.message?.audioMessage)    return 'audio'
  if (msg.message?.documentMessage) return 'document'
  return 'text'
}

/**
 * Chamado pelo Baileys a cada mensagem — cria ou atualiza o lead no CRM.
 */
export async function handleLeadUpsert(connectionId, msg, sendJidParam) {
  const jid = msg.key?.remoteJid || ''
  if (!jid.endsWith('@s.whatsapp.net')) return // ignorar grupos, broadcast, @lid e outros

  const phone = jid.replace('@s.whatsapp.net', '').replace(/[^0-9]/g, '')
  // sendJid passado diretamente pelo baileys (via parâmetro) — usa @lid quando disponível
  const lidJid = sendJidParam?.endsWith('@lid') ? sendJidParam : null
  // Se o LID NÃO foi resolvido, o número LID vira o "telefone" falso no jid
  const lidNum = lidJid ? lidJid.replace('@lid', '') : null
  const lidResolved = lidJid && !jid.startsWith(`${lidNum}@`)
  // sendJid: @lid para envio quando LID não resolvido, JID real quando resolvido
  const sendJid = sendJidParam || jid
  if (!phone) return

  const isFromMe = !!msg.key?.fromMe

  // Ignorar o próprio número da conexão
  const connection = await db.getConnection(connectionId)
  if (connection?.phone) {
    const ownPhone = connection.phone.replace(/[^0-9]/g, '')
    if (phone === ownPhone) return
  }

  const body = extractText(msg)
  const type = detectType(msg)
  const now = new Date().toISOString()

  let lead = await db.findLeadByPhone(phone, connectionId)

  // Se não achou pelo telefone, tenta pelo JID @lid original
  // Cobre dois casos: LID não resolvido (phone é o número LID)
  // e LID resolvido depois (phone mudou mas jid @lid ainda bate)
  if (!lead && lidJid) {
    lead = await db.findLeadByJid(lidJid, connectionId)
  }

  if (!lead) {
    // Novo lead
    lead = {
      id: uid(),
      phone,
      jid: sendJid,
      name: (!isFromMe && msg.pushName) ? msg.pushName : phone,
      connectionId,
      column: 'novo_lead',
      tags: ['novo_lead'],
      assignedTo: null,
      firstContactAt: now,
      lastMessageAt: now,
      lastMessageFrom: isFromMe ? 'us' : 'contact',
      lastMessageBody: body,
      notes: '',
      archived: false,
      wonAt: null,
      lostAt: null,
      lostReason: null,
      customFields: {},
      createdAt: now,
      updatedAt: now,
    }
    await db.createLead(lead)
    emit('lead:new', lead)
  } else {
    // Atualizar lead existente
    const updates = {
      lastMessageAt: now,
      lastMessageFrom: isFromMe ? 'us' : 'contact',
      lastMessageBody: body,
    }
    // Atualizar nome se pushName disponível
    if (!isFromMe && msg.pushName && msg.pushName !== lead.name) {
      updates.name = msg.pushName
    }
    // Atualizar JID se não tiver um
    if (!lead.jid) {
      updates.jid = sendJid
      if (lidResolved) updates.phone = phone
    } else if (lidResolved && (lead.jid.endsWith('@lid') || lead.phone === lidNum)) {
      // LID foi resolvido agora: atualizar para JID e telefone reais
      updates.jid = sendJid
      updates.phone = phone
    } else if (lidJid && !lead.jid.endsWith('@lid') && lead.phone === lidNum) {
      // Lead tem número LID como telefone e JID @s.whatsapp.net incorreto — corrigir para @lid
      updates.jid = lidJid
    }
    lead = await db.updateLead(lead.id, updates)
    emit('lead:updated', lead)
  }

  // Salvar mensagem no histórico apenas para mensagens recebidas.
  // Mensagens enviadas pelo CRM já são salvas por sendMessageToLead/rota de envio,
  // e o eco do Baileys (fromMe=true) causaria duplicação no chat.
  if (isFromMe) return

  const message = {
    id: msgUid(),
    leadId: lead.id,
    from: 'contact',
    body,
    type,
    mediaUrl: null,
    timestamp: now,
  }
  await db.saveLeadMessage(message)
  emit('lead:message', { leadId: lead.id, message })
}

/**
 * Envia mensagem para um lead via Baileys e registra no histórico
 */
export async function sendMessageToLead(leadId, { text, fileUrl, caption, type = 'text' }, socket) {
  const lead = await db.getLead(leadId)
  if (!lead) throw new Error('Lead não encontrado')

  const jid = lead.jid || `${lead.phone}@s.whatsapp.net`
  const business = await db.getBusiness()
  const context = { business, contact: { name: lead.name, phone: lead.phone } }

  const now = new Date().toISOString()
  let body = ''

  if (type === 'text') {
    body = interpolate(text || '', context)
    await socket.sendMessage(jid, { text: body })
  } else {
    // file types handled by caller via /api/leads/:id/send
    body = caption || ''
  }

  const message = {
    id: `msg_${Date.now().toString(36)}`,
    leadId,
    from: 'us',
    body,
    type,
    mediaUrl: fileUrl || null,
    timestamp: now,
  }
  await db.saveLeadMessage(message)
  await db.updateLead(leadId, {
    lastMessageAt: now,
    lastMessageFrom: 'us',
    lastMessageBody: body,
  })

  const updatedLead = await db.getLead(leadId)
  emit('lead:updated', updatedLead)
  emit('lead:message', { leadId, message })

  return message
}

/**
 * Quando automação de first_message dispara, mover lead de novo_lead para em_conversa
 */
export async function autoMoveLeadOnFirstReply(connectionId, phone) {
  const lead = await db.findLeadByPhone(phone, connectionId)
  if (lead && lead.column === 'novo_lead') {
    const updated = await db.updateLead(lead.id, { column: 'em_conversa' })
    emit('lead:updated', updated)
  }
}
