import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Layers,
  ZoomIn,
  ZoomOut,
  Download,
  Eye,
  EyeOff,
  Sliders,
  Sparkles,
  Maximize2,
  FileText,
  AlertTriangle,
  Info,
  CheckCircle2,
  RotateCw,
  Columns,
  Crosshair,
  Calendar,
  Pencil,
  SplitSquareVertical,
  Activity,
  HeartPulse
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import Badge from '../../components/common/Badge'
import { audioService } from '../../utils/audioService'
import { ExplainableAIRealtimeSuite } from '../../components/realtime/Pages1To5Suites'

export default function ExplainableAIPage() {
  const {
    currentImage,
    camPalette,
    setCamPalette,
    camOpacity,
    setCamOpacity,
    showBoundingBoxes,
    setShowBoundingBoxes,
    splitViewMode,
    setSplitViewMode,
    highlightIntensity,
    setHighlightIntensity,
    activePredictions,
    analysisSummary,
    addToast,
    // 10 New Advanced Features
    dicomPreset,
    setDicomPreset,
    windowWidth,
    windowLevel,
    ctrActive,
    setCtrActive,
    cardiacDiameterCm,
    thoracicDiameterCm,
    setCtrMeasurement,
    temporalComparisonMode,
    setTemporalComparisonMode,
    curtainPosition,
    setCurtainPosition,
    canvasAnnotations,
    addAnnotation,
    clearAnnotations
  } = useStore()

  const [zoom, setZoom] = useState(100)
  const [showRawOnly, setShowRawOnly] = useState(false)
  const [isAnnotating, setIsAnnotating] = useState(false)
  const navigate = useNavigate()

  const palettes = {
    jet: 'radial-gradient(circle at 35% 55%, rgba(255,0,0,0.85) 0%, rgba(255,165,0,0.7) 25%, rgba(255,255,0,0.5) 45%, rgba(0,255,255,0.3) 65%, rgba(0,0,255,0.1) 85%, transparent 100%)',
    viridis: 'radial-gradient(circle at 35% 55%, rgba(253,231,37,0.85) 0%, rgba(94,201,98,0.7) 25%, rgba(33,145,140,0.5) 45%, rgba(59,82,139,0.3) 65%, rgba(68,1,84,0.1) 85%, transparent 100%)',
    inferno: 'radial-gradient(circle at 35% 55%, rgba(252,253,191,0.9) 0%, rgba(249,142,9,0.75) 25%, rgba(187,55,84,0.55) 45%, rgba(87,16,110,0.35) 65%, rgba(0,0,4,0.1) 85%, transparent 100%)',
    hot: 'radial-gradient(circle at 35% 55%, rgba(255,255,255,0.9) 0%, rgba(255,255,0,0.75) 25%, rgba(255,0,0,0.55) 50%, rgba(128,0,0,0.3) 75%, transparent 100%)'
  }

  // Calculate CTR ratio
  const ctrRatio = +(cardiacDiameterCm / thoracicDiameterCm).toFixed(3)
  const isCardiomegaly = ctrRatio > 0.50

  // Dynamic DICOM windowing filter string
  const getDicomFilter = () => {
    if (dicomPreset === 'lung') return 'contrast(1.45) brightness(1.15) grayscale(100%)'
    if (dicomPreset === 'bone') return 'contrast(1.9) brightness(0.85) grayscale(100%)'
    if (dicomPreset === 'mediastinum') return 'contrast(1.25) brightness(0.95) grayscale(100%)'
    return 'contrast(1.25) brightness(1.0) grayscale(100%)'
  }

  const handleExportVisualization = () => {
    audioService.playChimeSound()
    addToast({
      title: 'Visualization Exported',
      message: 'Grad-CAM diagnostic composite downloaded as high-res PNG (2048x2048).',
      type: 'success'
    })
  }

  const handleCanvasClick = (e) => {
    if (!isAnnotating) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100)
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100)
    addAnnotation({ id: 'ann-' + Date.now(), label: 'Clinician ROI Note', x, y })
    audioService.playClickSound()
    addToast({ title: 'Annotation Placed', message: `Marker pinned at coordinate (${x}%, ${y}%).`, type: 'info' })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
              Explainable AI (XAI)
            </span>
            <span className="text-xs text-slate-500 font-mono">DenseNet-121 Layer Conv2 Backpropagation</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Grad-CAM Heatmap & Attention Localization
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Interactive neural activation visualization, DICOM windowing presets, CTR calipers, and temporal progression.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTemporalComparisonMode(!temporalComparisonMode)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold border transition-all ${
              temporalComparisonMode
                ? 'bg-[#0056D2] text-white shadow-clinic-btn border-[#0056D2]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{temporalComparisonMode ? 'Viewing Temporal Comparison' : 'Prior vs Current CXR'}</span>
          </button>

          <button
            onClick={handleExportVisualization}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white text-xs font-bold shadow-clinic-btn transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Visualization</span>
          </button>
        </div>
      </div>

      {/* NEW FEATURE 1: DICOM Windowing Presets Toolbar */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/90 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-[#0056D2]" />
            DICOM Windowing Presets:
          </span>
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-full border border-slate-200">
            {[
              { id: 'standard', label: 'Standard (W:1000/L:0)' },
              { id: 'lung', label: '🫁 Lung (W:1500/L:-600)' },
              { id: 'bone', label: '🦴 Bone / Ribs (W:2000/L:400)' },
              { id: 'mediastinum', label: '❤️ Mediastinum (W:350/L:50)' }
            ].map((preset) => (
              <button
                key={preset.id}
                onClick={() => {
                  audioService.playClickSound()
                  setDicomPreset(preset.id)
                }}
                className={`px-3 py-1 rounded-full font-bold transition-all ${
                  dicomPreset === preset.id
                    ? 'bg-[#0056D2] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Feature 2: CTR Caliper Toggle & Feature 8: Annotation Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              audioService.playClickSound()
              setCtrActive(!ctrActive)
            }}
            className={`px-3 py-1.5 rounded-full border font-bold transition-all flex items-center gap-1.5 ${
              ctrActive
                ? 'bg-rose-100 border-rose-300 text-rose-800'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>CTR Caliper Tool {ctrActive && `(${ctrRatio})`}</span>
          </button>

          <button
            onClick={() => {
              setIsAnnotating(!isAnnotating)
              audioService.playClickSound()
            }}
            className={`px-3 py-1.5 rounded-full border font-bold transition-all flex items-center gap-1.5 ${
              isAnnotating
                ? 'bg-amber-100 border-amber-300 text-amber-800'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{isAnnotating ? 'Click on X-ray to Pin Note' : 'Add Annotation'}</span>
          </button>
        </div>
      </div>

      {/* Feature 2: CTR Caliper Telemetry Banner (When active) */}
      {ctrActive && (
        <div className="p-4 rounded-3xl bg-white border border-rose-200 shadow-md flex flex-wrap items-center justify-between gap-4 text-xs animate-fadeIn">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center font-black">
              CTR
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 text-sm">
                  Cardiothoracic Ratio: <span className="text-rose-600">{ctrRatio}</span>
                </span>
                <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                  isCardiomegaly ? 'bg-rose-100 text-rose-700 border border-rose-300' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {isCardiomegaly ? 'Cardiomegaly Detected (> 0.50)' : 'Normal Cardiac Ratio (≤ 0.50)'}
                </span>
              </div>
              <p className="text-slate-500 text-[11px] mt-0.5">
                Per Fleischner Society diagnostic criteria on standard upright PA projection.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 font-mono font-bold">
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <span className="text-slate-500">Cardiac Diameter (C):</span>
              <input
                type="number"
                step="0.1"
                value={cardiacDiameterCm}
                onChange={(e) => setCtrMeasurement(parseFloat(e.target.value) || 0, thoracicDiameterCm)}
                className="w-14 bg-white border rounded px-1.5 py-0.5 text-[#0056D2]"
              />
              <span>cm</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <span className="text-slate-500">Thoracic Diameter (T):</span>
              <input
                type="number"
                step="0.1"
                value={thoracicDiameterCm}
                onChange={(e) => setCtrMeasurement(cardiacDiameterCm, parseFloat(e.target.value) || 1)}
                className="w-14 bg-white border rounded px-1.5 py-0.5 text-[#0056D2]"
              />
              <span>cm</span>
            </div>
          </div>
        </div>
      )}

      {/* Visualizer Controls Bar */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/90 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs">
        {/* Colormap Palette Selector */}
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-slate-800">Colormap Palette:</span>
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full border border-slate-200">
            {['jet', 'viridis', 'inferno', 'hot'].map((pal) => (
              <button
                key={pal}
                onClick={() => setCamPalette(pal)}
                className={`px-3 py-1 rounded-full font-bold uppercase text-[11px] transition-colors ${
                  camPalette === pal ? 'bg-[#0056D2] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {pal}
              </button>
            ))}
          </div>
        </div>

        {/* View Mode Switcher (Side-by-side vs Overlay vs Curtain Wipe) */}
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-slate-800">Layout Mode:</span>
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full border border-slate-200">
            {[
              { id: 'side-by-side', label: 'Side-by-Side' },
              { id: 'curtain', label: 'Curtain Wipe' },
              { id: 'overlay', label: 'Direct Overlay' }
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setSplitViewMode(m.id)}
                className={`px-3 py-1 rounded-full font-bold transition-colors ${
                  splitViewMode === m.id ? 'bg-[#0056D2] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Opacity slider */}
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-slate-800">Heatmap Transparency:</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={camOpacity}
            onChange={(e) => setCamOpacity(parseFloat(e.target.value))}
            className="w-24 accent-[#0056D2] h-2 bg-slate-100 rounded-lg cursor-pointer"
          />
          <span className="font-mono text-[#0056D2] font-extrabold w-10 text-right">
            {(camOpacity * 100).toFixed(0)}%
          </span>
        </div>

        {/* Zoom controls */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full border border-slate-200">
          <button
            onClick={() => setZoom(Math.max(zoom - 25, 50))}
            className="p-1 rounded-full text-slate-600 hover:text-slate-900"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-bold px-2 text-[#0056D2]">{zoom}%</span>
          <button
            onClick={() => setZoom(Math.min(zoom + 25, 250))}
            className="p-1 rounded-full text-slate-600 hover:text-slate-900"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Visualizer Area */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card">
        {/* FEATURE 3: TEMPORAL PRIOR VS CURRENT CXR COMPARISON */}
        {temporalComparisonMode ? (
          <div className="space-y-4">
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-between text-xs text-[#0056D2]">
              <span className="font-bold">
                Temporal Evolution Analysis: Baseline (2026-10-18) vs Active Scan (Today)
              </span>
              <span className="font-bold bg-white px-3 py-1 rounded-full border border-blue-200 text-emerald-600">
                ✓ 22% Parapneumonic Consolidation Clearing
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Prior Scan */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Prior Baseline Scan (Day 0)</span>
                  <span className="text-slate-400">Peak Severity: Severe (98.4%)</span>
                </div>
                <div className="relative w-full h-[460px] bg-black rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center p-3 shadow-inner">
                  <img
                    src={currentImage}
                    alt="Prior Baseline"
                    className="max-h-[420px] max-w-full object-contain filter contrast-150 brightness-90"
                  />
                  <div className="absolute top-3 left-3 text-[10px] font-mono text-amber-300 bg-black/80 px-2.5 py-1 rounded-full">
                    PRIOR (Day 0)
                  </div>
                </div>
              </div>

              {/* Current Scan */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Current Follow-Up Scan (Day 28)</span>
                  <span className="text-emerald-600 font-bold">Infiltrates Resolving (94.2%)</span>
                </div>
                <div className="relative w-full h-[460px] bg-black rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center p-3 shadow-inner">
                  <img
                    src={currentImage}
                    alt="Current Follow-Up"
                    className="max-h-[420px] max-w-full object-contain"
                    style={{ filter: getDicomFilter() }}
                  />
                  <div className="absolute top-3 left-3 text-[10px] font-mono text-emerald-400 bg-black/80 px-2.5 py-1 rounded-full">
                    CURRENT (Day 28)
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : splitViewMode === 'curtain' ? (
          /* FEATURE 7: INTERACTIVE CURTAIN WIPE SLIDER */
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Interactive Curtain Wipe: Raw Radiograph (Left) ↔ Grad-CAM Heatmap (Right)</span>
              <span className="font-mono text-[#0056D2] font-bold">Curtain Split: {curtainPosition}%</span>
            </div>

            <div className="relative w-full h-[480px] bg-black rounded-2xl overflow-hidden border border-slate-800 shadow-inner flex items-center justify-center">
              {/* Raw CXR */}
              <img
                src={currentImage}
                alt="Radiograph Base"
                className="max-h-[440px] max-w-full object-contain"
                style={{ filter: getDicomFilter(), transform: `scale(${zoom / 100})` }}
              />

              {/* Overlaid Heatmap Clipped via Curtain Position */}
              <div
                className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden"
                style={{ clipPath: `polygon(${curtainPosition}% 0, 100% 0, 100% 100%, ${curtainPosition}% 100%)` }}
              >
                <img
                  src={currentImage}
                  alt="Grad-CAM Layer"
                  className="max-h-[440px] max-w-full object-contain"
                  style={{ filter: getDicomFilter(), transform: `scale(${zoom / 100})` }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: palettes[camPalette] || palettes.jet,
                    opacity: camOpacity,
                    mixBlendMode: 'screen'
                  }}
                />
              </div>

              {/* Curtain Line Divider */}
              <div
                className="absolute top-0 bottom-0 w-1 bg-white shadow-lg pointer-events-none"
                style={{ left: `${curtainPosition}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -left-3 w-7 h-7 rounded-full bg-[#0056D2] text-white flex items-center justify-center shadow-lg text-[10px] font-bold">
                  ↔
                </div>
              </div>
            </div>

            {/* Slider to adjust curtain position */}
            <div className="flex items-center gap-3 px-2">
              <span className="text-xs font-bold text-slate-600">Slide to Wipe:</span>
              <input
                type="range"
                min="0"
                max="100"
                value={curtainPosition}
                onChange={(e) => setCurtainPosition(parseInt(e.target.value))}
                className="flex-1 accent-[#0056D2] h-2 bg-slate-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        ) : splitViewMode === 'side-by-side' ? (
          /* Side-by-side mode */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Original Raw X-ray */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0056D2]" />
                  Original Raw Radiograph (PA View)
                </span>
                <span className="font-mono text-slate-500">Preset: {dicomPreset.toUpperCase()}</span>
              </div>
              <div
                onClick={handleCanvasClick}
                className={`relative w-full h-[460px] bg-black rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center p-3 shadow-inner ${
                  isAnnotating ? 'cursor-crosshair' : ''
                }`}
              >
                <div style={{ transform: `scale(${zoom / 100})`, transition: 'transform 0.2s ease-out' }}>
                  <img
                    src={currentImage}
                    alt="Original Chest Radiograph"
                    className="max-h-[420px] max-w-full object-contain"
                    style={{ filter: getDicomFilter() }}
                  />
                </div>
                <div className="absolute top-3 left-3 text-[10px] font-mono text-cyan-300 bg-black/75 px-2.5 py-1 rounded-full">
                  RAW INPUT
                </div>

                {/* FEATURE 2: CTR Caliper Lines on Left Image */}
                {ctrActive && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-[50%] h-[2px] bg-rose-500 absolute top-[58%] shadow">
                      <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] bg-rose-600 text-white font-mono px-1 rounded">
                        C: {cardiacDiameterCm}cm
                      </span>
                    </div>
                    <div className="w-[85%] h-[2px] bg-sky-400 absolute top-[68%] shadow">
                      <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] bg-sky-600 text-white font-mono px-1 rounded">
                        T: {thoracicDiameterCm}cm
                      </span>
                    </div>
                  </div>
                )}

                {/* FEATURE 8: Pinned Annotations */}
                {canvasAnnotations.map((ann) => (
                  <div
                    key={ann.id}
                    className="absolute z-20 pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${ann.x}%`, top: `${ann.y}%` }}
                  >
                    <div className="w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-white animate-bounce" />
                    <span className="text-[10px] bg-amber-500 text-white font-bold px-1.5 py-0.5 rounded shadow whitespace-nowrap">
                      {ann.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Grad-CAM Heatmap Overlay */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                  Grad-CAM Attention Map (DenseBlock4.conv2)
                </span>
                <span className="font-bold text-[#0056D2]">Palette: {camPalette.toUpperCase()}</span>
              </div>
              <div className="relative w-full h-[460px] bg-black rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center p-3 shadow-inner">
                <div
                  className="relative flex items-center justify-center"
                  style={{ transform: `scale(${zoom / 100})`, transition: 'transform 0.2s ease-out' }}
                >
                  <img
                    src={currentImage}
                    alt="Grad-CAM Chest Radiograph"
                    className="max-h-[420px] max-w-full object-contain"
                    style={{ filter: getDicomFilter() }}
                  />
                  {!showRawOnly && (
                    <div
                      className="absolute inset-0 pointer-events-none rounded transition-opacity duration-300 mix-blend-screen"
                      style={{
                        background: palettes[camPalette] || palettes.jet,
                        opacity: camOpacity
                      }}
                    />
                  )}
                  {showBoundingBoxes && !showRawOnly && (
                    <div
                      className="absolute border-2 border-rose-500 bg-rose-500/20 rounded pointer-events-none shadow-md animate-pulse"
                      style={{
                        left: '28%',
                        top: '48%',
                        width: '32%',
                        height: '34%'
                      }}
                    >
                      <div className="absolute -top-6 left-0 bg-rose-600 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded shadow">
                        Consolidation ROI (94.2%)
                      </div>
                    </div>
                  )}
                </div>
                <div className="absolute top-3 right-3 text-[10px] font-mono text-emerald-400 bg-black/75 px-2.5 py-1 rounded-full">
                  ACTIVATION LAYER
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Direct Full Overlay Mode */
          <div className="space-y-2">
            <div className="relative w-full h-[520px] bg-black rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center p-4 shadow-inner">
              <div
                className="relative flex items-center justify-center"
                style={{ transform: `scale(${zoom / 100})`, transition: 'transform 0.2s ease-out' }}
              >
                <img
                  src={currentImage}
                  alt="Full Grad-CAM"
                  className="max-h-[460px] max-w-full object-contain"
                  style={{ filter: getDicomFilter() }}
                />
                {!showRawOnly && (
                  <div
                    className="absolute inset-0 pointer-events-none rounded transition-opacity duration-300 mix-blend-screen"
                    style={{
                      background: palettes[camPalette] || palettes.jet,
                      opacity: camOpacity
                    }}
                  />
                )}
                {showBoundingBoxes && !showRawOnly && (
                  <div
                    className="absolute border-2 border-rose-500 bg-rose-500/20 rounded pointer-events-none shadow-md"
                    style={{
                      left: '26%',
                      top: '46%',
                      width: '32%',
                      height: '34%'
                    }}
                  >
                    <div className="absolute -top-6 left-0 bg-rose-600 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded shadow">
                      ROI #1: Bacterial Pneumonia (94.2%)
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Feature 5: Opacity intensity slider & Feature 9: Clinical Explanation Summary */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-800 font-bold">Activation Cutoff & Intensity:</span>
              <span className="font-mono text-[#0056D2] font-black">{highlightIntensity}%</span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              value={highlightIntensity}
              onChange={(e) => setHighlightIntensity(parseInt(e.target.value))}
              className="w-full accent-[#0056D2] h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              Filters out sub-threshold gradient noise in non-pulmonary anatomical areas (clavicles, spine).
            </p>
          </div>

          <div className="lg:col-span-8 p-4 rounded-2xl bg-[#e8f1fd]/80 border border-blue-200 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-900 font-extrabold flex items-center gap-1.5">
                <Info className="w-4 h-4 text-[#0056D2]" />
                Automated Clinical Explanation & Attribution Findings
              </span>
              <Badge variant="danger">High Clinical Correlation</Badge>
            </div>
            <p className="text-slate-700 leading-relaxed font-medium">
              The deep neural network primarily focused attention on the <strong className="text-slate-900 font-bold">right lower thoracic zone</strong> (pixels [140:320, 180:360]).
              Peak activation gradients correspond directly to <strong className="text-[#0056D2] font-bold">dense alveolar consolidation and loss of the right hemidiaphragmatic silhouette</strong>.
              Minimal activation was observed in the left hemithorax, confirming unifocal disease distribution.
            </p>
            <div className="flex items-center gap-3 pt-1 text-[11px] font-mono text-slate-500 font-semibold">
              <span>Target Layer: DenseNet-121.denseblock4</span>
              <span>•</span>
              <span>IoU Overlap: 0.84</span>
              <span>•</span>
              <span>Attribution Method: Grad-CAM++</span>
            </div>
          </div>
        </div>
      </div>

      <ExplainableAIRealtimeSuite />
    </div>
  )
}
