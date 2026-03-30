import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { MoreVertical, Clock, MessageSquare } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { displayPhone } from '../../utils/lead.js'

function timeAgo(iso) {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1)   return 'agora'
  if (m < 60)  return `${m}min`
  const h = Math.floor(m / 60)
  if (h < 24)  return `${h}h`
  return `${Math.floor(h / 24)}d`
}

function TagChip({ tag, tags }) {
  const def = tags.find((t) => t.id === tag)
  if (!def) return <span className="px-2 py-0.5 text-xs rounded-full bg-surface border border-border text-muted">{tag}</span>
  return (
    <span
      className="px-2 py-0.5 text-xs rounded-full font-medium"
      style={{ background: `${def.color}18`, color: def.color, border: `1px solid ${def.color}40` }}
    >
      {def.label}
    </span>
  )
}

export function LeadCard({ lead, tags = [], onClick, onMoveColumn, columns = [], onArchive }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: lead.id,
    data: { type: 'lead', lead, columnId: lead.column },
  })
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  const noReplyAlert = lead.lastMessageFrom === 'us' && lead.lastMessageAt
    && (Date.now() - new Date(lead.lastMessageAt).getTime()) > 4 * 3600000

  const primaryTag = tags.find((t) => lead.tags?.includes(t.id))
  const borderColor = primaryTag?.color || '#2A2A2A'

  return (
    <div
      ref={setNodeRef}
      style={{ ...style, borderLeft: `3px solid ${borderColor}` }}
      className="bg-surface rounded-xl p-3 cursor-pointer select-none relative"
      onClick={() => onClick?.(lead)}
    >
      {/* Drag handle + header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div
          className="flex-1 min-w-0"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          style={{ cursor: 'grab' }}
        >
          <div className="flex items-center gap-1.5">
            {noReplyAlert && <span className="w-2 h-2 rounded-full bg-danger shrink-0" title="Sem resposta há mais de 4h" />}
            <p className="font-display text-white text-sm truncate tracking-wide">{lead.name}</p>
          </div>
          {displayPhone(lead)
            ? <p className="font-mono text-xs text-muted mt-0.5">+{displayPhone(lead)}</p>
            : <p className="text-xs text-muted/50 mt-0.5 italic">identificando...</p>
          }
        </div>

        {/* Actions menu */}
        <div ref={menuRef} className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1 text-muted hover:text-white hover:bg-surface-2 rounded transition-colors"
          >
            <MoreVertical size={14} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-7 z-30 bg-surface-2 border border-border rounded-xl shadow-xl w-44 py-1 animate-fade-in">
              <p className="px-3 py-1.5 text-xs text-muted font-medium">Mover para</p>
              {columns.filter((c) => c.id !== lead.column).map((col) => (
                <button
                  key={col.id}
                  onClick={() => { onMoveColumn?.(lead, col.id); setMenuOpen(false) }}
                  className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-surface flex items-center gap-2 transition-colors"
                >
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: col.color }} />
                  {col.label}
                </button>
              ))}
              <div className="border-t border-border my-1" />
              <button
                onClick={() => { onArchive?.(lead); setMenuOpen(false) }}
                className="w-full text-left px-3 py-2 text-sm text-muted hover:text-white hover:bg-surface transition-colors"
              >
                Arquivar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Last message */}
      {lead.lastMessageBody && (
        <div className="flex items-start gap-1.5 mb-2">
          <MessageSquare size={11} className="text-muted shrink-0 mt-0.5" />
          <p className="text-xs text-muted leading-snug line-clamp-2">{lead.lastMessageBody}</p>
        </div>
      )}

      {/* Tags */}
      {(lead.tags || []).length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {(lead.tags || []).slice(0, 3).map((t) => (
            <TagChip key={t} tag={t} tags={tags} />
          ))}
          {(lead.tags || []).length > 3 && (
            <span className="text-xs text-muted">+{lead.tags.length - 3}</span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-muted font-mono">
          <Clock size={10} />
          {timeAgo(lead.lastMessageAt)}
        </div>
        {lead.lastMessageFrom && (
          <span className={`text-xs font-medium ${lead.lastMessageFrom === 'contact' ? 'text-secondary' : 'text-muted'}`}>
            {lead.lastMessageFrom === 'contact' ? '← deles' : '→ nosso'}
          </span>
        )}
      </div>
    </div>
  )
}
