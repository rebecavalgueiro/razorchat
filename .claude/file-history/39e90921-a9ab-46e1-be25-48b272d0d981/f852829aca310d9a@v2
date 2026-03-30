import { Router } from 'express'
import * as db from '../db/db.js'
import { listAvailableVariables } from '../services/templateEngine.js'

const router = Router()

// GET /api/business
router.get('/', async (req, res) => {
  try {
    const business = await db.getBusiness()
    res.json(business)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /api/business
router.put('/', async (req, res) => {
  try {
    const data = req.body
    await db.saveBusiness(data)
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/business/variables
router.get('/variables', (req, res) => {
  res.json(listAvailableVariables())
})

export default router
