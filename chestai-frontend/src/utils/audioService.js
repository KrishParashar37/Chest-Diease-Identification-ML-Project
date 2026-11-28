// ChestAI Web Audio API & Speech Synthesis Service
// Zero external asset dependencies: generates clean clinical tones via mathematical audio oscillators

class AudioService {
  constructor() {
    this.audioCtx = null
    this.soundEnabled = localStorage.getItem('chestai_sound_enabled') !== 'false'
    this.currentUtterance = null
  }

  getAudioContext() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (AudioContext) {
        this.audioCtx = new AudioContext()
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume()
    }
    return this.audioCtx
  }

  isSoundEnabled() {
    return this.soundEnabled
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled
    localStorage.setItem('chestai_sound_enabled', String(this.soundEnabled))
    if (this.soundEnabled) {
      this.playChimeSound()
    } else {
      this.stopSpeaking()
    }
    return this.soundEnabled
  }

  // 1. Success Chime (Scan complete, Report generated, Bot answer)
  playChimeSound() {
    if (!this.soundEnabled) return
    try {
      const ctx = this.getAudioContext()
      if (!ctx) return

      const now = ctx.currentTime
      const notes = [523.25, 659.25, 783.99] // C5, E5, G5 harmonic triad

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, now + idx * 0.08)

        gain.gain.setValueAtTime(0, now + idx * 0.08)
        gain.gain.linearRampToValueAtTime(0.14, now + idx * 0.08 + 0.03)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.35)

        osc.connect(gain)
        gain.connect(ctx.destination)

        osc.start(now + idx * 0.08)
        osc.stop(now + idx * 0.08 + 0.38)
      })
    } catch (e) {
      console.warn('Audio chime error:', e)
    }
  }

  // 2. Critical Pathology Alert Tone (Pneumothorax, Massive Effusion)
  playCriticalAlertSound() {
    if (!this.soundEnabled) return
    try {
      const ctx = this.getAudioContext()
      if (!ctx) return

      const now = ctx.currentTime
      const alerts = [698.46, 587.33, 698.46] // F5, D5, F5 warning pulse

      alerts.forEach((freq, idx) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        osc.type = 'triangle'
        osc.frequency.setValueAtTime(freq, now + idx * 0.12)

        gain.gain.setValueAtTime(0, now + idx * 0.12)
        gain.gain.linearRampToValueAtTime(0.20, now + idx * 0.12 + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 0.25)

        osc.connect(gain)
        gain.connect(ctx.destination)

        osc.start(now + idx * 0.12)
        osc.stop(now + idx * 0.12 + 0.28)
      })
    } catch (e) {
      console.warn('Critical alert tone error:', e)
    }
  }

  // 3. Message Pop Sound (Sending / receiving message)
  playMessagePopSound() {
    if (!this.soundEnabled) return
    try {
      const ctx = this.getAudioContext()
      if (!ctx) return

      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(440, now)
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08)

      gain.gain.setValueAtTime(0.12, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + 0.14)
    } catch (e) {
      console.warn('Message pop sound error:', e)
    }
  }

  // 4. Subtle UI Click
  playClickSound() {
    if (!this.soundEnabled) return
    try {
      const ctx = this.getAudioContext()
      if (!ctx) return

      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(800, now)
      gain.gain.setValueAtTime(0.05, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + 0.04)
    } catch (e) {
      console.warn('Click sound error:', e)
    }
  }

  // 5. Text-To-Speech (Voice Read Aloud for clinical findings & bot messages)
  speakText(text, onStart, onEnd) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported in this browser.')
      return false
    }

    // Stop ongoing speech
    window.speechSynthesis.cancel()

    // Clean text of markdown stars and hashes for clean voice dictation
    const cleanText = text
      .replace(/[*#_`>]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .trim()

    const utterance = new SpeechSynthesisUtterance(cleanText)
    utterance.rate = 1.05
    utterance.pitch = 1.0
    utterance.volume = 1.0

    // Try to pick a calm English natural voice if available
    const voices = window.speechSynthesis.getVoices()
    const naturalVoice = voices.find(
      (v) => (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Jenny')) && v.lang.startsWith('en')
    ) || voices.find((v) => v.lang.startsWith('en'))

    if (naturalVoice) {
      utterance.voice = naturalVoice
    }

    utterance.onstart = () => {
      this.currentUtterance = utterance
      if (onStart) onStart()
    }

    utterance.onend = () => {
      this.currentUtterance = null
      if (onEnd) onEnd()
    }

    utterance.onerror = (err) => {
      console.warn('TTS error:', err)
      this.currentUtterance = null
      if (onEnd) onEnd()
    }

    window.speechSynthesis.speak(utterance)
    return true
  }

  stopSpeaking() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      this.currentUtterance = null
    }
  }

  isSpeaking() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false
    return window.speechSynthesis.speaking
  }

  // 6. Speech-To-Text (Voice Recognition / Microphone dictation)
  startSpeechRecognition(onResult, onError, onEnd) {
    if (typeof window === 'undefined') return null

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      if (onError) onError('Speech recognition is not supported in this browser. Please use Chrome or Edge.')
      return null
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-US'

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      if (onResult) onResult(transcript)
    }

    recognition.onerror = (event) => {
      console.warn('Speech recognition error:', event.error)
      if (onError) onError(event.error)
    }

    recognition.onend = () => {
      if (onEnd) onEnd()
    }

    try {
      recognition.start()
      return recognition
    } catch (err) {
      console.warn('Recognition start error:', err)
      if (onError) onError(err)
      return null
    }
  }
}

export const audioService = new AudioService()
export default audioService
