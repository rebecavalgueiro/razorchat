import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'
import * as db from '../db/db.js'
import * as baileys from '../services/baileys.js'

const router = Router()

// GET /api/connections
router.get('/', async (req, res) => {
  try {
    const connections = await db.getConnections()
    const rules = await db.getRules()
    const result = connections.map((c) => ({
      ...c,
      rulesCount: rules.filter((r) => r.connectionId === c.id).length,
    }))
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/connections
router.post('/', async (req, res) => {
  try {
    const { name } = req.body
    if (!name) return res.status(400).json({ error: 'Nome é obrigatório' })

    const id = `conn_${uuidv4().slice(0, 8)}`
    const conn = {
      id,
      name,
      status: 'qr_pending',
      phone: null,
      qr: null,
      createdAt: new Date().toISOString(),
      connectedAt: null,
    }

    await db.saveConnection(conn)
    await baileys.createInstance(id)

    res.status(201).json(conn)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/connections/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const conn = await db.getConnection(id)
    if (!conn) return res.status(404).json({ error: 'Conexão não encontrada' })

    await baileys.destroyInstance(id)
    await db.deleteConnection(id)

    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/connections/:id/qr
router.get('/:id/qr', async (req, res) => {
  try {
    const conn = await db.getConnection(req.params.id)
    if (!conn) return res.status(404).json({ error: 'Conexão não encontrada' })
    if (!conn.qr) return res.status(204).json({ qr: null })
    res.json({ qr: conn.qr })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/connections/:id/status
router.get('/:id/status', async (req, res) => {
  try {
    const conn = await db.getConnection(req.params.id)
    if (!conn) return res.status(404).json({ error: 'Conexão não encontrada' })
    res.json({ status: conn.status, phone: conn.phone })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/connections/:id/reconnect
router.post('/:id/reconnect', async (req, res) => {
  try {
    const { id } = req.params
    const conn = await db.getConnection(id)
    if (!conn) return res.status(404).json({ error: 'Conexão não encontrada' })

    await baileys.createInstance(id)
    res.json({ success: true, message: 'Reconexão iniciada' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
