import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 30000 })

api.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(new Error(err.response?.data?.error || err.message || 'Erro desconhecido'))
)

// ── Connections ──────────────────────────────────────────────────────────────
export const getConnections    = ()     => api.get('/connections').then(r => r.data)
export const createConnection  = (name) => api.post('/connections', { name }).then(r => r.data)
export const deleteConnection  = (id)   => api.delete(`/connections/${id}`).then(r => r.data)
export const getConnectionQR   = (id)   => api.get(`/connections/${id}/qr`).then(r => r.data)
export const getConnectionStatus = (id) => api.get(`/connections/${id}/status`).then(r => r.data)
export const reconnectConnection = (id) => api.post(`/connections/${id}/reconnect`).then(r => r.data)

// ── Business ──────────────────────────────────────────────────────────────────
export const getBusiness  = ()     => api.get('/business').then(r => r.data)
export const saveBusiness = (data) => api.put('/business', data).then(r => r.data)
export const getVariables = ()     => api.get('/business/variables').then(r => r.data)

// ── Rules ─────────────────────────────────────────────────────────────────────
export const getRules      = (connectionId) => api.get('/rules', { params: connectionId ? { connectionId } : {} }).then(r => r.data)
export const getRule       = (id)           => api.get(`/rules/${id}`).then(r => r.data)
export const createRule    = (data)         => api.post('/rules', data).then(r => r.data)
export const updateRule    = (id, data)     => api.put(`/rules/${id}`, data).then(r => r.data)
export const deleteRule    = (id)           => api.delete(`/rules/${id}`).then(r => r.data)
export const toggleRule    = (id)           => api.patch(`/rules/${id}/toggle`).then(r => r.data)
export const duplicateRule = (id)           => api.post(`/rules/${id}/duplicate`).then(r => r.data)
export const reorderRules  = (items)        => api.put('/rules/reorder/batch', { items }).then(r => r.data)

// ── Blast ─────────────────────────────────────────────────────────────────────
export const sendTextBlast = (data)     => api.post('/blast/text', data).then(r => r.data)
export const sendFileBlast = (formData) => api.post('/blast/file', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
export const getBlastHistory = ()       => api.get('/blast/history').then(r => r.data)
export const getBlast        = (id)     => api.get(`/blast/${id}`).then(r => r.data)
export const cancelBlast     = (id)     => api.delete(`/blast/${id}/cancel`).then(r => r.data)

// ── Stats ─────────────────────────────────────────────────────────────────────
export const getStats = () => api.get('/stats').then(r => r.data)

// ── Leads ─────────────────────────────────────────────────────────────────────
export const getLeads         = (params = {})   => api.get('/leads', { params }).then(r => r.data)
export const getLead          = (id)            => api.get(`/leads/${id}`).then(r => r.data)
export const createLead       = (data)          => api.post('/leads', data).then(r => r.data)
export const updateLead       = (id, data)      => api.put(`/leads/${id}`, data).then(r => r.data)
export const moveLeadToColumn = (id, column)    => api.patch(`/leads/${id}/column`, { column }).then(r => r.data)
export const updateLeadTags   = (id, tags)      => api.patch(`/leads/${id}/tags`, { tags }).then(r => r.data)
export const archiveLead      = (id)            => api.patch(`/leads/${id}/archive`).then(r => r.data)
export const deleteLead       = (id)            => api.delete(`/leads/${id}`).then(r => r.data)
export const getLeadMessages  = (id, limit)     => api.get(`/leads/${id}/messages`, { params: { limit } }).then(r => r.data)
export const sendLeadMessage  = (id, data)      => api.post(`/leads/${id}/send`, data).then(r => r.data)
export const sendLeadFile     = (id, formData)  => api.post(`/leads/${id}/send`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)

// ── Columns ───────────────────────────────────────────────────────────────────
export const getColumns    = ()           => api.get('/columns').then(r => r.data)
export const createColumn  = (data)       => api.post('/columns', data).then(r => r.data)
export const updateColumn  = (id, data)   => api.put(`/columns/${id}`, data).then(r => r.data)
export const reorderColumns = (ids)       => api.patch('/columns/reorder', { ids }).then(r => r.data)
export const deleteColumn  = (id, moveToId) => api.delete(`/columns/${id}`, { data: { moveToId } }).then(r => r.data)

// ── Tags ──────────────────────────────────────────────────────────────────────
export const getTags    = ()         => api.get('/tags').then(r => r.data)
export const createTag  = (data)     => api.post('/tags', data).then(r => r.data)
export const updateTag  = (id, data) => api.put(`/tags/${id}`, data).then(r => r.data)
export const deleteTag  = (id)       => api.delete(`/tags/${id}`).then(r => r.data)

// ── Metrics ───────────────────────────────────────────────────────────────────
export const getLeadMetrics    = (params = {}) => api.get('/metrics/leads', { params }).then(r => r.data)
export const getLeadsTimeline  = (params = {}) => api.get('/metrics/leads/timeline', { params }).then(r => r.data)
export const getLeadsByColumn  = (params = {}) => api.get('/metrics/leads/by-column', { params }).then(r => r.data)
export const getLeadsByTag     = (params = {}) => api.get('/metrics/leads/by-tag', { params }).then(r => r.data)
export const getNoReplyLeads   = (params = {}) => api.get('/metrics/leads/no-reply', { params }).then(r => r.data)

// ── Follow-ups ────────────────────────────────────────────────────────────────
export const getFollowUps    = (params = {}) => api.get('/followups', { params }).then(r => r.data)
export const createFollowUp  = (data)        => api.post('/followups', data).then(r => r.data)
export const cancelFollowUp  = (id)          => api.delete(`/followups/${id}`).then(r => r.data)
