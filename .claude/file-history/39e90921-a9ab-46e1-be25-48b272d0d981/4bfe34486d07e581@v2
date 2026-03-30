import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'
import * as db from '../db/db.js'

const router = Router()

router.get('/', async (req, res) => {
  try { res.json(await db.getTags()) }
  catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/', async (req, res) => {
  try {
    const { label, color = '#6b7280' } = req.body
    if (!label) return res.status(400).json({ error: 'label é obrigatório' })
    const tag = { id: `tag_${uuidv4().slice(0, 8)}`, label, color }
    await db.saveTag(tag)
    res.status(201).json(tag)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.put('/:id', async (req, res) => {
  try {
    const updated = await db.updateTag(req.params.id, req.body)
    if (!updated) return res.status(404).json({ error: 'Tag não encontrada' })
    res.json(updated)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.delete('/:id', async (req, res) => {
  try {
    await db.deleteTag(req.params.id)
    res.json({ success: true })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

export default router
