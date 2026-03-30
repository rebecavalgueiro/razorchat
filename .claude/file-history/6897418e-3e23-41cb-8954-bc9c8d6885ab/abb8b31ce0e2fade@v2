import { useState } from 'react'
import { X, MessageSquare, Info, Bell, Archive } from 'lucide-react'
import { displayPhone } from '../../utils/lead.js'
import { ChatTab }     from './ChatTab.jsx'
import { DetailsTab }  from './DetailsTab.jsx'
import { FollowUpTab } from './FollowUpTab.jsx'
import { archiveLead } from '../../api/api.js'
import toast from 'react-hot-toast'

const TABS = [
  { id: 'chat',    icon: MessageSquare, label: 'Conversa' },
  { id: 'details', icon: Info,          label: 'Detalhes' },
  { id: 'followup',icon: Bell,          label: 'Follow-ups' },
]

export function LeadDrawer({ lead, onClose, onLeadUpdate }) {
  const [tab, setTab] = useState('chat')
  const [archiving, setArchiving] = useState(false)

  const handleArchive = async () => {
    if (!confirm(`${lead.archived ? 'Desarquivar' : 'Arquivar'} "${lead.name}"?`)) return
    setArchiving(true)
    try {
      const updated = await archiveLead(lead.id)
      onLeadUpdate?.(updated)
      toast.success(lead.archived ? 'Lead desarquivado' : 'Lead arquivado')
      onClose()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setArchiving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="w-full max-w-lg bg-bg border-l border-border flex flex-col h-full animate-slide-in">
        {/* Header */}
        <div className="flex items-start justify-between px-5 py-4 border-b border-border shrink-0">
          <div className="min-w-0 flex-1">
            <p className="font-display font-bold text-white text-base truncate">{lead.name}</p>
            {displayPhone(lead)
              ? <p className="font-mono text-xs text-muted mt-0.5">+{displayPhone(lead)}</p>
              : <p className="text-xs text-muted/50 mt-0.5 italic">identificando...</p>
            }
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-3">
            <button
              onClick={handleArchive}
              disabled={archiving}
              className="p-2 text-muted hover:text-secondary hover:bg-secondary/10 rounded-lg transition-colors"
              title={lead.archived ? 'Desarquivar' : 'Arquivar'}
            >
              <Archive size={15} />
            </button>
            <button onClick={onClose} className="p-2 text-muted hover:text-white transition-colors">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border shrink-0">
          {TABS.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors border-b-2
                ${tab === id ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-white'}`}
            >
              <Icon size={14} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {tab === 'chat'     && <ChatTab lead={lead} />}
          {tab === 'details'  && <DetailsTab lead={lead} onLeadUpdate={onLeadUpdate} />}
          {tab === 'followup' && <FollowUpTab lead={lead} />}
        </div>
      </div>
    </div>
  )
}
