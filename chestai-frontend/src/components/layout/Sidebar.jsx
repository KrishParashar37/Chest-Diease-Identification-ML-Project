import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  UploadCloud,
  Activity,
  Layers,
  Users,
  Clock,
  FileText,
  BarChart3,
  Cpu,
  Database,
  PlayCircle,
  UserCheck,
  Bell,
  ShieldCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  Stethoscope
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import { cn } from '../../utils/cn'

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
  { path: '/upload', label: 'X-ray Upload', icon: UploadCloud, badge: 'New' },
  { path: '/detection', label: 'AI Detection', icon: Activity, badge: null },
  { path: '/explainable-ai', label: 'Explainable AI', icon: Layers, badge: 'Grad-CAM' },
  { path: '/patients', label: 'Patients', icon: Users, badge: null },
  { path: '/history', label: 'Scan History', icon: Clock, badge: null },
  { path: '/reports', label: 'Medical Reports', icon: FileText, badge: null },
  { path: '/analytics', label: 'Analytics', icon: BarChart3, badge: null },
  { path: '/model-monitoring', label: 'Model Monitoring', icon: Cpu, badge: 'Active' },
  { path: '/datasets', label: 'Dataset Mgmt', icon: Database, badge: null },
  { path: '/training', label: 'Model Training', icon: PlayCircle, badge: null },
  { path: '/users', label: 'Doctors & Staff', icon: UserCheck, badge: null },
  { path: '/notifications', label: 'Notifications', icon: Bell, badgeCount: true },
  { path: '/security', label: 'Security & Audit', icon: ShieldCheck, badge: null },
  { path: '/settings', label: 'Settings', icon: Settings, badge: null },
]

export default function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, notifications, setQuickUploadOpen } = useStore()
  const unreadNotifications = notifications.filter((n) => !n.read).length

  return (
    <aside
      className={cn(
        'fixed top-0 left-0 z-40 h-screen transition-all duration-300 ease-in-out',
        'bg-white border-r border-slate-200/90 shadow-sm flex flex-col',
        sidebarCollapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center px-4 border-b border-slate-100 justify-between">
        <NavLink to="/dashboard" className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-2xl bg-[#0056D2] flex items-center justify-center shadow-clinic-btn shrink-0">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          {!sidebarCollapsed && (
            <div className="flex flex-col">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Chest<span className="text-[#0056D2]">AI</span>
              </span>
              <span className="text-[10px] uppercase font-bold text-[#0056D2] tracking-wider">
                150-Feature Clinic
              </span>
            </div>
          )}
        </NavLink>

        <button
          onClick={toggleSidebar}
          aria-label="Toggle Sidebar"
          className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Quick Action Pill Button */}
      <div className="p-3">
        <button
          onClick={() => setQuickUploadOpen(true)}
          className={cn(
            'w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-full',
            'bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all transform active:scale-95'
          )}
        >
          <PlusCircle className="w-4 h-4 shrink-0" />
          {!sidebarCollapsed && <span>Quick X-ray Upload</span>}
        </button>
      </div>

      {/* Navigation Links Scrollable List */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group',
                  isActive
                    ? 'bg-[#0056D2] text-white shadow-clinic-btn'
                    : 'text-slate-600 hover:text-[#0056D2] hover:bg-[#e8f1fd]/70'
                )
              }
              title={sidebarCollapsed ? item.label : undefined}
            >
              <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
              {!sidebarCollapsed && <span className="flex-1 truncate">{item.label}</span>}

              {!sidebarCollapsed && item.badge && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#0056D2]">
                  {item.badge}
                </span>
              )}

              {!sidebarCollapsed && item.badgeCount && unreadNotifications > 0 && (
                <span className="w-5 h-5 flex items-center justify-center rounded-full bg-rose-500 text-white font-bold text-[10px] shadow-sm">
                  {unreadNotifications}
                </span>
              )}
            </NavLink>
          )
        })}
      </div>

      {/* Model & System Health Footer */}
      <div className="p-3 border-t border-slate-100 bg-[#f8fafc]">
        <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-200/80 shadow-clinic-subtle">
          <div className="relative">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <div className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-75" />
          </div>
          {!sidebarCollapsed && (
            <div className="flex flex-col text-[11px] leading-tight min-w-0">
              <span className="text-slate-900 font-bold truncate">DenseNet-121 v2.4</span>
              <span className="text-emerald-600 font-semibold text-[10px]">Active • 142ms latency</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
