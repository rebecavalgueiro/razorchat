import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'
import * as db from '../db/db.js'

const router = Router()

// GET /api/followups
router.get('/', async (req, res) => {
  try {
    const list = await db.getFollowUps(req.query)
    res.json(list)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// POST /api/followups — aceita leadId único ou array de leadIds
router.post('/', async (req, res) => {
  try {
    const {
      leadId, leadIds,
      connectionId,
      scheduledAt,
      message,
      type = 'text',
      fileUrl = null,
      caption = null,
      delayMinutes = null,
    } = req.body

    const ids = leadIds || (leadId ? [leadId] : [])
    if (ids.length === 0) return res.status(400).json({ error: 'leadId ou leadIds obrigatório' })

    const now = new Date()
    let scheduledDate
    if (delayMinutes) {
      scheduledDate = new Date(now.getTime() + Number(delayMinutes) * 60000).toISOString()
    } else if (scheduledAt) {
      scheduledDate = new Date(scheduledAt).toISOString()
    } else {
      return res.status(400).json({ error: 'scheduledAt ou delayMinutes é obrigatório' })
    }

    const created = []
    for (const lid of ids) {
      // Limit 3 pending per lead
      const pending = await db.countPendingFollowUpsForLead(lid)
      if (pending >= 3) continue

      const lead = await db.getLead(lid)
      if (!lead) continue

      const fu = {
        id: `fu_${uuidv4().slice(0, 8)}`,
        leadId: lid,
        connectionId: connectionId || lead.connectionId,
        scheduledAt: scheduledDate,
        message: message || '',
        type,
        fileUrl,
        caption,
        status: 'pending',
        sentAt: null,
        createdAt: now.toISOString(),
      }
      await db.createFollowUp(fu)
      created.push(fu)
    }

    res.status(201).json({ created: created.length, followUps: created })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// DELETE /api/followups/:id
router.delete('/:id', async (req, res) => {
  try {
    const fu = await db.getFollowUp(req.params.id)
    if (!fu) return res.status(404).json({ error: 'Follow-up não encontrado' })
    await db.updateFollowUp(req.params.id, { status: 'cancelled' })
    res.json({ success: true })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

export default router
