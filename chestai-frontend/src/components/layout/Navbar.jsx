import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search,
  Bell,
  Cpu,
  Upload,
  Phone,
  Mail,
  Clock,
  Sparkles,
  ShieldCheck,
  Stethoscope,
  Volume2,
  VolumeX,
  LogOut,
  Moon,
  Sun,
  Mic,
  ShieldAlert
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import { audioService } from '../../utils/audioService'
import VoiceCommandModal from '../common/VoiceCommandModal'

export default function Navbar() {
  const {
    notifications,
    currentUser,
    setQuickUploadOpen,
    pacsMidnightMode,
    togglePacsMidnightMode,
    setStatEmergencyAlert,
    logout,
    setCurrentUser
  } = useStore()
  const unreadCount = notifications.filter((n) => !n.read).length
  const navigate = useNavigate()
  const [soundEnabled, setSoundEnabled] = useState(audioService.isSoundEnabled())
  const [voiceModalOpen, setVoiceModalOpen] = useState(false)

  const handleToggleSound = () => {
    const newState = audioService.toggleSound()
    setSoundEnabled(newState)
  }

  const handleTriggerStatDemo = () => {
    audioService.playCriticalAlertSound()
    setStatEmergencyAlert({
      title: 'Emergency Thoracic Alert: Tension Pneumothorax (91.2%)',
      message: 'Patient Sophia Martinez (MRN-2026-4391): Tension Pneumothorax detected with mediastinal shift on Emergency radiograph. Immediate needle decompression advised.'
    })
  }

  return (
    <div className="sticky top-0 z-30">
      {/* Top Clinic Blue Strip (Exact match to reference image) */}
      <div className="bg-[#0056D2] text-white text-[11px] font-medium px-6 py-2 flex items-center justify-between border-b border-blue-700/50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1.5 opacity-90 hover:opacity-100 transition-opacity">
            <Mail className="w-3.5 h-3.5" />
            <span>clinical-diagnostics@chestai.hospital.org</span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 opacity-90 hover:opacity-100 transition-opacity">
            <Phone className="w-3.5 h-3.5" />
            <span>Emergency CXR Hotline: +1 (555) 911-2468</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 opacity-90">
            <Clock className="w-3.5 h-3.5" />
            <span>24/7 AI Diagnostic Service</span>
          </div>
          <span className="hidden md:inline px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold">
            HIPAA Compliant
          </span>
        </div>
      </div>

      {/* Main White Clinic Navbar */}
      <header className="h-16 px-6 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-sm flex items-center justify-between gap-4">
        {/* Search Input */}
        <div className="flex-1 max-w-md relative hidden sm:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search scans, patient MRN, pathologies, doctors..."
            className="w-full bg-[#f8fafc] text-xs text-slate-800 pl-10 pr-4 py-2.5 rounded-full border border-slate-200 focus:outline-none focus:border-[#0056D2] focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-slate-400"
            onKeyDown={(e) => {
              if (e.key === 'Enter') navigate('/history')
            }}
          />
        </div>

        {/* Action Controls & Indicators */}
        <div className="flex items-center gap-3">
          {/* Model Live Indicator (Pill badge like reference) */}
          <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e8f1fd] border border-blue-200 text-xs">
            <Cpu className="w-3.5 h-3.5 text-[#0056D2]" />
            <span className="text-slate-600 font-medium">Model:</span>
            <span className="text-[#0056D2] font-semibold">CheXNet DenseNet-121</span>
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse ml-1" />
          </div>

          {/* Quick Upload Button (Royal blue pill button from reference image) */}
          <button
            onClick={() => setQuickUploadOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white text-xs font-bold shadow-clinic-btn transition-all transform active:scale-95"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload X-ray</span>
          </button>

          {/* Feature 10: Hey ChestAI Voice Command Navigator */}
          <button
            onClick={() => {
              audioService.playClickSound()
              setVoiceModalOpen(true)
            }}
            title="Hey ChestAI Voice Commands"
            className="p-2.5 rounded-full bg-blue-50 border border-blue-200 text-[#0056D2] hover:bg-blue-100 transition-all shadow-sm relative group"
          >
            <Mic className="w-4 h-4 text-[#0056D2]" />
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 absolute top-1.5 right-1.5 animate-ping" />
          </button>

          {/* Feature 9: PACS Midnight Reading Room Dark Mode Toggle */}
          <button
            onClick={() => {
              audioService.playClickSound()
              togglePacsMidnightMode()
            }}
            title={pacsMidnightMode ? 'Switch to Clinic Daylight Mode' : 'Switch to PACS Midnight Reading Room'}
            className="p-2.5 rounded-full bg-slate-50 border border-slate-200 text-slate-600 hover:text-[#0056D2] hover:border-blue-200 hover:bg-blue-50/50 transition-all shadow-sm"
          >
            {pacsMidnightMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Feature 5: STAT Emergency Alert Trigger Shortcut */}
          <button
            onClick={handleTriggerStatDemo}
            title="Broadcast STAT Emergency Alert"
            className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition-colors"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
            <span>STAT Alert</span>
          </button>

          {/* Audio Sound FX Toggle */}
          <button
            onClick={handleToggleSound}
            title={soundEnabled ? 'Mute Clinical Sound FX' : 'Enable Clinical Sound FX'}
            className="p-2.5 rounded-full bg-slate-50 border border-slate-200 text-slate-600 hover:text-[#0056D2] hover:border-blue-200 hover:bg-blue-50/50 transition-all shadow-sm relative group"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-[#0056D2]" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 absolute top-1.5 right-1.5 animate-pulse" />
              </>
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {/* Notifications Icon with Badge */}
          <Link
            to="/notifications"
            className="relative p-2.5 rounded-full bg-slate-50 border border-slate-200 text-slate-600 hover:text-[#0056D2] hover:border-blue-200 hover:bg-blue-50/50 transition-all shadow-sm"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </Link>

          {/* User Profile Pill */}
          <Link
            to="/settings"
            className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-all shadow-sm"
          >
            <div className="w-7 h-7 rounded-full bg-[#0056D2] flex items-center justify-center text-white text-xs font-bold shadow">
              {currentUser?.name?.split(' ')?.[1]?.[0] || currentUser?.name?.[0] || 'D'}
            </div>
            <div className="hidden md:flex flex-col text-left">
              <span className="text-xs font-bold text-slate-800 leading-tight">{currentUser?.name || 'Authorized Clinician'}</span>
              <span className="text-[10px] text-[#0056D2] font-semibold leading-tight">{currentUser?.role || 'Lead Radiologist'}</span>
            </div>
          </Link>

          {/* Clinician Portal Sign Out / Switch Doctor */}
          <button
            onClick={() => {
              if (logout) logout()
              else if (setCurrentUser) setCurrentUser(null)
              audioService.playClickSound?.()
              navigate('/login')
            }}
            title="Clinician Portal Sign Out / Switch Doctor"
            className="p-2.5 rounded-full bg-slate-50 border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/50 transition-all shadow-sm"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Voice Command Modal */}
      <VoiceCommandModal isOpen={voiceModalOpen} onClose={() => setVoiceModalOpen(false)} />
    </div>
  )
}
