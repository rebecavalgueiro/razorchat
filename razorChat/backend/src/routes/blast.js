import { Router } from 'express'
import multer from 'multer'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { fileURLToPath } from 'url'
import * as db from '../db/db.js'
import * as blastService from '../services/blastService.js'
import { getInstance } from '../services/baileys.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const UPLOADS_DIR = path.join(__dirname, '../uploads')

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${uuidv4()}${ext}`)
  },
})
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } })

const router = Router()

// POST /api/blast/text
router.post('/text', async (req, res) => {
  try {
    const { connectionId, numbersRaw, message, delayMs, scheduledAt } = req.body

    if (!connectionId) return res.status(400).json({ error: 'connectionId é obrigatório' })
    if (!message) return res.status(400).json({ error: 'message é obrigatório' })
    if (!numbersRaw) return res.status(400).json({ error: 'numbersRaw é obrigatório' })

    const socket = getInstance(connectionId)
    if (!socket) return res.status(400).json({ error: 'Conexão não está ativa' })

    const numbers = blastService.parseNumbers(numbersRaw)
    if (numbers.length === 0) return res.status(400).json({ error: 'Nenhum número válido encontrado' })

    const blastId = await blastService.startTextBlast({
      connectionId,
      numbers,
      message,
      delayMs: Number(delayMs) || 3000,
      scheduledAt: scheduledAt || null,
    })

    res.status(201).json({ blastId, total: numbers.length })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/blast/file
router.post('/file', upload.single('file'), async (req, res) => {
  try {
    const { connectionId, numbersRaw, caption, delayMs, scheduledAt } = req.body

    if (!connectionId) return res.status(400).json({ error: 'connectionId é obrigatório' })
    if (!req.file) return res.status(400).json({ error: 'Arquivo é obrigatório' })

    const socket = getInstance(connectionId)
    if (!socket) return res.status(400).json({ error: 'Conexão não está ativa' })

    const numbers = blastService.parseNumbers(numbersRaw || '')
    if (numbers.length === 0) return res.status(400).json({ error: 'Nenhum número válido encontrado' })

    const blastId = await blastService.startFileBlast({
      connectionId,
      numbers,
      fileUrl: req.file.filename,
      caption: caption || '',
      delayMs: Number(delayMs) || 3000,
      scheduledAt: scheduledAt || null,
    })

    res.status(201).json({ blastId, total: numbers.length })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/blast/history
router.get('/history', async (req, res) => {
  try {
    const history = await db.getBlastHistory()
    res.json(history)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/blast/:blastId
router.get('/:blastId', async (req, res) => {
  try {
    const blast = await db.getBlast(req.params.blastId)
    if (!blast) return res.status(404).json({ error: 'Disparo não encontrado' })
    res.json(blast)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/blast/:blastId/cancel
router.delete('/:blastId/cancel', async (req, res) => {
  try {
    const cancelled = blastService.cancelBlast(req.params.blastId)
    if (!cancelled) return res.status(404).json({ error: 'Disparo não encontrado ou já finalizado' })
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /uploads/:filename — serve arquivos de upload
router.get('/uploads/:filename', (req, res) => {
  const filePath = path.join(UPLOADS_DIR, req.params.filename)
  res.sendFile(filePath)
})

export default router
