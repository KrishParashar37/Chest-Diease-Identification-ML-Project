import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, BellRing, PhoneCall, X, ArrowRight, ShieldAlert } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/useStore'
import { audioService } from '../../utils/audioService'

export default function StatEmergencyBanner() {
  const { statEmergencyAlert, dismissStatAlert, addToast } = useStore()
  const navigate = useNavigate()

  if (!statEmergencyAlert) return null

  const handleDispatch = () => {
    audioService.playChimeSound()
    addToast({
      title: 'Emergency Pager Dispatched',
      message: 'STAT alert transmitted to On-Call Thoracic Surgery & ICU Pulmonology (Pager #8912).',
      type: 'warning'
    })
    dismissStatAlert()
  }

  const handleViewScan = () => {
    audioService.playClickSound()
    dismissStatAlert()
    navigate('/detection')
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: 'auto', opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        className="bg-gradient-to-r from-rose-700 via-rose-600 to-red-700 text-white px-4 sm:px-6 py-2.5 shadow-lg border-b border-rose-800 z-40 sticky top-0"
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0 animate-ping">
              <ShieldAlert className="w-4 h-4 text-white" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-white text-rose-700 font-extrabold text-[10px] tracking-wider uppercase">
                  STAT Critical Alert
                </span>
                <span className="font-bold text-white tracking-wide">
                  {statEmergencyAlert.title || 'Immediate Thoracic Review Mandated'}
                </span>
              </div>
              <p className="text-white/90 text-[11px] mt-0.5">
                {statEmergencyAlert.message ||
                  'Patient Sophia Martinez (MRN-2026-4391): Tension Pneumothorax probability 91.2% detected. Immediate chest tube or decompression advised.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleDispatch}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-rose-700 hover:bg-rose-50 font-bold transition-all shadow-sm"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Dispatch On-Call Pulmonology</span>
            </button>
            <button
              onClick={handleViewScan}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-800 hover:bg-rose-900 text-white font-bold transition-colors"
            >
              <span>View Scan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={dismissStatAlert}
              className="p-1 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
