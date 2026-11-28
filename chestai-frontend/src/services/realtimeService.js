import apiClient from './api'

const rawBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'
export const API_BASE_URL = rawBase.endsWith('/api/v1')
  ? rawBase
  : `${rawBase.replace(/\/+$/, '')}/api/v1`

/**
 * Shared singleton EventSource manager so all 15 pages share one live SSE connection.
 */
class RealtimeStreamManager {
  constructor() {
    this.eventSource = null
    this.listeners = new Set()
    this.connected = false
    this.latestTelemetry = null
    this.latestEvent = null
  }

  connect() {
    if (this.eventSource) return
    try {
      this.eventSource = new EventSource(`${API_BASE_URL}/realtime/stream`)
      this.eventSource.onopen = () => {
        this.connected = true
        this._notify({ type: 'connection', connected: true })
      }
      this.eventSource.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data)
          if (parsed.type === 'telemetry') {
            this.latestTelemetry = parsed.payload
          } else {
            this.latestEvent = parsed
          }
          this.connected = true
          this._notify(parsed)
        } catch {
          // ignore malformed SSE frame
        }
      }
      this.eventSource.onerror = () => {
        this.connected = false
        this._notify({ type: 'connection', connected: false })
      }
    } catch {
      this.connected = false
    }
  }

  subscribe(fn) {
    this.listeners.add(fn)
    this.connect()
    return () => {
      this.listeners.delete(fn)
    }
  }

  _notify(msg) {
    this.listeners.forEach((fn) => {
      try {
        fn(msg)
      } catch {
        // isolate subscriber errors
      }
    })
  }
}

export const realtimeStream = new RealtimeStreamManager()

export const realtimeApi = {
  getSnapshot: () => apiClient.get('/realtime/snapshot').then((r) => r.data),
  ingestLiveScan: (patientId, pathology) =>
    apiClient.post('/realtime/ingest-live-scan', null, { params: { patientId, pathology } }).then((r) => r.data),
  updateScanStatus: (scanId, status) =>
    apiClient.patch(`/realtime/scans/${scanId}/status`, { status }).then((r) => r.data),
  listAnnotations: (scanId) =>
    apiClient.get(`/realtime/annotations/${scanId}`).then((r) => r.data),
  createAnnotation: (payload) =>
    apiClient.post('/realtime/annotations', payload).then((r) => r.data),
  deleteAnnotation: (annId) =>
    apiClient.delete(`/realtime/annotations/${annId}`).then((r) => r.data),
  signReport: (reportId, radiologist) =>
    apiClient.patch(`/realtime/reports/${reportId}/sign`, null, { params: { radiologist } }).then((r) => r.data),
  selectModel: (modelName) =>
    apiClient.post('/realtime/model/select', { modelName }).then((r) => r.data),
  rollbackModel: () =>
    apiClient.post('/realtime/model/rollback').then((r) => r.data),
  createDataset: (payload) =>
    apiClient.post('/realtime/datasets', payload).then((r) => r.data),
  scanDataset: (dsId, mode = 'integrity') =>
    apiClient.post(`/realtime/datasets/${dsId}/scan`, null, { params: { mode } }).then((r) => r.data),
  updateDatasetSplit: (dsId, split) =>
    apiClient.patch(`/realtime/datasets/${dsId}/split`, split).then((r) => r.data),
  startLiveTraining: (payload) =>
    apiClient.post('/realtime/training/start-live', payload).then((r) => r.data),
  controlTraining: (jobId, action) =>
    apiClient.post(`/realtime/training/${jobId}/control`, { action }).then((r) => r.data),
  updateUser: (userId, payload) =>
    apiClient.patch(`/realtime/users/${userId}`, payload).then((r) => r.data),
  deleteUser: (userId) =>
    apiClient.delete(`/realtime/users/${userId}`).then((r) => r.data),
  createNotification: (payload) =>
    apiClient.post('/realtime/notifications', payload).then((r) => r.data),
  markAllNotificationsRead: () =>
    apiClient.post('/realtime/notifications/read-all').then((r) => r.data),
  deleteNotification: (ntfId) =>
    apiClient.delete(`/realtime/notifications/${ntfId}`).then((r) => r.data),
  createSecurityLog: (payload) =>
    apiClient.post('/realtime/security/log', payload).then((r) => r.data),
  listSessions: () =>
    apiClient.get('/realtime/security/sessions').then((r) => r.data),
  revokeSession: (sessId) =>
    apiClient.delete(`/realtime/security/sessions/${sessId}`).then((r) => r.data),
  getSettings: () =>
    apiClient.get('/realtime/settings').then((r) => r.data),
  saveSettings: (payload) =>
    apiClient.put('/realtime/settings', payload).then((r) => r.data),
  exportBackup: () =>
    apiClient.post('/realtime/backup').then((r) => r.data),
}

export function downloadBlob(filename, content, mimeType = 'application/json') {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
