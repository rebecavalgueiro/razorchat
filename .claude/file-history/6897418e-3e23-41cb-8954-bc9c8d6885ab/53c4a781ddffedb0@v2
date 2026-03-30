import { useEffect, useState } from 'react'
import { X, RefreshCw, Smartphone } from 'lucide-react'
import socket from '../../socket/socket.js'
import { getConnectionQR } from '../../api/api.js'

export function QRModal({ connection, onClose, onConnected }) {
  const [qr, setQr] = useState(connection.qr || null)
  const [status, setStatus] = useState(connection.status)

  useEffect(() => {
    if (!qr && connection.id) {
      getConnectionQR(connection.id)
        .then((data) => { if (data.qr) setQr(data.qr) })
        .catch(() => {})
    }

    const onQR = ({ connectionId, qr: newQr }) => {
      if (connectionId === connection.id) setQr(newQr)
    }

    const onReady = ({ connectionId, phone }) => {
      if (connectionId === connection.id) {
        setStatus('connected')
        onConnected?.({ id: connection.id, phone, status: 'connected' })
        setTimeout(onClose, 1500)
      }
    }

    socket.on('connection:qr', onQR)
    socket.on('connection:ready', onReady)

    return () => {
      socket.off('connection:qr', onQR)
      socket.off('connection:ready', onReady)
    }
  }, [connection.id])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-surface border border-primary/20 rounded-2xl p-6 w-full max-w-sm mx-4 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-display text-primary text-xl tracking-wider">CONECTAR WHATSAPP</h2>
            <p className="text-muted text-sm mt-0.5">{connection.name}</p>
          </div>
          <button onClick={onClose} className="text-muted hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* QR Code */}
        <div className="flex flex-col items-center">
          {status === 'connected' ? (
            <div className="flex flex-col items-center gap-3 py-8">
              <div className="w-16 h-16 bg-success/10 border border-success/20 rounded-full flex items-center justify-center">
                <Smartphone size={28} className="text-success" />
              </div>
              <p className="text-success font-semibold">Conectado com sucesso!</p>
            </div>
          ) : qr ? (
            <>
              <div className="bg-white p-3 rounded-xl mb-4 border-2 border-primary/30">
                <img src={qr} alt="QR Code" className="w-52 h-52" />
              </div>
              <p className="text-gray-400 text-sm text-center">
                Abra o WhatsApp → Menu → Dispositivos vinculados → Vincular dispositivo
              </p>
            </>
          ) : (
            <div className="flex flex-col items-center gap-3 py-8">
              <RefreshCw size={24} className="text-primary animate-spin" />
              <p className="text-muted text-sm">Gerando QR Code...</p>
            </div>
          )}
        </div>

        {/* Steps */}
        {status !== 'connected' && (
          <div className="mt-5 space-y-2 border-t border-border pt-4">
            {[
              '1. Abra o WhatsApp no celular',
              '2. Toque em Menu (⋮) → Aparelhos conectados',
              '3. Toque em "Conectar aparelho"',
              '4. Aponte a câmera para o QR Code',
            ].map((step) => (
              <p key={step} className="text-xs text-muted">{step}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
