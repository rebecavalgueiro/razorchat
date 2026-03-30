import { Router } from 'express'
import * as metrics from '../services/metricsService.js'

const router = Router()

router.get('/leads', async (req, res) => {
  try {
    const result = await metrics.getLeadMetrics(req.query)
    res.json(result)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.get('/leads/timeline', async (req, res) => {
  try {
    const result = await metrics.getLeadsTimeline(req.query)
    res.json(result)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.get('/leads/by-column', async (req, res) => {
  try {
    const result = await metrics.getLeadsByColumn(req.query)
    res.json(result)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.get('/leads/by-tag', async (req, res) => {
  try {
    const result = await metrics.getLeadsByTag(req.query)
    res.json(result)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.get('/leads/no-reply', async (req, res) => {
  try {
    const result = await metrics.getNoReplyLeads(req.query)
    res.json(result)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

export default router
