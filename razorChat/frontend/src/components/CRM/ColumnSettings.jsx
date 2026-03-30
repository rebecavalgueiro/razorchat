import { useState, useEffect } from 'react'
import { X, Plus, Trash2, GripVertical } from 'lucide-react'
import { getColumns, createColumn, updateColumn, deleteColumn, reorderColumns } from '../../api/api.js'
import toast from 'react-hot-toast'

const COLORS = ['#3b82f6','#f59e0b','#25D366','#ef4444','#8b5cf6','#ec4899','#06b6d4','#f97316','#6b7280','#fbbf24']

export function ColumnSettings({ onClose, onColumnsChange }) {
  const [columns, setColumns] = useState([])
  const [newLabel, setNewLabel]   = useState('')
  const [newColor, setNewColor]   = useState('#3b82f6')
  const [editId, setEditId]       = useState(null)
  const [editLabel, setEditLabel] = useState('')
  const [deleteModal, setDeleteModal] = useState(null) // { id, label }
  const [moveToId, setMoveToId] = useState('')

  const load = async () => {
    const data = await getColumns()
    setColumns(data)
    onColumnsChange?.(data)
  }

  useEffect(() => { load() }, [])

  const handleCreate = async () => {
    if (!newLabel.trim()) return
    try {
      await createColumn({ label: newLabel.trim(), color: newColor })
      setNewLabel('')
      toast.success('Coluna criada')
      load()
    } catch (err) { toast.error(err.message) }
  }

  const handleSaveEdit = async (id) => {
    try {
      await updateColumn(id, { label: editLabel })
      setEditId(null)
      load()
    } catch (err) { toast.error(err.message) }
  }

  const handleDelete = async () => {
    if (!deleteModal) return
    try {
      await deleteColumn(deleteModal.id, moveToId || undefined)
      setDeleteModal(null)
      setMoveToId('')
      toast.success('Coluna removida')
      load()
    } catch (err) { toast.error(err.message) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-md mx-4 max-h-[85vh] flex flex-col animate-fade-in">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-display font-bold text-white">Gerenciar Colunas</h2>
          <button onClick={onClose} className="text-muted hover:text-white transition-colors"><X size={18} /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
          {columns.map((col, idx) => (
            <div key={col.id} className="flex items-center gap-3 p-3 bg-surface-2 border border-border rounded-xl">
              <GripVertical size={14} className="text-muted cursor-grab shrink-0" />
              <span className="w-3 h-3 rounded-full shrink-0" style={{ background: col.color }} />
              {editId === col.id ? (
                <input
                  className="input-field flex-1 text-sm py-1.5"
                  value={editLabel}
                  onChange={(e) => setEditLabel(e.target.value)}
                  onBlur={() => handleSaveEdit(col.id)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(col.id)}
                  autoFocus
                />
              ) : (
                <span
                  className="flex-1 text-sm text-white cursor-pointer hover:text-primary transition-colors"
                  onClick={() => { setEditId(col.id); setEditLabel(col.label) }}
                >
                  {col.label}
                </span>
              )}
              {!col.isDefault && (
                <button
                  onClick={() => setDeleteModal({ id: col.id, label: col.label })}
                  className="text-muted hover:text-danger transition-colors shrink-0"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Add new */}
        <div className="px-5 py-4 border-t border-border space-y-3">
          <div className="flex gap-2">
            <input
              className="input-field flex-1 text-sm"
              placeholder="Nova coluna..."
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />
            <button onClick={handleCreate} disabled={!newLabel.trim()} className="btn-primary px-3 py-2">
              <Plus size={15} />
            </button>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {COLORS.map((c) => (
              <button key={c} onClick={() => setNewColor(c)}
                className="w-5 h-5 rounded-full border-2 transition-all"
                style={{ background: c, borderColor: newColor === c ? 'white' : 'transparent' }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {deleteModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60">
          <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-sm mx-4 space-y-4 animate-fade-in">
            <p className="font-display font-bold text-white">Remover "{deleteModal.label}"</p>
            <p className="text-sm text-muted">Mover os leads desta coluna para:</p>
            <select className="input-field" value={moveToId} onChange={(e) => setMoveToId(e.target.value)}>
              <option value="">Manter sem coluna</option>
              {columns.filter((c) => c.id !== deleteModal.id).map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
            <div className="flex gap-3">
              <button onClick={handleDelete} className="btn-danger flex-1 justify-center">Remover</button>
              <button onClick={() => setDeleteModal(null)} className="btn-secondary flex-1 justify-center">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
