import { useEffect, useState } from 'react'
import { Send, Clock, Type, FileText } from 'lucide-react'
import { getConnections, sendTextBlast, sendFileBlast } from '../api/api.js'
import { NumbersInput } from '../components/Blast/NumbersInput.jsx'
import { FileUpload } from '../components/Blast/FileUpload.jsx'
import { ProgressPanel } from '../components/Blast/ProgressPanel.jsx'
import { Slider } from '../components/ui/Slider.jsx'
import { Toggle } from '../components/ui/Toggle.jsx'
import { VariableInserter } from '../components/Rules/VariableInserter.jsx'
import toast from 'react-hot-toast'
import { useRef } from 'react'

export default function Blast() {
  const [connections, setConnections] = useState([])
  const [connectionId, setConnectionId] = useState('')
  const [mode, setMode] = useState('text') // text | file
  const [message, setMessage] = useState('')
  const [file, setFile] = useState(null)
  const [caption, setCaption] = useState('')
  const [numbersRaw, setNumbersRaw] = useState('')
  const [numbers, setNumbers] = useState([])
  const [delayMs, setDelayMs] = useState(5)
  const [scheduled, setScheduled] = useState(false)
  const [scheduledAt, setScheduledAt] = useState('')
  const [blastId, setBlastId] = useState(null)
  const [sending, setSending] = useState(false)
  const msgRef = useRef(null)
  const capRef = useRef(null)

  useEffect(() => {
    getConnections().then((data) => {
      const active = data.filter((c) => c.status === 'connected')
      setConnections(active)
      if (active.length === 1) setConnectionId(active[0].id)
    }).catch(() => {})
  }, [])

  const insertVar = (v) => {
    const el = msgRef.current
    if (!el) { setMessage((m) => m + v); return }
    const start = el.selectionStart
    const end = el.selectionEnd
    const newText = message.slice(0, start) + v + message.slice(end)
    setMessage(newText)
    setTimeout(() => { el.focus(); el.selectionStart = el.selectionEnd = start + v.length }, 0)
  }

  const insertVarCaption = (v) => setCaption((c) => c + v)

  const handleSend = async () => {
    if (!connectionId) { toast.error('Selecione uma conexão'); return }
    if (numbers.length === 0) { toast.error('Adicione ao menos um número'); return }
    if (mode === 'text' && !message.trim()) { toast.error('Escreva a mensagem'); return }
    if (mode === 'file' && !file) { toast.error('Selecione um arquivo'); return }

    setSending(true)
    try {
      if (mode === 'text') {
        const res = await sendTextBlast({
          connectionId,
          numbersRaw,
          message,
          delayMs: delayMs * 1000,
          scheduledAt: scheduled && scheduledAt ? scheduledAt : null,
        })
        setBlastId(res.blastId)
        toast.success(`Disparo iniciado — ${res.total} números`)
      } else {
        const fd = new FormData()
        fd.append('connectionId', connectionId)
        fd.append('numbersRaw', numbersRaw)
        fd.append('caption', caption)
        fd.append('delayMs', delayMs * 1000)
        if (scheduled && scheduledAt) fd.append('scheduledAt', scheduledAt)
        fd.append('file', file)
        const res = await sendFileBlast(fd)
        setBlastId(res.blastId)
        toast.success(`Disparo iniciado — ${res.total} números`)
      }
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-display font-bold text-white text-2xl">Disparos em Massa</h1>
        <p className="text-muted text-sm mt-1">Envie mensagens ou arquivos para listas de números</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left — Config */}
        <div className="space-y-4">
          {/* Connection selector */}
          <div className="card space-y-3">
            <p className="section-title text-sm">Conexão</p>
            {connections.length === 0 ? (
              <p className="text-secondary text-sm">Nenhuma conexão ativa. Conecte um WhatsApp primeiro.</p>
            ) : (
              <select className="input-field" value={connectionId} onChange={(e) => setConnectionId(e.target.value)}>
                <option value="">Selecione uma conexão</option>
                {connections.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                ))}
              </select>
            )}
          </div>

          {/* Numbers */}
          <div className="card">
            <NumbersInput
              value={numbersRaw}
              onChange={(raw, nums) => { setNumbersRaw(raw); setNumbers(nums) }}
            />
          </div>

          {/* Message type */}
          <div className="card space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode('text')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-medium transition-colors
                  ${mode === 'text' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-surface-2 text-muted hover:text-white'}`}
              >
                <Type size={14} />
                Texto
              </button>
              <button
                type="button"
                onClick={() => setMode('file')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-medium transition-colors
                  ${mode === 'file' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-surface-2 text-muted hover:text-white'}`}
              >
                <FileText size={14} />
                Arquivo
              </button>
            </div>

            {mode === 'text' && (
              <div>
                <textarea
                  ref={msgRef}
                  className="input-field font-mono text-sm resize-none"
                  rows={6}
                  placeholder="Olá {contact.name}! Temos uma novidade especial para você..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <VariableInserter onInsert={insertVar} />
              </div>
            )}

            {mode === 'file' && (
              <div className="space-y-3">
                <FileUpload file={file} onFile={setFile} />
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Legenda (opcional)</label>
                  <textarea
                    ref={capRef}
                    className="input-field font-mono text-sm resize-none"
                    rows={3}
                    placeholder="Confira nossa promoção especial..."
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                  />
                  <VariableInserter onInsert={insertVarCaption} />
                </div>
              </div>
            )}
          </div>

          {/* Settings */}
          <div className="card space-y-5">
            <p className="section-title text-sm">Configurações</p>
            <Slider
              label="Delay entre mensagens"
              value={delayMs}
              onChange={setDelayMs}
              min={1}
              max={30}
              unit="s"
            />

            <div className="flex items-start gap-4">
              <Toggle checked={scheduled} onChange={setScheduled} />
              <div className="flex-1">
                <p className="text-sm font-medium text-white">Agendar disparo</p>
                <p className="text-xs text-muted mt-0.5">Definir data e hora para iniciar</p>
                {scheduled && (
                  <input
                    type="datetime-local"
                    className="input-field mt-3"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={sending || !connectionId || numbers.length === 0}
            className="btn-primary w-full justify-center py-3"
          >
            <Send size={16} />
            {sending ? 'Enviando...' : scheduled && scheduledAt ? (
              <><Clock size={14} /> Agendar Disparo</>
            ) : `Disparar Agora (${numbers.length} números)`}
          </button>
        </div>

        {/* Right — Progress */}
        <div className="space-y-4">
          {blastId ? (
            <ProgressPanel blastId={blastId} onDone={() => {}} />
          ) : (
            <div className="card flex flex-col items-center gap-3 py-16 text-center">
              <div className="w-14 h-14 bg-surface-2 border border-border rounded-2xl flex items-center justify-center">
                <Send size={22} className="text-muted" />
              </div>
              <p className="text-white font-medium">Pronto para disparar</p>
              <p className="text-muted text-sm max-w-xs">
                Configure a conexão, a lista de números e a mensagem. O progresso aparece aqui em tempo real.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
