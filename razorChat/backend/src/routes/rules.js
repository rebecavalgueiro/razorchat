import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'
import * as db from '../db/db.js'

const router = Router()

// GET /api/rules
router.get('/', async (req, res) => {
  try {
    const { connectionId } = req.query
    let rules = await db.getRules()
    if (connectionId) rules = rules.filter((r) => r.connectionId === connectionId)
    rules.sort((a, b) => (a.priority || 99) - (b.priority || 99))
    res.json(rules)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/rules/:id
router.get('/:id', async (req, res) => {
  try {
    const rule = await db.getRule(req.params.id)
    if (!rule) return res.status(404).json({ error: 'Regra não encontrada' })
    res.json(rule)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/rules
router.post('/', async (req, res) => {
  try {
    const body = req.body
    const rule = {
      id: `rule_${uuidv4().slice(0, 8)}`,
      name: body.name || 'Nova Regra',
      enabled: body.enabled ?? true,
      connectionId: body.connectionId || null,
      trigger: body.trigger || { type: 'keyword', keywords: [], matchMode: 'contains', caseSensitive: false },
      conditions: body.conditions || {},
      response: body.response || { type: 'text', text: '' },
      priority: body.priority ?? 10,
      createdAt: new Date().toISOString(),
    }
    await db.saveRule(rule)
    res.status(201).json(rule)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /api/rules/:id
router.put('/:id', async (req, res) => {
  try {
    const existing = await db.getRule(req.params.id)
    if (!existing) return res.status(404).json({ error: 'Regra não encontrada' })
    const updated = await db.updateRule(req.params.id, { ...req.body, updatedAt: new Date().toISOString() })
    res.json(updated)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE /api/rules/:id
router.delete('/:id', async (req, res) => {
  try {
    const existing = await db.getRule(req.params.id)
    if (!existing) return res.status(404).json({ error: 'Regra não encontrada' })
    await db.deleteRule(req.params.id)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PATCH /api/rules/:id/toggle
router.patch('/:id/toggle', async (req, res) => {
  try {
    const rule = await db.getRule(req.params.id)
    if (!rule) return res.status(404).json({ error: 'Regra não encontrada' })
    const updated = await db.updateRule(req.params.id, { enabled: !rule.enabled })
    res.json(updated)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/rules/:id/duplicate
router.post('/:id/duplicate', async (req, res) => {
  try {
    const rule = await db.getRule(req.params.id)
    if (!rule) return res.status(404).json({ error: 'Regra não encontrada' })
    const clone = {
      ...rule,
      id: `rule_${uuidv4().slice(0, 8)}`,
      name: `${rule.name} (cópia)`,
      enabled: false,
      createdAt: new Date().toISOString(),
    }
    await db.saveRule(clone)
    res.status(201).json(clone)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /api/rules/reorder — recebe array de { id, priority }
router.put('/reorder/batch', async (req, res) => {
  try {
    const { items } = req.body
    for (const { id, priority } of items) {
      await db.updateRule(id, { priority })
    }
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
