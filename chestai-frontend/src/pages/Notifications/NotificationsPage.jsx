import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  Search,
  Filter,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  Info,
  Sliders,
  Settings,
  Mail,
  Volume2,
  ExternalLink
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import { NotificationsRealtimeSuite } from '../../components/realtime/Pages11To15Suites'

export default function NotificationsPage() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearAllNotifications,
    addToast
  } = useStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [preferencesOpen, setPreferencesOpen] = useState(false)

  const [prefs, setPrefs] = useState({
    urgentSound: true,
    emailDailyDigest: false,
    aiCriticalAlerts: true,
    systemUptimePings: true,
    minPneumothoraxThreshold: '85%'
  })

  const navigate = useNavigate()

  const filteredNotifications = notifications.filter((n) => {
    const matchesCategory =
      activeCategory === 'All' ||
      (activeCategory === 'Urgent' && n.type === 'urgent') ||
      n.category === activeCategory
    const matchesSearch =
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.message.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
              Clinical Alert Feed
            </span>
            <span className="text-xs text-slate-500 font-mono">Real-Time WebSocket Push</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Notifications & Critical Alert Center
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Real-time critical findings triage, model telemetry anomalies, and PACS ingestion status.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setPreferencesOpen(true)}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-sm transition-colors"
          >
            <Settings className="w-4 h-4 text-[#0056D2]" />
            <span>Alert Preferences</span>
          </button>
          <button
            onClick={markAllNotificationsRead}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-[#0056D2] text-xs font-bold border border-blue-200 shadow-sm transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Mark All Read</span>
          </button>
          <button
            onClick={clearAllNotifications}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Inbox</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/90 shadow-clinic-card flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search alerts by pathology, patient, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#f8fafc] text-xs text-slate-800 pl-10 pr-4 py-2.5 rounded-full border border-slate-200 focus:outline-none focus:border-[#0056D2]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto text-xs">
          {['All', 'Urgent', 'AI Alerts', 'Scans', 'System', 'Security'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full font-bold transition-colors shrink-0 ${
                activeCategory === cat
                  ? 'bg-[#0056D2] text-white shadow-sm'
                  : 'bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Notification List */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-3">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((notif) => {
            let borderStyle = 'border-slate-200 bg-[#f8fafc]'
            let icon = <Info className="w-5 h-5 text-[#0056D2] shrink-0" />
            if (notif.type === 'urgent') {
              borderStyle = 'border-rose-200 bg-rose-50/50'
              icon = <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            } else if (notif.type === 'success') {
              borderStyle = 'border-emerald-200 bg-emerald-50/40'
              icon = <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            } else if (notif.type === 'warning') {
              borderStyle = 'border-amber-200 bg-amber-50/40'
              icon = <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            }

            return (
              <div
                key={notif.id}
                onClick={() => markNotificationRead(notif.id)}
                className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 cursor-pointer ${borderStyle} ${
                  !notif.read ? 'border-l-4 border-l-[#0056D2]' : 'opacity-80'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {icon}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{notif.title}</h4>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-[#0056D2]" />
                      )}
                      <Badge variant="primary" size="xs">{notif.category}</Badge>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed max-w-3xl font-medium">
                      {notif.message}
                    </p>
                    <span className="text-[10px] text-slate-400 font-mono font-medium block">
                      {notif.timestamp}
                    </span>
                  </div>
                </div>

                {notif.link && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate(notif.link)
                    }}
                    className="shrink-0 p-2.5 rounded-xl bg-white hover:bg-slate-100 text-[#0056D2] border border-slate-200 shadow-sm transition-colors"
                    title="View Findings"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                )}
              </div>
            )
          })
        ) : (
          <div className="text-center p-10 text-slate-400 text-xs">
            No notifications match your current category filter.
          </div>
        )}
      </div>

      {/* Notification Preferences Modal */}
      <Modal
        isOpen={preferencesOpen}
        onClose={() => setPreferencesOpen(false)}
        title="Notification & Triage Alert Preferences"
        subtitle="Manage push alerts, sound triggers, and critical threshold dispatches"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200">
            <div>
              <span className="font-bold text-slate-900 block">Audible Sound on Critical Diagnosis</span>
              <span className="text-slate-500 text-[11px]">Play audio alert on Pneumothorax or Severe Pneumonia</span>
            </div>
            <input
              type="checkbox"
              checked={prefs.urgentSound}
              onChange={(e) => setPrefs({ ...prefs, urgentSound: e.target.checked })}
              className="accent-[#0056D2] w-4 h-4 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200">
            <div>
              <span className="font-bold text-slate-900 block">Daily Email Triage Digest</span>
              <span className="text-slate-500 text-[11px]">Send daily PDF summaries to registered doctor inbox</span>
            </div>
            <input
              type="checkbox"
              checked={prefs.emailDailyDigest}
              onChange={(e) => setPrefs({ ...prefs, emailDailyDigest: e.target.checked })}
              className="accent-[#0056D2] w-4 h-4 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200">
            <div>
              <span className="font-bold text-slate-900 block">AI Critical Alert Dispatch</span>
              <span className="text-slate-500 text-[11px]">Flag scans with &gt;90% abnormal confidence instantly</span>
            </div>
            <input
              type="checkbox"
              checked={prefs.aiCriticalAlerts}
              onChange={(e) => setPrefs({ ...prefs, aiCriticalAlerts: e.target.checked })}
              className="accent-[#0056D2] w-4 h-4 cursor-pointer"
            />
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-100">
            <button
              onClick={() => {
                setPreferencesOpen(false)
                addToast({ title: 'Preferences Saved', message: 'Notification dispatch configuration updated.', type: 'success' })
              }}
              className="px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold"
            >
              Save Preferences
            </button>
          </div>
        </div>
      </Modal>

      <NotificationsRealtimeSuite />
    </div>
  )
}
