import { useEffect, useState } from 'react'
import { Plus, Wifi } from 'lucide-react'
import { getConnections, createConnection, deleteConnection, reconnectConnection } from '../api/api.js'
import { ConnectionCard } from '../components/Connections/ConnectionCard.jsx'
import { QRModal } from '../components/Connections/QRModal.jsx'
import { SkeletonCard } from '../components/ui/SkeletonLoader.jsx'
import socket from '../socket/socket.js'
import toast from 'react-hot-toast'

export default function Connections() {
  const [connections, setConnections] = useState([])
  const [loading, setLoading] = useState(true)
  const [showNew, setShowNew] = useState(false)
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [qrConn, setQrConn] = useState(null)

  const load = async () => {
    try {
      const data = await getConnections()
      setConnections(data)
    } catch (err) {
      toast.error('Erro ao carregar conexões')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()

    const onReady = ({ connectionId, phone }) => {
      setConnections((prev) =>
        prev.map((c) => c.id === connectionId ? { ...c, status: 'connected', phone } : c)
      )
    }
    const onDisconnected = ({ connectionId }) => {
      setConnections((prev) =>
        prev.map((c) => c.id === connectionId ? { ...c, status: 'disconnected' } : c)
      )
    }
    const onQR = ({ connectionId, qr }) => {
      setConnections((prev) =>
        prev.map((c) => c.id === connectionId ? { ...c, status: 'qr_pending', qr } : c)
      )
    }

    socket.on('connection:ready', onReady)
    socket.on('connection:disconnected', onDisconnected)
    socket.on('connection:qr', onQR)

    return () => {
      socket.off('connection:ready', onReady)
      socket.off('connection:disconnected', onDisconnected)
      socket.off('connection:qr', onQR)
    }
  }, [])

  const handleCreate = async () => {
    if (!newName.trim()) return
    setCreating(true)
    try {
      const conn = await createConnection(newName.trim())
      setConnections((prev) => [...prev, { ...conn, rulesCount: 0 }])
      setQrConn(conn)
      setShowNew(false)
      setNewName('')
      toast.success('Conexão criada! Escaneie o QR Code.')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (conn) => {
    if (!confirm(`Remover "${conn.name}"? A sessão será encerrada.`)) return
    try {
      await deleteConnection(conn.id)
      setConnections((prev) => prev.filter((c) => c.id !== conn.id))
      toast.success('Conexão removida')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleReconnect = async (conn) => {
    try {
      await reconnectConnection(conn.id)
      toast.success('Reconexão iniciada')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-white text-2xl">Conexões</h1>
          <p className="text-muted text-sm mt-1">Gerencie as instâncias do WhatsApp</p>
        </div>
        <button onClick={() => setShowNew(true)} className="btn-primary">
          <Plus size={16} />
          Nova Conexão
        </button>
      </div>

      {/* Create form */}
      {showNew && (
        <div className="card animate-fade-in">
          <h3 className="font-display font-bold text-white text-sm mb-4">Nova Conexão</h3>
          <div className="flex gap-3">
            <input
              className="input-field flex-1"
              placeholder="Ex: Atendimento, Vendas, Suporte..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              autoFocus
            />
            <button onClick={handleCreate} disabled={creating || !newName.trim()} className="btn-primary">
              {creating ? 'Criando...' : 'Criar e escanear QR'}
            </button>
            <button onClick={() => { setShowNew(false); setNewName('') }} className="btn-secondary">
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Connections list */}
      {loading ? (
        <div className="space-y-3">
          {Array(3).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : connections.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 py-12">
          <div className="w-14 h-14 bg-surface-2 border border-border rounded-2xl flex items-center justify-center">
            <Wifi size={24} className="text-muted" />
          </div>
          <p className="text-white font-medium">Nenhuma conexão</p>
          <p className="text-muted text-sm text-center max-w-xs">
            Crie uma nova conexão e escaneie o QR Code no seu WhatsApp
          </p>
          <button onClick={() => setShowNew(true)} className="btn-primary mt-2">
            <Plus size={15} />
            Criar primeira conexão
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {connections.map((conn) => (
            <ConnectionCard
              key={conn.id}
              connection={conn}
              onShowQR={setQrConn}
              onDelete={handleDelete}
              onReconnect={handleReconnect}
            />
          ))}
        </div>
      )}

      {/* QR Modal */}
      {qrConn && (
        <QRModal
          connection={qrConn}
          onClose={() => setQrConn(null)}
          onConnected={(updated) =>
            setConnections((prev) =>
              prev.map((c) => c.id === updated.id ? { ...c, ...updated } : c)
            )
          }
        />
      )}
    </div>
  )
}
