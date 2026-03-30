import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import { LeadCard } from './LeadCard.jsx'

export function KanbanColumn({ column, leads, tags, onLeadClick, onMoveColumn, columns, onAddLead, onArchiveLead, isOver }) {
  const { setNodeRef } = useDroppable({
    id: column.id,
    data: { columnId: column.id },
  })

  return (
    <div className="flex flex-col w-72 shrink-0">
      {/* Header */}
      <div
        className="flex items-center justify-between px-3 py-2.5 rounded-t-xl border border-b-0"
        style={{
          background: `linear-gradient(135deg, ${column.color}22, ${column.color}10)`,
          borderColor: `${column.color}40`,
        }}
      >
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: column.color }} />
          <span className="font-display text-white text-sm tracking-wide">{column.label}</span>
          <span
            className="text-xs font-mono px-1.5 py-0.5 rounded-full"
            style={{ background: `${column.color}25`, color: column.color }}
          >
            {leads.length}
          </span>
        </div>
        <button
          onClick={() => onAddLead?.(column.id)}
          className="p-1 rounded-lg text-muted hover:text-white hover:bg-white/10 transition-colors"
          title="Adicionar lead"
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Droppable area */}
      <div
        ref={setNodeRef}
        className="flex-1 border border-t-0 rounded-b-xl p-2 space-y-2 min-h-[120px] transition-colors overflow-y-auto"
        style={{
          borderColor: isOver ? `${column.color}60` : '#2A2A2A',
          background: isOver ? `${column.color}08` : '#0A0A0A',
          maxHeight: 'calc(100vh - 220px)',
        }}
      >
        <SortableContext items={leads.map((l) => l.id)} strategy={verticalListSortingStrategy}>
          {leads.map((lead) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              tags={tags}
              columns={columns}
              onClick={onLeadClick}
              onMoveColumn={onMoveColumn}
              onArchive={onArchiveLead}
            />
          ))}
        </SortableContext>
        {leads.length === 0 && (
          <div className="flex items-center justify-center h-20">
            <p className="text-xs text-muted">Vazio</p>
          </div>
        )}
      </div>
    </div>
  )
}
