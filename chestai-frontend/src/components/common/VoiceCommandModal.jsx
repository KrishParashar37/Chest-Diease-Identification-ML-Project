import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, X, Sparkles, Navigation, Command, CheckCircle2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/useStore'
import { audioService } from '../../utils/audioService'

export default function VoiceCommandModal({ isOpen, onClose }) {
  const navigate = useNavigate()
  const { runAnalysis, setStatEmergencyAlert, togglePacsMidnightMode, addToast } = useStore()

  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [lastAction, setLastAction] = useState('')

  useEffect(() => {
    if (isOpen) {
      startListening()
    } else {
      setIsListening(false)
    }
  }, [isOpen])

  const processCommand = (cmdText) => {
    const text = cmdText.toLowerCase().trim()
    setTranscript(text)

    if (text.includes('detect') || text.includes('disease') || text.includes('scan')) {
      setLastAction('Navigating to AI Disease Detection')
      audioService.speakText('Opening AI Disease Detection')
      navigate('/detection')
    } else if (text.includes('upload') || text.includes('x-ray') || text.includes('image')) {
      setLastAction('Navigating to Upload Center')
      audioService.speakText('Opening X-ray Upload Center')
      navigate('/upload')
    } else if (text.includes('explain') || text.includes('heat') || text.includes('cam')) {
      setLastAction('Navigating to Explainable AI & Grad-CAM')
      audioService.speakText('Opening Explainable AI')
      navigate('/explainable-ai')
    } else if (text.includes('patient') || text.includes('roster')) {
      setLastAction('Navigating to Patient Management')
      audioService.speakText('Opening Patient Roster')
      navigate('/patients')
    } else if (text.includes('report') || text.includes('impress')) {
      setLastAction('Navigating to Medical Reports')
      audioService.speakText('Opening Medical Reports')
      navigate('/reports')
    } else if (text.includes('analytic') || text.includes('trend')) {
      setLastAction('Navigating to Disease Analytics')
      audioService.speakText('Opening Disease Analytics')
      navigate('/analytics')
    } else if (text.includes('dashboard') || text.includes('home')) {
      setLastAction('Navigating to Main Dashboard')
      audioService.speakText('Opening Main Dashboard')
      navigate('/dashboard')
    } else if (text.includes('analyze') || text.includes('start')) {
      setLastAction('Running Deep Learning Inference')
      audioService.speakText('Starting Deep Learning Inference')
      runAnalysis()
    } else if (text.includes('emergency') || text.includes('stat') || text.includes('alert')) {
      setLastAction('Broadcasting STAT Emergency Alert')
      audioService.playCriticalAlertSound()
      audioService.speakText('Broadcasting STAT Critical Pathology Alert')
      setStatEmergencyAlert({
        title: 'Emergency Thoracic Alert: Tension Pneumothorax',
        message: 'Patient Sophia Martinez (MRN-2026-4391) detected with 91.2% Pneumothorax on Emergency radiograph.'
      })
    } else if (text.includes('dark') || text.includes('theme') || text.includes('midnight')) {
      togglePacsMidnightMode()
      setLastAction('Toggling PACS Midnight Theme')
      audioService.speakText('Toggling PACS Midnight Reading Room Theme')
    } else {
      setLastAction(`Command received: "${cmdText}"`)
      audioService.speakText(`Searching for ${cmdText}`)
    }

    setTimeout(() => {
      onClose()
    }, 1500)
  }

  const startListening = () => {
    setIsListening(true)
    setTranscript('')
    setLastAction('')
    audioService.playClickSound()

    audioService.startSpeechRecognition(
      (result) => {
        setIsListening(false)
        processCommand(result)
      },
      (err) => {
        setIsListening(false)
        setLastAction('Voice recognition paused or unavailable.')
      },
      () => {
        setIsListening(false)
      }
    )
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 text-center relative overflow-hidden"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Glowing Pulse Mic */}
          <div className="relative mx-auto my-4 w-20 h-20 rounded-full bg-[#0056D2] flex items-center justify-center text-white shadow-xl cursor-pointer" onClick={startListening}>
            {isListening && (
              <span className="absolute inset-0 rounded-full bg-blue-500 animate-ping opacity-50" />
            )}
            {isListening ? <Mic className="w-8 h-8 animate-pulse text-cyan-300" /> : <MicOff className="w-8 h-8 text-white/80" />}
          </div>

          <h3 className="text-lg font-black text-slate-900 tracking-tight">
            {isListening ? 'Listening to Clinical Voice Command...' : 'Hey ChestAI Voice Command'}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Speak a command to navigate or trigger actions instantly across the 15 pages
          </p>

          {transcript && (
            <div className="mt-4 p-3 rounded-2xl bg-blue-50 border border-blue-200 text-[#0056D2] text-xs font-bold font-mono">
              "{transcript}"
            </div>
          )}

          {lastAction && (
            <div className="mt-2 text-xs font-bold text-emerald-600 flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{lastAction}</span>
            </div>
          )}

          {/* Quick Command Suggestions */}
          <div className="mt-5 pt-4 border-t border-slate-100 text-left">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Try saying:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {['"Open Detection"', '"Start Analysis"', '"Open Reports"', '"Trigger STAT Alert"', '"Toggle Midnight"'].map(
                (cmd, idx) => (
                  <button
                    key={idx}
                    onClick={() => processCommand(cmd.replace(/"/g, ''))}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-[#0056D2] text-slate-600 transition-colors"
                  >
                    {cmd}
                  </button>
                )
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
