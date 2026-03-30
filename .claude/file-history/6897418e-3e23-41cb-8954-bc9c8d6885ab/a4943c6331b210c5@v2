import { useEffect, useRef, useState } from 'react'
import { Send, Paperclip, Loader2 } from 'lucide-react'
import { getLeadMessages, sendLeadMessage, sendLeadFile } from '../../api/api.js'
import socket from '../../socket/socket.js'
import { VariableInserter } from '../Rules/VariableInserter.jsx'
import toast from 'react-hot-toast'

function Bubble({ msg }) {
  const isUs = msg.from === 'us'
  return (
    <div className={`flex ${isUs ? 'justify-end' : 'justify-start'} mb-2`}>
      <div
        className={`max-w-xs px-3 py-2 rounded-2xl text-sm leading-relaxed shadow
          ${isUs
            ? 'rounded-br-sm border border-primary/20'
            : 'bg-surface-2 text-gray-200 rounded-bl-sm border border-border'
          }`}
        style={isUs ? { background: 'rgba(200,169,126,0.10)' } : undefined}
      >
        {msg.type === 'file' ? (
          <p className="text-xs text-muted italic">📎 {msg.body || 'Arquivo'}</p>
        ) : (
          <p className="whitespace-pre-wrap text-gray-100">{msg.body}</p>
        )}
        <p className={`text-xs mt-1 ${isUs ? 'text-primary/50 text-right' : 'text-muted'}`}>
          {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''}
        </p>
      </div>
    </div>
  )
}

export function ChatTab({ lead }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [showVars, setShowVars] = useState(false)
  const [file, setFile] = useState(null)
  const bottomRef = useRef(null)
  const textRef = useRef(null)
  const fileRef = useRef(null)

  useEffect(() => {
    if (!lead?.id) return
    getLeadMessages(lead.id, 100)
      .then(setMessages)
      .catch(() => {})
  }, [lead?.id])

  useEffect(() => {
    const onMsg = ({ leadId, message }) => {
      if (leadId === lead?.id) {
        setMessages((prev) => [...prev, message])
      }
    }
    socket.on('lead:message', onMsg)
    return () => socket.off('lead:message', onMsg)
  }, [lead?.id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const insertVar = (v) => {
    const el = textRef.current
    if (!el) { setText((t) => t + v); return }
    const s = el.selectionStart, e = el.selectionEnd
    const next = text.slice(0, s) + v + text.slice(e)
    setText(next)
    setTimeout(() => { el.focus(); el.selectionStart = el.selectionEnd = s + v.length }, 0)
  }

  const handleSend = async () => {
    if (!text.trim() && !file) return
    setSending(true)
    try {
      if (file) {
        const fd = new FormData()
        fd.append('file', file)
        if (text.trim()) fd.append('caption', text)
        await sendLeadFile(lead.id, fd)
        setFile(null)
      } else {
        await sendLeadMessage(lead.id, { text: text.trim() })
      }
      setText('')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSending(false)
    }
  }

  const noReply = lead?.lastMessageFrom === 'us'

  return (
    <div className="flex flex-col h-full">
      {/* Alert */}
      {noReply && (
        <div className="px-4 py-2 bg-secondary/10 border-b border-secondary/20 text-xs text-secondary flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          Aguardando resposta do contato
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {messages.length === 0 ? (
          <p className="text-center text-muted text-sm mt-8">Nenhuma mensagem ainda</p>
        ) : (
          messages.map((m) => <Bubble key={m.id} msg={m} />)
        )}
        <div ref={bottomRef} />
      </div>

      {/* File preview */}
      {file && (
        <div className="mx-4 mb-2 px-3 py-2 bg-primary/10 border border-primary/20 rounded-lg flex items-center gap-2 text-sm text-primary">
          <span className="truncate flex-1">{file.name}</span>
          <button onClick={() => setFile(null)} className="text-muted hover:text-danger text-xs shrink-0">✕</button>
        </div>
      )}

      {/* Variables */}
      {showVars && (
        <div className="px-4 pb-2">
          <VariableInserter onInsert={insertVar} />
        </div>
      )}

      {/* Input */}
      <div className="px-4 pb-4 border-t border-border pt-3 space-y-2">
        <div className="flex gap-2">
          <textarea
            ref={textRef}
            className="input-field flex-1 resize-none text-sm font-mono"
            rows={2}
            placeholder="Digite uma mensagem... (suporta variáveis)"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
            }}
          />
          <div className="flex flex-col gap-1">
            <button
              onClick={handleSend}
              disabled={sending || (!text.trim() && !file)}
              className="p-2.5 bg-primary hover:bg-primary-dark rounded-lg text-bg disabled:opacity-40 transition-colors"
            >
              {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="p-2.5 bg-surface-2 border border-border hover:border-primary/40 rounded-lg text-muted hover:text-primary transition-colors"
            >
              <Paperclip size={16} />
            </button>
          </div>
        </div>
        <button
          onClick={() => setShowVars(!showVars)}
          className="text-xs text-muted hover:text-primary transition-colors"
        >
          {showVars ? 'Ocultar variáveis' : '+ Inserir variável'}
        </button>
        <input ref={fileRef} type="file" className="hidden" onChange={(e) => setFile(e.target.files[0] || null)} />
      </div>
    </div>
  )
}
