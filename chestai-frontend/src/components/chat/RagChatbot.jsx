import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Send,
  Sparkles,
  X,
  Minimize2,
  Trash2,
  BookOpen,
  Bot,
  User,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  Stethoscope,
  Volume2,
  VolumeX,
  Mic,
  MicOff
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import { retrieveRagContext } from '../../utils/ragKnowledgeBase'
import { audioService } from '../../utils/audioService'
import apiClient from '../../services/api'

export default function RagChatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [isBlinking, setIsBlinking] = useState(false)
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [speakingMsgId, setSpeakingMsgId] = useState(null)
  const [isListening, setIsListening] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(audioService.isSoundEnabled())
  const [messages, setMessages] = useState([
    {
      id: 'msg-welcome',
      sender: 'bot',
      text: "Hello! I'm your ChestAI Clinical RAG Assistant. I can retrieve grounded evidence from ACR guidelines, patient EHR files, and Grad-CAM neural attention maps. You can type or speak to me by voice. How can I assist your diagnostic review today?",
      citations: ['ACR Appropriateness Criteria', 'ChestAI Knowledge Vault'],
      timestamp: 'Just now'
    }
  ])

  const { patients, selectedPatientId, scans } = useStore()
  const messagesEndRef = useRef(null)
  const recognitionRef = useRef(null)

  // Animated Eye Blinking Effect every 4.2 seconds
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true)
      setTimeout(() => setIsBlinking(false), 220)
    }, 4200)
    return () => clearInterval(blinkInterval)
  }, [])

  // Auto scroll to bottom
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isOpen, isTyping])

  const activePatient = patients.find((p) => p.id === selectedPatientId) || patients[0]
  const activeScan = scans[0]

  // Toggle Sound Globally
  const handleToggleSound = () => {
    const newState = audioService.toggleSound()
    setSoundEnabled(newState)
    if (!newState) {
      setSpeakingMsgId(null)
    }
  }

  // Voice Read Aloud (Text-to-Speech)
  const handleToggleSpeak = (msg) => {
    if (speakingMsgId === msg.id) {
      audioService.stopSpeaking()
      setSpeakingMsgId(null)
    } else {
      audioService.playClickSound()
      const started = audioService.speakText(
        msg.text,
        () => setSpeakingMsgId(msg.id),
        () => setSpeakingMsgId(null)
      )
      if (!started) {
        setSpeakingMsgId(null)
      }
    }
  }

  // Voice Speech Recognition (Dictation)
  const handleToggleVoiceInput = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      setIsListening(false)
    } else {
      audioService.playClickSound()
      setIsListening(true)
      const rec = audioService.startSpeechRecognition(
        (transcript) => {
          setInputMessage((prev) => (prev ? prev + ' ' + transcript : transcript))
          setIsListening(false)
          audioService.playChimeSound()
        },
        (err) => {
          console.warn('Speech err:', err)
          setIsListening(false)
        },
        () => {
          setIsListening(false)
        }
      )
      recognitionRef.current = rec
    }
  }

  // Send Message
  const handleSendMessage = async (textToSend) => {
    const query = textToSend || inputMessage
    if (!query.trim() || isTyping) return

    audioService.playMessagePopSound()

    const userMsg = {
      id: 'msg-user-' + Date.now(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    setMessages((prev) => [...prev, userMsg])
    setInputMessage('')
    setIsTyping(true)

    let finalAnswer = ''
    let finalCitations = []

    // 1. Try Backend RAG Endpoint
    try {
      const resp = await apiClient.post('/chat/rag', {
        query,
        patientId: activePatient?.id || 'PT-8942',
        scanId: activeScan?.id || 'SCN-2026-0901'
      })

      if (resp.data && resp.data.answer) {
        finalAnswer = resp.data.answer
        finalCitations = resp.data.citations || []
      }
    } catch (backendErr) {
      console.warn('Backend RAG endpoint unreachable or failed, trying direct Groq fallback:', backendErr)
    }

    // 2. Direct Groq API Fallback if backend didn't answer
    if (!finalAnswer) {
      const groqKey = import.meta.env.VITE_GROQ_API_KEY || ''
      const groqModel = import.meta.env.VITE_GROQ_MODEL || 'qwen/qwen3.8-27b'

      const localRag = retrieveRagContext(query, activePatient, activeScan)
      finalCitations = localRag.citations || ['Clinical Guidelines', 'ChestAI Vault']

      if (groqKey) {
        try {
          const groqResp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${groqKey}`
            },
            body: JSON.stringify({
              model: groqModel,
              messages: [
                {
                  role: 'system',
                  content: `You are the ChestAI Clinical RAG Assistant. Provide a professional, concise, and clinically grounded answer for a radiologist or thoracic clinician. Ground your response in the retrieved evidence: ${localRag.answer}`
                },
                { role: 'user', content: query }
              ],
              max_tokens: 280,
              temperature: 0.2
            })
          })

          if (groqResp.ok) {
            const gData = await groqResp.json()
            finalAnswer = gData.choices?.[0]?.message?.content?.trim() || localRag.answer
          }
        } catch (groqErr) {
          console.warn('Direct Groq error, using local RAG database:', groqErr)
        }
      }

      if (!finalAnswer) {
        finalAnswer = localRag.answer || "Clinical evaluation: Evidence retrieved from clinical radiography records. The active findings correlate with the imaging report and clinical protocol."
      }
    }

    // Append bot response and play chime sound
    const botMsg = {
      id: 'msg-bot-' + Date.now(),
      sender: 'bot',
      text: finalAnswer,
      citations: finalCitations,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    setMessages((prev) => [...prev, botMsg])
    setIsTyping(false)
    audioService.playChimeSound()
  }

  const quickQuestions = [
    "Explain Eleanor's pneumonia findings (SCN-2026-0901)",
    "What is the Cardiothoracic Ratio (CTR) threshold?",
    "Summarize urgent Pneumothorax protocol",
    "How does Grad-CAM compute heatmaps?",
    "What are active DenseNet-121 model metrics?"
  ]

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen ? (
          /* Expanded RAG Chatbot Window */
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 30 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="w-[380px] sm:w-[440px] h-[600px] bg-white rounded-3xl shadow-2xl border border-slate-200/90 flex flex-col overflow-hidden text-slate-800"
          >
            {/* Chatbot Header */}
            <div className="bg-[#0056D2] text-white p-4 flex items-center justify-between shadow-md">
              <div className="flex items-center gap-3">
                {/* Cute Mini Smiling Face in Header */}
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center relative shadow-sm border border-blue-200">
                  <svg viewBox="0 0 40 40" className="w-7 h-7">
                    {/* Smiling Face Base */}
                    <circle cx="20" cy="20" r="18" fill="#e8f1fd" />
                    {/* Eyes */}
                    {isBlinking ? (
                      <>
                        <path d="M 12 16 Q 15 19 18 16" stroke="#0056D2" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                        <path d="M 22 16 Q 25 19 28 16" stroke="#0056D2" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                      </>
                    ) : (
                      <>
                        <circle cx="15" cy="16" r="2.8" fill="#0056D2" />
                        <circle cx="16" cy="15" r="1" fill="#ffffff" />
                        <circle cx="25" cy="16" r="2.8" fill="#0056D2" />
                        <circle cx="26" cy="15" r="1" fill="#ffffff" />
                      </>
                    )}
                    {/* Cute Smile / Speaking Mouth Animation */}
                    {speakingMsgId ? (
                      <ellipse cx="20" cy="24" rx="4" ry="3" fill="#0056D2" className="animate-pulse" />
                    ) : (
                      <path d="M 13 22 Q 20 29 27 22" stroke="#0056D2" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                    )}
                    {/* Cheeks */}
                    <circle cx="11" cy="22" r="1.5" fill="#f43f5e" opacity="0.6" />
                    <circle cx="29" cy="22" r="1.5" fill="#f43f5e" opacity="0.6" />
                  </svg>
                  <span className="w-3 h-3 rounded-full bg-emerald-400 absolute -bottom-0.5 -right-0.5 border-2 border-white animate-pulse" />
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-extrabold text-sm tracking-tight">ChestAI RAG Assistant</h3>
                    <span className="px-1.5 py-0.2 rounded-full bg-emerald-400/25 text-emerald-200 text-[10px] font-mono font-bold">Groq AI Active</span>
                  </div>
                  <p className="text-[11px] text-blue-100 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-300" />
                    <span>Grounded in ACR, EHR & Hospital PACS</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {/* Voice Sound Toggle Button */}
                <button
                  onClick={handleToggleSound}
                  title={soundEnabled ? 'Mute Audio Sound' : 'Enable Audio Sound'}
                  className="p-1.5 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-300" /> : <VolumeX className="w-4 h-4 opacity-60" />}
                </button>
                <button
                  onClick={() => {
                    audioService.stopSpeaking()
                    setSpeakingMsgId(null)
                    setMessages([messages[0]])
                  }}
                  title="Clear Chat"
                  className="p-1.5 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    audioService.stopSpeaking()
                    setSpeakingMsgId(null)
                    setIsOpen(false)
                  }}
                  className="p-1.5 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Grounding Source Info Bar */}
            <div className="bg-[#f0f6ff] px-4 py-2 border-b border-blue-100 text-[11px] flex items-center justify-between text-[#0056D2]">
              <span className="flex items-center gap-1 font-semibold">
                <BookOpen className="w-3.5 h-3.5" /> Context: Clinical Knowledge Vault
              </span>
              <span className="font-mono text-[10px] bg-blue-100 px-2 py-0.5 rounded-full font-bold">
                Voice & Vector Active
              </span>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#f8fafc]/50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-sm ${
                      msg.sender === 'user'
                        ? 'bg-[#0056D2] text-white font-medium rounded-br-sm'
                        : 'bg-white text-slate-800 border border-slate-200/90 rounded-bl-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="flex-1 whitespace-pre-wrap">{msg.text}</p>
                      {/* Voice Read Aloud Speaker Button for bot messages */}
                      {msg.sender === 'bot' && (
                        <button
                          onClick={() => handleToggleSpeak(msg)}
                          title={speakingMsgId === msg.id ? 'Stop Voice Reading' : 'Listen with Voice Sound'}
                          className={`p-1.5 rounded-lg shrink-0 transition-colors ${
                            speakingMsgId === msg.id
                              ? 'bg-blue-100 text-[#0056D2] animate-pulse'
                              : 'text-slate-400 hover:text-[#0056D2] hover:bg-slate-100'
                          }`}
                        >
                          {speakingMsgId === msg.id ? (
                            <Volume2 className="w-4 h-4 text-[#0056D2]" />
                          ) : (
                            <Volume2 className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>

                    {/* RAG Citation Sources Badge */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          📚 Retrieved Sources:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {msg.citations.map((cite, i) => (
                            <span
                              key={i}
                              className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#e8f1fd] text-[#0056D2] border border-blue-200/80 font-bold"
                            >
                              ✓ {cite}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 font-mono px-1">
                    {msg.timestamp}
                  </span>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-2 p-3 bg-white border border-slate-200 rounded-2xl max-w-[140px] shadow-sm">
                  <Bot className="w-3.5 h-3.5 text-[#0056D2] animate-bounce" />
                  <span className="text-[11px] text-slate-500 font-semibold">Retrieving...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestion Chips */}
            <div className="px-3 py-2 bg-white border-t border-slate-100 overflow-x-auto flex gap-1.5 no-scrollbar">
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  className="px-3 py-1 rounded-full bg-[#f0f6ff] hover:bg-[#e0edff] text-[#0056D2] text-[11px] font-semibold whitespace-nowrap border border-blue-200/80 transition-all shrink-0"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Message Input Box with Microphone Voice Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSendMessage()
              }}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                placeholder={isListening ? 'Listening to your voice...' : 'Ask RAG assistant or speak by voice...'}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className={`flex-1 text-xs text-slate-800 px-4 py-2.5 rounded-full border transition-all ${
                  isListening
                    ? 'bg-rose-50 border-rose-400 ring-2 ring-rose-200 text-rose-800'
                    : 'bg-[#f8fafc] border-slate-200 focus:outline-none focus:border-[#0056D2]'
                }`}
              />

              {/* Microphone Voice Button */}
              <button
                type="button"
                onClick={handleToggleVoiceInput}
                title={isListening ? 'Stop Listening' : 'Speak Voice Query'}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 ${
                  isListening
                    ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse shadow-md'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Send Button */}
              <button
                type="submit"
                disabled={!inputMessage.trim()}
                className="w-10 h-10 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white flex items-center justify-center shadow-clinic-btn transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        ) : (
          /* Circular Floating Bot Button with Animated Eyes and Smiling Face */
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              audioService.playClickSound()
              setIsOpen(true)
            }}
            className="cursor-pointer relative group"
            title="Open ChestAI Voice RAG Assistant"
          >
            {/* Glowing Pulse Rings */}
            <div className="absolute inset-0 rounded-full bg-[#0056D2] opacity-35 animate-ping pointer-events-none" />
            <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-[#0056D2] to-sky-400 opacity-60 blur-sm group-hover:opacity-100 transition-opacity" />

            {/* Circle Type Icon Body (Circle type icon with eyes and smile face) */}
            <div className="relative w-16 h-16 rounded-full bg-[#0056D2] border-2 border-white shadow-2xl flex items-center justify-center overflow-hidden">
              <svg viewBox="0 0 60 60" className="w-12 h-12">
                {/* Robot/Doctor Head Base */}
                <circle cx="30" cy="30" r="26" fill="#ffffff" />

                {/* Stethoscope / Headset */}
                <path d="M 10 30 A 20 20 0 0 1 50 30" stroke="#0056D2" strokeWidth="3" fill="none" />
                <rect x="7" y="27" width="5" height="9" rx="2" fill="#0056D2" />
                <rect x="48" y="27" width="5" height="9" rx="2" fill="#0056D2" />

                {/* Expressive Eyes (Open vs Blinking) */}
                {isBlinking ? (
                  <>
                    <path d="M 18 25 Q 23 30 28 25" stroke="#0056D2" strokeWidth="3" fill="none" strokeLinecap="round" />
                    <path d="M 32 25 Q 37 30 42 25" stroke="#0056D2" strokeWidth="3" fill="none" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    {/* Left Eye */}
                    <circle cx="23" cy="25" r="4.2" fill="#0056D2" />
                    <circle cx="24.5" cy="23.5" r="1.6" fill="#ffffff" />
                    {/* Right Eye */}
                    <circle cx="37" cy="25" r="4.2" fill="#0056D2" />
                    <circle cx="38.5" cy="23.5" r="1.6" fill="#ffffff" />
                  </>
                )}

                {/* Cute Smiling Mouth */}
                <path d="M 21 34 Q 30 43 39 34" stroke="#0056D2" strokeWidth="3.2" fill="none" strokeLinecap="round" />

                {/* Rose Cheeks */}
                <circle cx="17" cy="33" r="2.5" fill="#f43f5e" opacity="0.55" />
                <circle cx="43" cy="33" r="2.5" fill="#f43f5e" opacity="0.55" />

                {/* Medical Cross on Forehead */}
                <path d="M 30 11 L 30 17 M 27 14 L 33 14" stroke="#0056D2" strokeWidth="2" strokeLinecap="round" />
              </svg>

              {/* Status Indicator */}
              <div className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white shadow-sm" />
            </div>

            {/* Floating Tooltip Label */}
            <div className="absolute -top-9 right-0 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>Voice & RAG Assistant</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
