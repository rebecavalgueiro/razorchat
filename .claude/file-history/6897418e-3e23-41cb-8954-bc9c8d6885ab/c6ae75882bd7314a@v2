import express from 'express'
import { createServer } from 'http'
import { Server as IOServer } from 'socket.io'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import { existsSync, mkdirSync } from 'fs'

import connectionsRouter from './routes/connections.js'
import businessRouter    from './routes/business.js'
import rulesRouter       from './routes/rules.js'
import blastRouter       from './routes/blast.js'
import leadsRouter       from './routes/leads.js'
import columnsRouter     from './routes/columns.js'
import tagsRouter        from './routes/tags.js'
import metricsRouter     from './routes/metrics.js'
import followupsRouter   from './routes/followups.js'

import { setIO as baileysSetIO, restoreConnections, getInstance, getActiveConnections } from './services/baileys.js'
import { setIO as automationSetIO }  from './services/automationEngine.js'
import { setIO as blastSetIO }       from './services/blastService.js'
import { setIO as leadSetIO }        from './services/leadService.js'
import { setIO as followUpSetIO, startFollowUpScheduler } from './services/followUpService.js'
import { getAutomationLog } from './db/db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const UPLOADS_DIR = path.join(__dirname, 'uploads')
if (!existsSync(UPLOADS_DIR)) mkdirSync(UPLOADS_DIR, { recursive: true })

const HOST = process.env.HOST || '0.0.0.0'
const PORT = Number(process.env.PORT) || 3001
const FRONTEND_ORIGIN = process.env.FRONTEND_URL || `http://localhost:5173`

const app = express()
const httpServer = createServer(app)

const io = new IOServer(httpServer, {
  cors: {
    origin: [FRONTEND_ORIGIN, 'http://localhost:5173'],
    methods: ['GET', 'POST'],
  },
})

// Inject io into all services
baileysSetIO(io)
automationSetIO(io)
blastSetIO(io)
leadSetIO(io)
followUpSetIO(io)

// Middlewares
app.use(cors({ origin: [FRONTEND_ORIGIN, 'http://localhost:5173'] }))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static(UPLOADS_DIR))

// Routes
app.use('/api/connections', connectionsRouter)
app.use('/api/business',    businessRouter)
app.use('/api/rules',       rulesRouter)
app.use('/api/blast',       blastRouter)
app.use('/api/leads',       leadsRouter)
app.use('/api/columns',     columnsRouter)
app.use('/api/tags',        tagsRouter)
app.use('/api/metrics',     metricsRouter)
app.use('/api/followups',   followupsRouter)

// Dashboard stats
app.get('/api/stats', async (req, res) => {
  try {
    const { getConnections, getRules, getBlastHistory } = await import('./db/db.js')
    const [connections, rules, blasts, automationLog] = await Promise.all([
      getConnections(), getRules(), getBlastHistory(), getAutomationLog({ limit: 200 }),
    ])
    const today = new Date().toISOString().slice(0, 10)
    const automationToday = automationLog.filter((e) => e.timestamp?.startsWith(today) && e.status === 'sent').length
    const messagesToday = blasts.filter((b) => b.startedAt?.startsWith(today)).reduce((s, b) => s + (b.sent || 0), 0)
    const hourlyActivity = Array(24).fill(0)
    const now = new Date()
    for (const e of automationLog) {
      const t = new Date(e.timestamp)
      const diffH = Math.floor((now - t) / 3600000)
      if (diffH >= 0 && diffH < 24) hourlyActivity[23 - diffH]++
    }
    res.json({
      connections: {
        total: connections.length,
        active: connections.filter((c) => c.status === 'connected').length,
        disconnected: connections.filter((c) => c.status === 'disconnected').length,
      },
      rules: { total: rules.length, active: rules.filter((r) => r.enabled).length },
      automationToday, messagesToday, hourlyActivity,
      recentAutomations: automationLog.slice(0, 20),
    })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

io.on('connection', (socket) => {
  console.log('[socket.io] Client connected:', socket.id)
  socket.on('disconnect', () => console.log('[socket.io] Client disconnected:', socket.id))
})

// Diagnóstico: testa se o socket WhatsApp pode enviar mensagens
app.post('/api/debug/send-test', async (req, res) => {
  try {
    const { connectionId, to, text } = req.body
    const sock = getInstance(connectionId)
    if (!sock) return res.json({ error: 'socket não encontrado', active: getActiveConnections() })
    await sock.sendMessage(`${to}@s.whatsapp.net`, { text: text || 'teste' })
    res.json({ success: true })
  } catch (err) {
    res.json({ error: err.message })
  }
})

httpServer.listen(PORT, '0.0.0.0', async () => {
  console.log(`✅ Backend rodando em http://${HOST}:${PORT}`)
  try { await restoreConnections() } catch (err) { console.error('[init] Restore error:', err.message) }
  startFollowUpScheduler()
})
