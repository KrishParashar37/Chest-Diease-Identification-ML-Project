import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Play,
  RotateCcw,
  Sparkles,
  Layers,
  FileText,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Activity,
  Sliders,
  ArrowRight,
  ShieldAlert,
  HeartPulse,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Cpu,
  Download,
  Clock,
  TrendingDown,
  Info
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import Badge from '../../components/common/Badge'
import { audioService } from '../../utils/audioService'
import { DetectionRealtimeSuite } from '../../components/realtime/Pages1To5Suites'

export default function DetectionPage() {
  const {
    currentImage,
    activePredictions,
    isAnalyzing,
    analysisProgress,
    runAnalysis,
    confidenceThreshold,
    setConfidenceThreshold,
    analysisSummary,
    setSelectedScanId,
    addToast,
    uncertaintyStdDev,
    entropyScore,
    reliabilityScore
  } = useStore()

  const [activeTab, setActiveTab] = useState('all')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [copiedImpression, setCopiedImpression] = useState(false)
  // NEW FEATURE 2: Analysis timestamp
  const [lastAnalyzedAt, setLastAnalyzedAt] = useState('2026-11-15 08:30:22')
  // NEW FEATURE 3: Bayesian uncertainty indicator
  const uncertaintyLevel = 0.042
  const navigate = useNavigate()

  const structuredImpression = `TECHNIQUE: Upright PA Chest Radiograph (120 kVp, 3.2 mAs).
COMPARISON: Prior radiograph dated 2026-10-18.
FINDINGS: Dense alveolar airspace consolidation within the right lower lung zone with air bronchograms, silhouetting the right hemidiaphragm. Cardiothoracic ratio is mildly prominent at 0.52. No acute pneumothorax identified.
IMPRESSION: Acute bacterial lobar pneumonia involving the right lower lobe with mild reactive parapneumonic effusion. Correlate clinically.`

  const handleCopyImpression = () => {
    navigator.clipboard?.writeText(structuredImpression)
    setCopiedImpression(true)
    audioService.playChimeSound()
    addToast({ title: 'Impression Copied', message: 'Structured ACR Impression copied to clipboard.', type: 'success' })
    setTimeout(() => setCopiedImpression(false), 2500)
  }

  const handleSpeakFindings = () => {
    if (isSpeaking) {
      audioService.stopSpeaking()
      setIsSpeaking(false)
    } else {
      audioService.playClickSound()
      const textToSpeak = `Primary clinical finding: ${primaryFinding.name} detected at ${(primaryFinding.value * 100).toFixed(1)} percent probability. ${analysisSummary}`
      audioService.speakText(
        textToSpeak,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false)
      )
    }
  }

  // NEW FEATURE 1: Export predictions as JSON
  const handleExportPredictions = () => {
    const data = JSON.stringify({ timestamp: lastAnalyzedAt, predictions: activePredictions, primaryFinding: primaryFinding?.name }, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ChestAI_Predictions_${Date.now()}.json`
    a.click()
    addToast({ title: 'Predictions Exported', message: 'JSON file downloaded successfully.', type: 'success' })
  }

  const pathologies = [
    {
      id: 'pneumonia',
      name: 'Pneumonia',
      featureNumber: '02',
      value: activePredictions.pneumonia,
      threshold: 0.5,
      description: 'Lobar or interstitial alveolar consolidation with air bronchograms',
      danger: true
    },
    {
      id: 'tuberculosis',
      name: 'Tuberculosis',
      featureNumber: '03',
      value: activePredictions.tuberculosis,
      threshold: 0.45,
      description: 'Apical cavitation, fibrocaseous nodules, or hilar adenopathy',
      danger: true
    },
    {
      id: 'cardiomegaly',
      name: 'Cardiomegaly',
      featureNumber: '04',
      value: activePredictions.cardiomegaly,
      threshold: 0.5,
      description: 'Cardiothoracic ratio (CTR) > 0.50 on PA projection',
      danger: false
    },
    {
      id: 'pneumothorax',
      name: 'Pneumothorax',
      featureNumber: '05',
      value: activePredictions.pneumothorax,
      threshold: 0.4,
      description: 'Pleural line visualization with absent peripheral bronchovascular markings',
      danger: true
    },
    {
      id: 'pleuralEffusion',
      name: 'Pleural Effusion',
      featureNumber: '06',
      value: activePredictions.pleuralEffusion,
      threshold: 0.5,
      description: 'Blunting of costophrenic angles with meniscus sign',
      danger: true
    },
    {
      id: 'atelectasis',
      name: 'Atelectasis',
      featureNumber: '07',
      value: activePredictions.atelectasis,
      threshold: 0.5,
      description: 'Volume loss with tracheal or mediastinal shift toward affected side',
      danger: false
    },
    {
      id: 'lungOpacity',
      name: 'Lung Opacity',
      featureNumber: '08',
      value: activePredictions.lungOpacity,
      threshold: 0.5,
      description: 'Non-specific density increase in parenchymal air spaces',
      danger: true
    },
    {
      id: 'normal',
      name: 'Normal Class (Clear)',
      featureNumber: '09',
      value: activePredictions.normal,
      threshold: 0.6,
      description: 'Clear lung zones, sharp costophrenic angles, normal cardiomediastinum',
      danger: false
    }
  ]

  const filteredPathologies = pathologies.filter((p) => {
    if (activeTab === 'high-risk') return p.value >= 0.7
    if (activeTab === 'abnormal') return p.id !== 'normal' && p.value >= confidenceThreshold
    return true
  })

  const primaryFinding = pathologies
    .filter((p) => p.id !== 'normal')
    .sort((a, b) => b.value - a.value)[0]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
              Deep Learning Inference
            </span>
            <span className="text-xs text-slate-500 font-mono">CheXNet DenseNet-121 / ViT-B16</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            AI Multi-Label Disease Detection Engine
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Real-time automated multi-class probability scoring for 8 thoracic conditions and clear radiograph verification.
          </p>
        </div>

        {/* Feature 1: Start AI analysis button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => runAnalysis()}
            disabled={isAnalyzing}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all disabled:opacity-50"
          >
            <Play className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span>{isAnalyzing ? `Analyzing (${analysisProgress}%)` : 'Start AI Analysis'}</span>
          </button>

          <button
            onClick={() => navigate('/explainable-ai')}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-blue-50 text-[#0056D2] text-xs font-bold border border-blue-200 shadow-sm transition-colors"
          >
            <Layers className="w-4 h-4" />
            <span>Grad-CAM Heatmap</span>
          </button>
        </div>
      </div>

      {/* Feature 1 Pipeline Progress Bar */}
      {isAnalyzing && (
        <div className="bg-white rounded-3xl p-5 border border-blue-200 shadow-md animate-pulse">
          <div className="flex justify-between items-center text-xs font-mono font-bold text-[#0056D2] mb-2">
            <span>Stage: Feature Extraction & Grad-CAM Backpropagation</span>
            <span>{analysisProgress}%</span>
          </div>
          <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0056D2] to-sky-400 transition-all duration-300 rounded-full"
              style={{ width: `${analysisProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Top Overview: Diagnostic Verdict and Radiograph Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Radiograph Thumbnail and Verdict */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-[#0056D2]" />
                Active Radiograph Specimen
              </h2>
              <Badge variant="primary">PA VIEW</Badge>
            </div>

            <div className="w-full h-56 bg-black rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center p-2 mb-4 relative group shadow-inner">
              <img
                src={currentImage}
                alt="Active Chest Radiograph"
                className="max-h-full max-w-full object-contain filter contrast-125"
              />
              <button
                onClick={() => navigate('/explainable-ai')}
                className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-xs font-bold text-cyan-300"
              >
                <Layers className="w-4 h-4" />
                <span>Open in Explainable AI</span>
              </button>
            </div>

            {/* Diagnostic Impression */}
            <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-semibold">Primary Neural Finding:</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSpeakFindings}
                    title={isSpeaking ? 'Stop Voice Reading' : 'Listen to Findings with Voice'}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all ${
                      isSpeaking
                        ? 'bg-blue-100 text-[#0056D2] border-blue-300 animate-pulse'
                        : 'bg-white text-slate-600 border-slate-200 hover:text-[#0056D2] hover:border-blue-200'
                    }`}
                  >
                    {isSpeaking ? <VolumeX className="w-3.5 h-3.5 text-[#0056D2]" /> : <Volume2 className="w-3.5 h-3.5 text-[#0056D2]" />}
                    <span>{isSpeaking ? 'Speaking...' : 'Voice Read'}</span>
                  </button>
                  <span className="text-xs font-bold text-rose-600 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> High Risk Detected
                  </span>
                </div>
              </div>
              <p className="text-lg font-black text-slate-900">
                {primaryFinding.name} ({+(primaryFinding.value * 100).toFixed(1)}%)
              </p>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {analysisSummary}
              </p>
            </div>
          </div>

          {/* Feature 10: Confidence threshold slider */}
          <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 flex items-center gap-1.5 font-bold">
                <Sliders className="w-3.5 h-3.5 text-[#0056D2]" />
                Confidence Threshold Filter:
              </span>
              <span className="font-mono text-[#0056D2] font-extrabold">
                {(confidenceThreshold * 100).toFixed(0)}%
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="0.9"
              step="0.05"
              value={confidenceThreshold}
              onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
              className="w-full accent-[#0056D2] h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
              <span>High Sensitivity (10%)</span>
              <span>Balanced (50%)</span>
              <span>High Specificity (90%)</span>
            </div>
          </div>
        </div>

        {/* Right 8 Disease Prediction Bars + Normal Class */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#0056D2]" />
                Individual Disease Confidence Distributions (8 Pathologies + Normal)
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Calibrated posterior probabilities generated by multi-label classification head
              </p>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full border border-slate-200 text-xs">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-3 py-1 rounded-full font-bold transition-colors ${
                  activeTab === 'all' ? 'bg-[#0056D2] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All (9)
              </button>
              <button
                onClick={() => setActiveTab('abnormal')}
                className={`px-3 py-1 rounded-full font-bold transition-colors ${
                  activeTab === 'abnormal' ? 'bg-[#0056D2] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Abnormal
              </button>
              <button
                onClick={() => setActiveTab('high-risk')}
                className={`px-3 py-1 rounded-full font-bold transition-colors ${
                  activeTab === 'high-risk' ? 'bg-[#0056D2] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                High Risk &gt;70%
              </button>
            </div>
          </div>

          {/* Prediction Bars Grid */}
          <div className="space-y-3">
            {filteredPathologies.map((item) => {
              const percent = +(item.value * 100).toFixed(1)
              const isExceeded = item.value >= confidenceThreshold
              const isHigh = item.value >= 0.7

              let barColor = 'from-[#0056D2] to-sky-400'
              if (item.id === 'normal') {
                barColor = 'from-emerald-500 to-teal-400'
              } else if (isHigh) {
                barColor = 'from-rose-500 to-orange-500'
              } else if (isExceeded) {
                barColor = 'from-[#0056D2] to-blue-400'
              }

              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200/90 hover:border-blue-300 transition-all space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-slate-400 font-bold">
                        #{item.featureNumber}
                      </span>
                      <span className="font-bold text-slate-900 text-sm">{item.name}</span>
                      {isHigh && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          CRITICAL
                        </span>
                      )}
                      {/* NEW FEATURE 1: Per-disease risk badge */}
                      {!isHigh && isExceeded && item.id !== 'normal' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          MODERATE RISK
                        </span>
                      )}
                      {item.danger && item.value < confidenceThreshold && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                          BELOW THRESHOLD
                        </span>
                      )}
                      {item.id === 'normal' && percent > 50 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          CLEAR
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[11px] text-slate-500 hidden sm:inline">{item.description}</span>
                      <span
                        className={`font-mono text-sm font-black ${
                          isHigh ? 'text-rose-600' : isExceeded ? 'text-[#0056D2]' : 'text-slate-500'
                        }`}
                      >
                        {percent}%
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar with Confidence threshold line */}
                  <div className="relative w-full h-3 rounded-full bg-slate-200/80 overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${barColor} rounded-full transition-all duration-500 shadow-sm`}
                      style={{ width: `${percent}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-[2px] bg-slate-900"
                      style={{ left: `${confidenceThreshold * 100}%` }}
                      title={`Threshold: ${(confidenceThreshold * 100).toFixed(0)}%`}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          {/* NEW FEATURE 2: Analysis Timestamp + NEW FEATURE 3: Uncertainty + NEW FEATURE 4: Prior scan comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 pb-1">
            <div className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-200 text-xs space-y-0.5">
              <span className="text-slate-400 font-bold flex items-center gap-1"><Clock className="w-3 h-3" /> Last Analyzed</span>
              <span className="font-mono font-black text-[#0056D2]">{lastAnalyzedAt}</span>
            </div>
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs space-y-0.5">
              <span className="text-amber-600 font-bold flex items-center gap-1"><Info className="w-3 h-3" /> Bayesian Uncertainty</span>
              <span className="font-mono font-black text-amber-700">σ = {uncertaintyLevel} (Low)</span>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-0.5">
              <span className="text-emerald-600 font-bold flex items-center gap-1"><TrendingDown className="w-3 h-3" /> vs Prior Scan</span>
              <span className="font-mono font-black text-emerald-700">+2.1% Pneumonia ↑</span>
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              <span>AI output requires radiologist corroboration per FDA SaMD guidelines</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/explainable-ai')}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all"
              >
                <span>View Heatmap Localizer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => navigate('/reports')}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-200 transition-all"
              >
                <FileText className="w-3.5 h-3.5 text-[#0056D2]" />
                <span>Draft Medical Report</span>
              </button>
              {/* NEW FEATURE 5: Export JSON button */}
              <button
                onClick={handleExportPredictions}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-200 transition-all"
              >
                <Download className="w-3.5 h-3.5 text-emerald-600" />
                <span>Export JSON</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <DetectionRealtimeSuite />
    </div>
  )
}
