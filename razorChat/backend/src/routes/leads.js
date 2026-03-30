import { Router } from 'express'
import multer from 'multer'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { fileURLToPath } from 'url'
import mime from 'mime-types'
import * as db from '../db/db.js'
import { getInstance } from '../services/baileys.js'
import { sendMessageToLead } from '../services/leadService.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const UPLOADS_DIR = path.join(__dirname, '../uploads')

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (req, file, cb) => cb(null, `${uuidv4()}${path.extname(file.originalname)}`),
})
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } })

const router = Router()

// GET /api/leads
router.get('/', async (req, res) => {
  try {
    const result = await db.getLeads(req.query)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/leads/:id
router.get('/:id', async (req, res) => {
  try {
    const lead = await db.getLead(req.params.id)
    if (!lead) return res.status(404).json({ error: 'Lead não encontrado' })
    res.json(lead)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/leads
router.post('/', async (req, res) => {
  try {
    const { phone, name, connectionId, column = 'novo_lead', tags = ['novo_lead'] } = req.body
    if (!phone) return res.status(400).json({ error: 'phone é obrigatório' })

    const existing = connectionId ? await db.findLeadByPhone(phone, connectionId) : null
    if (existing) return res.status(409).json({ error: 'Lead já existe', lead: existing })

    const now = new Date().toISOString()
    const lead = {
      id: `lead_${uuidv4().slice(0, 8)}`,
      phone, name: name || phone, connectionId: connectionId || null,
      column, tags, assignedTo: null,
      firstContactAt: now, lastMessageAt: now,
      lastMessageFrom: null, lastMessageBody: '',
      notes: '', archived: false,
      wonAt: null, lostAt: null, lostReason: null,
      customFields: {}, createdAt: now, updatedAt: now,
    }
    await db.createLead(lead)
    res.status(201).json(lead)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /api/leads/:id
router.put('/:id', async (req, res) => {
  try {
    const lead = await db.getLead(req.params.id)
    if (!lead) return res.status(404).json({ error: 'Lead não encontrado' })
    const updated = await db.updateLead(req.params.id, req.body)
    res.json(updated)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PATCH /api/leads/:id/column
router.patch('/:id/column', async (req, res) => {
  try {
    const { column } = req.body
    if (!column) return res.status(400).json({ error: 'column é obrigatório' })
    const updated = await db.updateLead(req.params.id, { column })
    if (!updated) return res.status(404).json({ error: 'Lead não encontrado' })
    res.json(updated)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PATCH /api/leads/:id/tags
router.patch('/:id/tags', async (req, res) => {
  try {
    const { tags } = req.body
    const updated = await db.updateLead(req.params.id, { tags })
    if (!updated) return res.status(404).json({ error: 'Lead não encontrado' })
    res.json(updated)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PATCH /api/leads/:id/archive
router.patch('/:id/archive', async (req, res) => {
  try {
    const lead = await db.getLead(req.params.id)
    if (!lead) return res.status(404).json({ error: 'Lead não encontrado' })
    const updated = await db.updateLead(req.params.id, { archived: !lead.archived })
    res.json(updated)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/leads/:id
router.delete('/:id', async (req, res) => {
  try {
    const lead = await db.getLead(req.params.id)
    if (!lead) return res.status(404).json({ error: 'Lead não encontrado' })
    await db.deleteLead(req.params.id)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/leads/:id/messages
router.get('/:id/messages', async (req, res) => {
  try {
    const messages = await db.getLeadMessages(req.params.id, Number(req.query.limit) || 100)
    res.json(messages)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/leads/:id/send  (text)
router.post('/:id/send', upload.single('file'), async (req, res) => {
  try {
    const lead = await db.getLead(req.params.id)
    if (!lead) return res.status(404).json({ error: 'Lead não encontrado' })

    const socket = getInstance(lead.connectionId)
    if (!socket) return res.status(400).json({ error: 'Conexão não disponível' })

    let type = req.body.type || 'text'
    let fileUrl = null

    if (req.file) {
      type = 'file'
      fileUrl = req.file.filename
      const jid = lead.jid || `${lead.phone}@s.whatsapp.net`
      const filePath = path.join(UPLOADS_DIR, req.file.filename)
      const mimeType = mime.lookup(filePath) || 'application/octet-stream'
      const cap = req.body.caption || ''

      if (mimeType.startsWith('image/')) await socket.sendMessage(jid, { image: { url: filePath }, caption: cap })
      else if (mimeType.startsWith('video/')) await socket.sendMessage(jid, { video: { url: filePath }, caption: cap })
      else await socket.sendMessage(jid, { document: { url: filePath }, mimetype: mimeType, fileName: req.file.originalname, caption: cap })

      const now = new Date().toISOString()
      const message = { id: `msg_${Date.now()}`, leadId: lead.id, from: 'us', body: cap, type: 'file', mediaUrl: fileUrl, timestamp: now }
      await db.saveLeadMessage(message)
      await db.updateLead(lead.id, { lastMessageAt: now, lastMessageFrom: 'us', lastMessageBody: cap })
      return res.json({ success: true, message })
    }

    const message = await sendMessageToLead(req.params.id, {
      text: req.body.text || '',
      type: 'text',
    }, socket)
    res.json({ success: true, message })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
