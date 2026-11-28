import React, { useEffect, useState } from 'react'
import {
  Activity, Bell, CheckCircle2, Cpu, Database, Download, Filter,
  KeyRound, Pause, Play, Plus, RefreshCw, Save, Search, Settings,
  ShieldAlert, ShieldCheck, Square, Trash2, UserCheck, Volume2
} from 'lucide-react'
import { RealtimeSection, RealtimeFeatureCard } from '../common/RealtimeSuite'
import { useRealtime } from '../../hooks/useRealtime'
import { realtimeApi, downloadBlob } from '../../services/realtimeService'
import apiClient from '../../services/api'
import { useStore } from '../../store/useStore'
import { audioService } from '../../utils/audioService'

/* ==================== 11. MODEL TRAINING (6 Real-Time Features) ==================== */
export function TrainingRealtimeSuite() {
  const { connected, events } = useRealtime()
  const { addToast } = useStore()
  const [jobs, setJobs] = useState([])
  const [arch, setArch] = useState('CheXNet DenseNet-121')
  const [epochs, setEpochs] = useState(25)
  const [batchSize, setBatchSize] = useState(32)
  const [liveTick, setLiveTick] = useState(null)

  const fetchJobs = async () => {
    try {
      const res = await apiClient.get('/training/jobs')
      setJobs(res.data.jobs || [])
    } catch {
      // silent
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [])

  useEffect(() => {
    const latest = events[0]
    if (latest?.type === 'training_tick' || latest?.type === 'training_started') {
      if (latest.type === 'training_tick') setLiveTick(latest.payload)
      fetchJobs()
    }
  }, [events])

  const handleStartLive = async () => {
    try {
      const res = await realtimeApi.startLiveTraining({
        modelArchitecture: arch,
        dataset: 'NIH ChestX-ray14 Benchmark',
        epochs,
        batchSize,
        learningRate: 0.0001,
      })
      addToast({ title: 'Live Training Started', message: `Job ${res.jobId} streaming epochs via SSE.`, type: 'success' })
      fetchJobs()
    } catch {
      addToast({ title: 'Start Failed', message: 'Backend unreachable.', type: 'error' })
    }
  }

  const handleControl = async (jobId, action) => {
    try {
      await realtimeApi.controlTraining(jobId, action)
      addToast({ title: `Job ${action}`, message: `${jobId} -> ${action}`, type: 'info' })
      fetchJobs()
    } catch {
      addToast({ title: 'Control Failed', message: 'Could not update job.', type: 'error' })
    }
  }

  const activeJob = jobs.find((j) => j.status === 'Running' || j.status === 'Paused') || jobs[0]
  const estVramGb = ((batchSize / 16) * 6.4).toFixed(1)

  return (
    <RealtimeSection
      title="Model Training Live GPU Worker"
      subtitle="Async FastAPI background training loop with live SSE epoch, loss, and accuracy updates"
      connected={connected}
    >
      {/* 1. Launch Live Training */}
      <RealtimeFeatureCard number={1} title="Launch Live Worker" status="Async SSE" icon={Play}>
        <select
          value={arch}
          onChange={(e) => setArch(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 font-bold text-xs"
        >
          <option>CheXNet DenseNet-121</option>
          <option>ResNet-50 v2 Backbone</option>
          <option>Vision Transformer ViT-B/16</option>
        </select>
        <button onClick={handleStartLive} className="w-full py-2 rounded-full bg-[#0056D2] text-white font-bold text-xs">
          Start Real-Time Training Job
        </button>
      </RealtimeFeatureCard>

      {/* 2. Live Epoch & Loss Stream */}
      <RealtimeFeatureCard number={2} title="Live Epoch & Loss Stream" status={activeJob?.status || 'Idle'} icon={Activity}>
        <div className="space-y-1.5">
          <div className="flex justify-between font-mono text-[11px]">
            <span>Progress: <strong>{activeJob?.progress ?? 0}%</strong></span>
            <span>Acc: <strong className="text-emerald-600">{activeJob?.accuracy ?? 0}%</strong></span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
            <div className="h-full bg-[#0056D2] transition-all duration-300" style={{ width: `${activeJob?.progress ?? 0}%` }} />
          </div>
          <p className="font-mono text-[11px] text-slate-500">
            Loss: <strong>{liveTick?.loss ?? activeJob?.loss ?? 0}</strong> {liveTick?.epoch ? `• Epoch ${liveTick.epoch}` : ''}
          </p>
        </div>
      </RealtimeFeatureCard>

      {/* 3. Pause / Resume / Stop */}
      <RealtimeFeatureCard number={3} title="Live Worker Controls" status={activeJob?.id || 'None'} icon={Pause}>
        <div className="flex gap-1.5">
          <button
            disabled={!activeJob}
            onClick={() => activeJob && handleControl(activeJob.id, 'pause')}
            className="flex-1 py-1.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[11px]"
          >
            Pause
          </button>
          <button
            disabled={!activeJob}
            onClick={() => activeJob && handleControl(activeJob.id, 'resume')}
            className="flex-1 py-1.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]"
          >
            Resume
          </button>
          <button
            disabled={!activeJob}
            onClick={() => activeJob && handleControl(activeJob.id, 'stop')}
            className="flex-1 py-1.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[11px]"
          >
            Stop
          </button>
        </div>
      </RealtimeFeatureCard>

      {/* 4. VRAM & ETA Estimator */}
      <RealtimeFeatureCard number={4} title="Live VRAM & ETA Estimator" status={`${estVramGb} GB`} icon={Cpu}>
        <div className="flex gap-2">
          <input
            type="number"
            value={epochs}
            onChange={(e) => setEpochs(Number(e.target.value))}
            className="w-1/2 rounded-xl border border-slate-200 px-2 py-1 font-mono"
            title="Epochs"
          />
          <select
            value={batchSize}
            onChange={(e) => setBatchSize(Number(e.target.value))}
            className="w-1/2 rounded-xl border border-slate-200 px-2 py-1 font-mono"
          >
            <option value={16}>BS: 16</option>
            <option value={32}>BS: 32</option>
            <option value={64}>BS: 64</option>
          </select>
        </div>
      </RealtimeFeatureCard>

      {/* 5. SQLite Training History */}
      <RealtimeFeatureCard number={5} title="SQLite Jobs History" status={`${jobs.length} jobs`} icon={RefreshCw}>
        <div className="space-y-1 max-h-20 overflow-y-auto text-[11px]">
          {jobs.slice(0, 3).map((j) => (
            <div key={j.id} className="flex justify-between bg-slate-50 px-2 py-1 rounded-lg">
              <span className="font-mono font-bold text-[#0056D2]">{j.id}</span>
              <span>{j.status}</span>
              <span className="font-mono">{j.progress}%</span>
            </div>
          ))}
        </div>
      </RealtimeFeatureCard>

      {/* 6. Export Checkpoint Metadata */}
      <RealtimeFeatureCard number={6} title="Export Checkpoint Bundle" status="ONNX/JSON" icon={Download}>
        <p>Download weights & hyperparameter checkpoint manifest.</p>
        <button
          onClick={() => {
            downloadBlob(`checkpoint_${activeJob?.id || 'latest'}.json`, JSON.stringify(activeJob || {}, null, 2))
            addToast({ title: 'Checkpoint Exported', message: 'Metadata JSON downloaded.', type: 'success' })
          }}
          className="w-full py-2 rounded-full bg-slate-800 text-white font-bold text-xs"
        >
          Export Checkpoint JSON
        </button>
      </RealtimeFeatureCard>
    </RealtimeSection>
  )
}

/* ==================== 12. DOCTORS & STAFF (6 Real-Time Features) ==================== */
export function UsersRealtimeSuite() {
  const { connected, events } = useRealtime()
  const { addToast } = useStore()
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const fetchUsers = async () => {
    try {
      const res = await apiClient.get('/users')
      setUsers(res.data.users || [])
    } catch {
      // silent
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [events.length])

  const handleAddUser = async (e) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    try {
      await apiClient.post('/users', {
        name: name.trim(),
        email: email.trim(),
        role: 'Attending Radiologist',
        department: 'Thoracic Imaging',
      })
      setName('')
      setEmail('')
      addToast({ title: 'Clinician Added', message: 'Saved to SQLite users table.', type: 'success' })
      fetchUsers()
    } catch {
      addToast({ title: 'Error', message: 'Email may already exist or backend offline.', type: 'error' })
    }
  }

  const handleToggleStatus = async (u) => {
    const next = u.status === 'Active' ? 'Suspended' : 'Active'
    try {
      await realtimeApi.updateUser(u.id, { status: next })
      addToast({ title: 'Access Updated', message: `${u.name} -> ${next}`, type: 'info' })
      fetchUsers()
    } catch {
      addToast({ title: 'Failed', message: 'Could not update user.', type: 'error' })
    }
  }

  const handleDeleteUser = async (id) => {
    try {
      await realtimeApi.deleteUser(id)
      addToast({ title: 'Staff Removed', message: `${id} revoked from SQLite.`, type: 'warning' })
      fetchUsers()
    } catch {
      addToast({ title: 'Failed', message: 'Could not delete user.', type: 'error' })
    }
  }

  const filtered = users.filter(
    (u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.role.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <RealtimeSection
      title="Doctors & Staff Live RBAC Directory"
      subtitle="Real-time SQLite clinician enrollment, access toggling, and roster export"
      connected={connected}
    >
      {/* 1. Enroll Clinician */}
      <RealtimeFeatureCard number={1} title="Quick Staff Enrollment" status="POST /users" icon={Plus}>
        <form onSubmit={handleAddUser} className="space-y-1.5">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Dr. Name" className="w-full rounded-xl border border-slate-200 px-2 py-1 text-xs" />
          <div className="flex gap-1.5">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="flex-1 rounded-xl border border-slate-200 px-2 py-1 text-xs" />
            <button type="submit" className="px-3 py-1 rounded-xl bg-[#0056D2] text-white font-bold">Add</button>
          </div>
        </form>
      </RealtimeFeatureCard>

      {/* 2. Search Staff */}
      <RealtimeFeatureCard number={2} title="Live Staff Search" status={`${filtered.length} matched`} icon={Search}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by name or role..."
          className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs"
        />
      </RealtimeFeatureCard>

      {/* 3. Active/Suspended Toggle */}
      <RealtimeFeatureCard number={3} title="1-Click Access Toggle" status="PATCH /users" icon={UserCheck}>
        <div className="space-y-1 max-h-24 overflow-y-auto text-[11px]">
          {filtered.slice(0, 2).map((u) => (
            <div key={u.id} className="flex items-center justify-between bg-slate-50 px-2 py-1 rounded-lg">
              <span className="font-bold truncate max-w-[115px]">{u.name}</span>
              <button onClick={() => handleToggleStatus(u)} className="px-2 py-0.5 rounded-full bg-blue-100 text-[#0056D2] font-bold">
                {u.status}
              </button>
            </div>
          ))}
        </div>
      </RealtimeFeatureCard>

      {/* 4. Remove Staff */}
      <RealtimeFeatureCard number={4} title="Revoke Staff Record" status="DELETE /users" icon={Trash2}>
        <p>Remove last matching clinician from SQLite directory.</p>
        <button
          disabled={filtered.length <= 1}
          onClick={() => filtered.length > 1 && handleDeleteUser(filtered[filtered.length - 1].id)}
          className="w-full py-2 rounded-full bg-rose-600 disabled:opacity-40 text-white font-bold text-xs"
        >
          Revoke {filtered[filtered.length - 1]?.name || 'N/A'}
        </button>
      </RealtimeFeatureCard>

      {/* 5. Sync */}
      <RealtimeFeatureCard number={5} title="Resync Staff Table" status={`${users.length} total`} icon={RefreshCw}>
        <p>Pull latest clinician access states from SQLite.</p>
        <button onClick={fetchUsers} className="w-full py-2 rounded-full bg-slate-800 text-white font-bold text-xs">
          Refresh Staff Directory
        </button>
      </RealtimeFeatureCard>

      {/* 6. Export CSV */}
      <RealtimeFeatureCard number={6} title="Export Staff CSV" status="CSV" icon={Download}>
        <p>Download live clinician roster in CSV format.</p>
        <button
          onClick={() => {
            const csv = 'ID,Name,Email,Role,Department,Status\n' + filtered.map((u) => `${u.id},"${u.name}",${u.email},"${u.role}","${u.department}",${u.status}`).join('\n')
            downloadBlob('chestai_staff.csv', csv, 'text/csv')
            addToast({ title: 'Staff CSV Exported', message: `Exported ${filtered.length} clinicians.`, type: 'success' })
          }}
          className="w-full py-2 rounded-full bg-emerald-600 text-white font-bold text-xs"
        >
          Export Staff CSV
        </button>
      </RealtimeFeatureCard>
    </RealtimeSection>
  )
}

/* ==================== 13. NOTIFICATIONS (6 Real-Time Features) ==================== */
export function NotificationsRealtimeSuite() {
  const { connected, events } = useRealtime()
  const { addToast } = useStore()
  const [items, setItems] = useState([])
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [alertText, setAlertText] = useState('Urgent ICU CXR Review Required')
  const [chimeEnabled, setChimeEnabled] = useState(true)

  const fetchNotifications = async () => {
    try {
      const res = await apiClient.get('/notifications')
      setItems(res.data.notifications || [])
    } catch {
      // silent
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  useEffect(() => {
    const latest = events[0]
    if (latest?.type === 'notification_created' || latest?.type === 'notifications_cleared') {
      if (latest?.type === 'notification_created' && chimeEnabled) {
        try { audioService.playBeep?.() } catch { /* ignore */ }
      }
      fetchNotifications()
    }
  }, [events, chimeEnabled])

  const handleBroadcast = async () => {
    try {
      await realtimeApi.createNotification({
        type: 'critical',
        title: alertText || 'Clinical Alert',
        message: 'Dispatched via real-time SSE clinical broadcast.',
        priority: 'Critical',
      })
      addToast({ title: 'Alert Dispatched', message: 'Persisted in SQLite & pushed via SSE.', type: 'warning' })
      fetchNotifications()
    } catch {
      addToast({ title: 'Failed', message: 'Backend unreachable.', type: 'error' })
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await realtimeApi.markAllNotificationsRead()
      addToast({ title: 'Inbox Cleared', message: 'All alerts marked read.', type: 'success' })
      fetchNotifications()
    } catch {
      addToast({ title: 'Failed', message: 'Backend unreachable.', type: 'error' })
    }
  }

  const handleDelete = async (id) => {
    try {
      await realtimeApi.deleteNotification(id)
      fetchNotifications()
    } catch {
      // ignore
    }
  }

  const filtered = items.filter((n) => priorityFilter === 'All' || n.priority === priorityFilter)

  return (
    <RealtimeSection
      title="Notifications Live SSE Alert Center"
      subtitle="Real-time clinical alert broadcasting, SQLite read-state sync, and audio chime"
      connected={connected}
    >
      {/* 1. Broadcast Alert */}
      <RealtimeFeatureCard number={1} title="Live Alert Broadcaster" status="SSE Push" icon={Bell}>
        <input value={alertText} onChange={(e) => setAlertText(e.target.value)} className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs" />
        <button onClick={handleBroadcast} className="w-full py-2 rounded-full bg-rose-600 text-white font-bold text-xs">
          Dispatch Critical Alert
        </button>
      </RealtimeFeatureCard>

      {/* 2. Live Inbox */}
      <RealtimeFeatureCard number={2} title="Live SQLite Alert Feed" status={`${items.filter((i) => !i.is_read).length} unread`} icon={Activity}>
        <div className="space-y-1 max-h-24 overflow-y-auto text-[11px]">
          {filtered.slice(0, 3).map((n) => (
            <div key={n.id} className="flex items-center justify-between bg-slate-50 px-2 py-1 rounded-lg">
              <span className={`truncate max-w-[140px] ${n.is_read ? 'text-slate-400' : 'font-bold text-slate-900'}`}>{n.title}</span>
              <button onClick={() => handleDelete(n.id)} className="text-rose-500 hover:text-rose-700 font-bold">×</button>
            </div>
          ))}
        </div>
      </RealtimeFeatureCard>

      {/* 3. Priority Filter */}
      <RealtimeFeatureCard number={3} title="Priority Filter" status={priorityFilter} icon={Filter}>
        <div className="flex gap-1.5 flex-wrap">
          {['All', 'Critical', 'Normal', 'Low'].map((p) => (
            <button
              key={p}
              onClick={() => setPriorityFilter(p)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                priorityFilter === p ? 'bg-[#0056D2] text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </RealtimeFeatureCard>

      {/* 4. Mark All Read */}
      <RealtimeFeatureCard number={4} title="Mark All Read" status="SQLite Sync" icon={CheckCircle2}>
        <p>Clear unread badge across sidebar and database.</p>
        <button onClick={handleMarkAllRead} className="w-full py-2 rounded-full bg-emerald-600 text-white font-bold text-xs">
          Mark All Read Now
        </button>
      </RealtimeFeatureCard>

      {/* 5. Audio Chime Toggle */}
      <RealtimeFeatureCard number={5} title="Live Audio Chime" status={chimeEnabled ? 'ON' : 'OFF'} icon={Volume2}>
        <p>Play acoustic alert when Critical SSE notifications arrive.</p>
        <button
          onClick={() => setChimeEnabled(!chimeEnabled)}
          className={`w-full py-2 rounded-full font-bold text-xs ${chimeEnabled ? 'bg-[#0056D2] text-white' : 'bg-slate-200 text-slate-700'}`}
        >
          {chimeEnabled ? 'Audio Chime Enabled' : 'Audio Chime Muted'}
        </button>
      </RealtimeFeatureCard>

      {/* 6. Refresh */}
      <RealtimeFeatureCard number={6} title="Force Inbox Sync" status="GET /notifications" icon={RefreshCw}>
        <p>Pull latest notifications from SQLite.</p>
        <button onClick={fetchNotifications} className="w-full py-2 rounded-full bg-slate-800 text-white font-bold text-xs">
          Sync Notifications
        </button>
      </RealtimeFeatureCard>
    </RealtimeSection>
  )
}

/* ==================== 14. SECURITY & AUDIT (6 Real-Time Features) ==================== */
export function SecurityRealtimeSuite() {
  const { connected, events } = useRealtime()
  const { addToast } = useStore()
  const [logs, setLogs] = useState([])
  const [sessions, setSessions] = useState([])
  const [statusFilter, setStatusFilter] = useState('All')

  const fetchSecurity = async () => {
    try {
      const [lRes, sRes] = await Promise.all([apiClient.get('/security/logs'), realtimeApi.listSessions()])
      setLogs(lRes.data.logs || [])
      setSessions(sRes.sessions || [])
    } catch {
      // silent
    }
  }

  useEffect(() => {
    fetchSecurity()
  }, [events.length])

  const handleLogEvent = async () => {
    try {
      await realtimeApi.createSecurityLog({
        userName: 'Dr. Marcus Chen',
        action: 'HIPAA Compliance Spot-Check',
        resource: 'PACS-AUDIT-STREAM',
        status: 'Success',
      })
      addToast({ title: 'Audit Logged', message: 'Security event written to SQLite.', type: 'success' })
      fetchSecurity()
    } catch {
      addToast({ title: 'Error', message: 'Backend unreachable.', type: 'error' })
    }
  }

  const handleRevoke = async (sessId) => {
    try {
      await realtimeApi.revokeSession(sessId)
      addToast({ title: 'Session Revoked', message: `${sessId} terminated in SQLite.`, type: 'warning' })
      fetchSecurity()
    } catch {
      addToast({ title: 'Failed', message: 'Could not revoke session.', type: 'error' })
    }
  }

  const filteredLogs = logs.filter((l) => statusFilter === 'All' || l.status === statusFilter)

  return (
    <RealtimeSection
      title="Security & HIPAA Audit Live Stream"
      subtitle="Real-time SQLite audit trail, active JWT session revocation, and anomaly monitoring"
      connected={connected}
    >
      {/* 1. Live Audit Stream */}
      <RealtimeFeatureCard number={1} title="Live Audit Trail" status={`${logs.length} events`} icon={ShieldCheck}>
        <div className="space-y-1 max-h-24 overflow-y-auto text-[11px]">
          {filteredLogs.slice(0, 3).map((l) => (
            <div key={l.id} className="flex justify-between bg-slate-50 px-2 py-1 rounded-lg">
              <span className="font-bold truncate max-w-[130px]">{l.action}</span>
              <span className="font-mono text-emerald-600">{l.status}</span>
            </div>
          ))}
        </div>
      </RealtimeFeatureCard>

      {/* 2. Manual Security Log */}
      <RealtimeFeatureCard number={2} title="Log Compliance Check" status="POST /security/log" icon={Plus}>
        <p>Record an immutable HIPAA audit entry in SQLite.</p>
        <button onClick={handleLogEvent} className="w-full py-2 rounded-full bg-[#0056D2] text-white font-bold text-xs">
          Record Audit Event
        </button>
      </RealtimeFeatureCard>

      {/* 3. Status Filter */}
      <RealtimeFeatureCard number={3} title="Filter Audit Status" status={statusFilter} icon={Filter}>
        <div className="flex gap-1.5">
          {['All', 'Success', 'Warning'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                statusFilter === s ? 'bg-[#0056D2] text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </RealtimeFeatureCard>

      {/* 4. Active Session Revoker */}
      <RealtimeFeatureCard number={4} title="Live JWT Sessions" status={`${sessions.length} active`} icon={KeyRound}>
        <div className="space-y-1 max-h-24 overflow-y-auto text-[11px]">
          {sessions.slice(0, 2).map((s) => (
            <div key={s.id} className="flex items-center justify-between bg-slate-50 px-2 py-1 rounded-lg">
              <span className="font-bold truncate max-w-[115px]">{s.user_name}</span>
              <button onClick={() => handleRevoke(s.id)} className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold">
                Revoke
              </button>
            </div>
          ))}
        </div>
      </RealtimeFeatureCard>

      {/* 5. Anomaly Counter */}
      <RealtimeFeatureCard number={5} title="Warning / Anomaly Count" status="Live Monitor" icon={ShieldAlert}>
        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between">
          <span className="font-bold text-amber-800">Flagged Events</span>
          <span className="font-mono text-lg font-black text-amber-700">
            {logs.filter((l) => l.status !== 'Success').length}
          </span>
        </div>
      </RealtimeFeatureCard>

      {/* 6. Export Audit Trail */}
      <RealtimeFeatureCard number={6} title="Export Audit CSV" status="HIPAA" icon={Download}>
        <p>Download complete SQLite security & access log.</p>
        <button
          onClick={() => {
            const csv = 'ID,Timestamp,User,Action,Resource,IP,Status\n' + filteredLogs.map((l) => `${l.id},${l.timestamp},"${l.user_name}","${l.action}","${l.resource}",${l.ip_address},${l.status}`).join('\n')
            downloadBlob('chestai_audit_logs.csv', csv, 'text/csv')
            addToast({ title: 'Audit Exported', message: `Exported ${filteredLogs.length} audit entries.`, type: 'success' })
          }}
          className="w-full py-2 rounded-full bg-emerald-600 text-white font-bold text-xs"
        >
          Export Audit CSV
        </button>
      </RealtimeFeatureCard>
    </RealtimeSection>
  )
}

/* ==================== 15. SETTINGS (6 Real-Time Features) ==================== */
export function SettingsRealtimeSuite() {
  const { connected, telemetry } = useRealtime()
  const { addToast, pacsMidnightMode, togglePacsMidnightMode } = useStore()
  const [settings, setSettings] = useState({
    activeModel: 'CheXNet DenseNet-121 v2.4',
    confidenceThreshold: 0.5,
    autoBackup: true,
    language: 'en',
  })
  const [dbStatus, setDbStatus] = useState(null)
  const [pingMs, setPingMs] = useState(null)

  const loadSettings = async () => {
    try {
      const [sRes, dRes] = await Promise.all([realtimeApi.getSettings(), apiClient.get('/system/db-status')])
      if (sRes.settings) setSettings(sRes.settings)
      setDbStatus(dRes.data)
    } catch {
      // silent
    }
  }

  useEffect(() => {
    loadSettings()
  }, [])

  const handleSaveSettings = async () => {
    try {
      await realtimeApi.saveSettings({ ...settings, pacsMidnightMode })
      addToast({ title: 'Settings Persisted', message: 'Saved clinical_config to SQLite.', type: 'success' })
    } catch {
      addToast({ title: 'Save Failed', message: 'Backend unreachable.', type: 'error' })
    }
  }

  const handlePingHealth = async () => {
    const t0 = performance.now()
    try {
      await apiClient.get('/health')
      const dt = Math.round(performance.now() - t0)
      setPingMs(dt)
      addToast({ title: 'Backend Healthy', message: `FastAPI responded in ${dt}ms.`, type: 'success' })
    } catch {
      addToast({ title: 'Offline', message: 'Backend unreachable.', type: 'error' })
    }
  }

  const handleBackup = async () => {
    try {
      const data = await realtimeApi.exportBackup()
      downloadBlob(`chestai_backup_${Date.now()}.json`, JSON.stringify(data, null, 2))
      addToast({ title: 'Backup Downloaded', message: 'Full SQLite snapshot exported.', type: 'success' })
    } catch {
      addToast({ title: 'Backup Failed', message: 'Backend unreachable.', type: 'error' })
    }
  }

  return (
    <RealtimeSection
      title="Settings Real-Time Persistence & Diagnostics"
      subtitle="Persist configuration to SQLite, run live health diagnostics, and export full DB backups"
      connected={connected}
    >
      {/* 1. Persistent Config Sync */}
      <RealtimeFeatureCard number={1} title="Persist Config to SQLite" status="PUT /settings" icon={Save}>
        <div className="flex items-center justify-between">
          <span>Threshold: <strong>{Math.round((settings.confidenceThreshold ?? 0.5) * 100)}%</strong></span>
          <input
            type="range"
            min="0.2"
            max="0.9"
            step="0.05"
            value={settings.confidenceThreshold ?? 0.5}
            onChange={(e) => setSettings({ ...settings, confidenceThreshold: parseFloat(e.target.value) })}
            className="w-28 accent-[#0056D2]"
          />
        </div>
        <button onClick={handleSaveSettings} className="w-full py-2 rounded-full bg-[#0056D2] text-white font-bold text-xs">
          Save Settings to SQLite
        </button>
      </RealtimeFeatureCard>

      {/* 2. Live DB Status */}
      <RealtimeFeatureCard number={2} title="Live SQLite Table Counts" status={dbStatus?.status || 'Synced'} icon={Database}>
        <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
          <div className="bg-slate-50 p-1.5 rounded-lg">Patients: <strong>{dbStatus?.tables?.patients ?? '—'}</strong></div>
          <div className="bg-slate-50 p-1.5 rounded-lg">Scans: <strong>{dbStatus?.tables?.scans ?? '—'}</strong></div>
          <div className="bg-slate-50 p-1.5 rounded-lg">Reports: <strong>{dbStatus?.tables?.reports ?? '—'}</strong></div>
          <div className="bg-slate-50 p-1.5 rounded-lg">Logs: <strong>{dbStatus?.tables?.audit_logs ?? '—'}</strong></div>
        </div>
      </RealtimeFeatureCard>

      {/* 3. Midnight PACS Toggle */}
      <RealtimeFeatureCard number={3} title="PACS Midnight Mode Sync" status={pacsMidnightMode ? 'Dark' : 'Light'} icon={Settings}>
        <p>Toggle clinical dark mode and persist preference.</p>
        <button onClick={togglePacsMidnightMode} className="w-full py-2 rounded-full bg-slate-800 text-white font-bold text-xs">
          Toggle PACS Midnight Mode
        </button>
      </RealtimeFeatureCard>

      {/* 4. Backend Health & RTT */}
      <RealtimeFeatureCard number={4} title="FastAPI Health & RTT" status={pingMs ? `${pingMs}ms` : 'Ready'} icon={Activity}>
        <p>Uptime: <strong>{telemetry?.uptimeSeconds ?? 0}s</strong> • SSE: <strong>{connected ? 'Connected' : 'Offline'}</strong></p>
        <button onClick={handlePingHealth} className="w-full py-2 rounded-full bg-indigo-600 text-white font-bold text-xs">
          Ping /api/v1/health
        </button>
      </RealtimeFeatureCard>

      {/* 5. Full DB Backup */}
      <RealtimeFeatureCard number={5} title="Live SQLite Full Backup" status="JSON Snapshot" icon={Download}>
        <p>Export all 8 clinical SQLite tables into one JSON snapshot.</p>
        <button onClick={handleBackup} className="w-full py-2 rounded-full bg-emerald-600 text-white font-bold text-xs">
          Download Full DB Backup
        </button>
      </RealtimeFeatureCard>

      {/* 6. Reload Settings */}
      <RealtimeFeatureCard number={6} title="Reload Server Config" status="GET /settings" icon={RefreshCw}>
        <p>Reload persisted configuration from SQLite.</p>
        <button onClick={loadSettings} className="w-full py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs">
          Reload from Server
        </button>
      </RealtimeFeatureCard>
    </RealtimeSection>
  )
}
