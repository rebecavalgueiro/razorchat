import { Router } from 'express'
import { v4 as uuidv4 } from 'uuid'
import * as db from '../db/db.js'

const router = Router()

router.get('/', async (req, res) => {
  try { res.json(await db.getColumns()) }
  catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/', async (req, res) => {
  try {
    const { label, color = '#6b7280' } = req.body
    if (!label) return res.status(400).json({ error: 'label é obrigatório' })
    const columns = await db.getColumns()
    const col = {
      id: `col_${uuidv4().slice(0, 8)}`,
      label, color,
      order: (columns[columns.length - 1]?.order || 0) + 1,
      isDefault: false,
    }
    await db.saveColumn(col)
    res.status(201).json(col)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.put('/:id', async (req, res) => {
  try {
    const { label, color } = req.body
    const updated = await db.updateColumn(req.params.id, { label, color })
    if (!updated) return res.status(404).json({ error: 'Coluna não encontrada' })
    res.json(updated)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.patch('/reorder', async (req, res) => {
  try {
    const { ids } = req.body
    await db.reorderColumns(ids)
    res.json({ success: true })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.delete('/:id', async (req, res) => {
  try {
    const { moveToId } = req.body
    const col = await db.getColumn(req.params.id)
    if (!col) return res.status(404).json({ error: 'Coluna não encontrada' })
    await db.deleteColumn(req.params.id, moveToId)
    res.json({ success: true })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

export default router
