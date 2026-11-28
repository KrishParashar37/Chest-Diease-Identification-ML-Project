import React, { useState } from 'react'
import {
  ShieldCheck,
  Lock,
  Download,
  AlertTriangle,
  Search,
  Filter,
  CheckCircle2,
  Key,
  Users,
  Clock,
  LogOut,
  Smartphone,
  Laptop
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import Badge from '../../components/common/Badge'
import { SecurityRealtimeSuite } from '../../components/realtime/Pages11To15Suites'

export default function SecurityPage() {
  const { auditLogs, addToast } = useStore()
  const [filterEvent, setFilterEvent] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const [activeSessions, setActiveSessions] = useState([
    { id: 'SES-991', device: 'Chrome on Windows 11 (Workstation 4)', ip: '10.240.12.44', location: 'Radiology Suite A', current: true },
    { id: 'SES-882', device: 'Safari on iPad Pro (Mobile Cart)', ip: '10.240.14.88', location: 'ICU Ward 3B', current: false },
    { id: 'SES-773', device: 'Firefox on macOS (On-call Laptop)', ip: '172.16.4.12', location: 'Remote VPN', current: false },
  ])

  const handleRevokeSession = (sessionId) => {
    setActiveSessions(activeSessions.filter((s) => s.id !== sessionId))
    addToast({ title: 'Session Terminated', message: `Revoked session ${sessionId} token.`, type: 'warning' })
  }

  const handleExportLogs = (format) => {
    addToast({
      title: 'HIPAA Audit Trail Exported',
      message: `Exported ${auditLogs.length} verified security audit records as ${format.toUpperCase()}.`,
      type: 'success'
    })
  }

  const filteredLogs = auditLogs.filter((log) => {
    const matchesFilter = filterEvent === 'all' || log.event.toLowerCase().includes(filterEvent.toLowerCase())
    const matchesSearch =
      log.event.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.ip.includes(searchQuery)
    return matchesFilter && matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
              HIPAA & SOC 2 Type II Compliance
            </span>
            <span className="text-xs text-slate-500 font-mono">256-bit Immutable Audit Chain</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Security Controls & Clinical Audit Trail
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Immutable tracking of patient record access, authentication events, radiograph exports, and active session tokens.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExportLogs('csv')}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-sm transition-colors"
          >
            <Download className="w-4 h-4 text-[#0056D2]" />
            <span>Export CSV Audit</span>
          </button>
          <button
            onClick={() => handleExportLogs('json')}
            className="flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Encrypted JSON Log</span>
          </button>
        </div>
      </div>

      {/* Security stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-clinic-card space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">HIPAA Access Events</span>
          <h3 className="text-2xl font-black text-slate-900">4,812</h3>
          <span className="text-xs text-emerald-600 font-bold">100% Policy Compliant</span>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-clinic-card space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Failed Auth Blocked</span>
          <h3 className="text-2xl font-black text-rose-600">3 attempts</h3>
          <span className="text-xs text-slate-500 font-medium">Rate-limited IP blocked</span>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-clinic-card space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Active Doctor Sessions</span>
          <h3 className="text-2xl font-black text-[#0056D2]">{activeSessions.length} active</h3>
          <span className="text-xs text-slate-500 font-medium">Encrypted TLS 1.3</span>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-clinic-card space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Integrity Key Rotation</span>
          <h3 className="text-2xl font-black text-emerald-600">Valid</h3>
          <span className="text-xs text-slate-500 font-medium">Next: in 24 days</span>
        </div>
      </div>

      {/* Search and Category Filter */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/90 shadow-clinic-card flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search audit trail by User, IP, Event, or Action..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#f8fafc] text-xs text-slate-800 pl-10 pr-4 py-2.5 rounded-full border border-slate-200 focus:outline-none focus:border-[#0056D2]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto text-xs">
          {['all', 'Scan', 'Report', 'Authentication', 'Token'].map((f) => (
            <button
              key={f}
              onClick={() => setFilterEvent(f)}
              className={`px-3.5 py-1.5 rounded-full font-bold transition-colors shrink-0 ${
                filterEvent === f
                  ? 'bg-[#0056D2] text-white shadow-sm'
                  : 'bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {f === 'all' ? 'All Audit Events' : f}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#0056D2]" />
            Audit Trail Events Log
          </h2>
          <span className="text-xs text-slate-500 font-semibold">Showing {filteredLogs.length} recorded events</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] text-slate-600 border-b border-slate-200 uppercase tracking-wider font-bold">
              <tr>
                <th className="p-3">Log ID</th>
                <th className="p-3">Event Action</th>
                <th className="p-3">User & IP Address</th>
                <th className="p-3">Detailed Event Action</th>
                <th className="p-3">Timestamp</th>
                <th className="p-3 text-right">Compliance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-blue-50/40 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-[#0056D2]">{log.id}</td>
                  <td className="p-3.5 font-bold text-slate-900">{log.event}</td>
                  <td className="p-3.5">
                    <span className="font-bold text-slate-800 block">{log.user}</span>
                    <span className="font-mono text-[10px] text-slate-400">{log.ip}</span>
                  </td>
                  <td className="p-3.5 text-slate-600 text-[11px] max-w-md font-medium">{log.details}</td>
                  <td className="p-3.5 font-mono text-slate-500 text-[11px]">{log.timestamp}</td>
                  <td className="p-3.5 text-right">
                    <Badge variant={log.status.includes('Compliant') || log.status === 'Success' ? 'success' : 'danger'}>
                      {log.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Session Management */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Laptop className="w-4 h-4 text-[#0056D2]" />
            Active Session Management & Remote Revocation
          </h2>
          <span className="text-xs text-slate-500 font-mono">JWT Bearer Token Pool</span>
        </div>

        <div className="space-y-2">
          {activeSessions.map((session) => (
            <div
              key={session.id}
              className="p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200 flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-3">
                <Laptop className="w-5 h-5 text-[#0056D2] shrink-0" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{session.device}</span>
                    {session.current && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-100 text-[#0056D2] font-bold font-mono">
                        THIS DEVICE
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">
                    IP: {session.ip} • Location: {session.location} • Token: {session.id}
                  </span>
                </div>
              </div>

              {!session.current && (
                <button
                  onClick={() => handleRevokeSession(session.id)}
                  className="px-4 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition-colors flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Terminate</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <SecurityRealtimeSuite />
    </div>
  )
}
