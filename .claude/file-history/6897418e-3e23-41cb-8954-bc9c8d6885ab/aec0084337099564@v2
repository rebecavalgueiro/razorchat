import { io } from 'socket.io-client'

const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001', {
  autoConnect: true,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 10,
})

socket.on('connect', () => console.log('[socket] Connected:', socket.id))
socket.on('disconnect', () => console.log('[socket] Disconnected'))
socket.on('connect_error', (err) => console.error('[socket] Error:', err.message))

export default socket
