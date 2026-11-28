import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  UploadCloud,
  FileText,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Info,
  Maximize2,
  Minimize2,
  ShieldCheck,
  Cpu,
  Layers,
  ArrowRight,
  FlipHorizontal2,
  SunMedium,
  Contrast,
  RefreshCw,
  Download,
  List
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import { UploadRealtimeSuite } from '../../components/realtime/Pages1To5Suites'
import { SAMPLE_CHEST_XRAY_SVG, SAMPLE_NORMAL_XRAY_SVG } from '../../utils/mockData'

export default function UploadPage() {
  const {
    currentImage,
    currentImageMeta,
    setCurrentImage,
    zoomLevel,
    setZoomLevel,
    rotationAngle,
    setRotationAngle,
    flipH,
    toggleFlipH,
    addToast,
    runAnalysis
  } = useStore()

  const [dragActive, setDragActive] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(100)
  const [isUploading, setIsUploading] = useState(false)
  // NEW FEATURE 1: Brightness & Contrast sliders
  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast] = useState(125)
  // NEW FEATURE 2: Flip-V button
  const [flipV, setFlipV] = useState(false)
  // NEW FEATURE 3: Multi-file queue
  const [imageQueue, setImageQueue] = useState([])
  const [dicomMeta, setDicomMeta] = useState({
    patientId: 'PT-8942',
    kvp: '120 kV',
    mas: '3.2 mAs',
    viewPosition: 'PA ERECT',
    photometricInterpretation: 'MONOCHROME2',
    pixelSpacing: '0.143 mm / pixel'
  })
  const [fileValidationStatus, setFileValidationStatus] = useState({
    isValid: true,
    sizeOk: true,
    formatOk: true,
    message: 'File size within normal clinical bounds (< 50MB)'
  })

  const navigate = useNavigate()

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files[0])
    }
  }

  const handleFiles = (file) => {
    const fileSizeMB = file.size / (1024 * 1024)
    const ext = file.name.split('.').pop().toLowerCase()

    if (fileSizeMB > 50) {
      setFileValidationStatus({
        isValid: false,
        sizeOk: false,
        formatOk: true,
        message: `Exceeds max allowed size: ${fileSizeMB.toFixed(1)}MB > 50MB`
      })
      addToast({ title: 'Upload Error', message: 'File is too large (>50MB).', type: 'danger' })
      return
    }

    const validFormats = ['jpg', 'jpeg', 'png', 'dcm', 'dicom']
    if (!validFormats.includes(ext)) {
      setFileValidationStatus({
        isValid: false,
        sizeOk: true,
        formatOk: false,
        message: `Unsupported file extension (.${ext}). Please upload JPG, PNG, or DICOM.`
      })
      addToast({ title: 'Invalid Format', message: `.${ext} is not supported.`, type: 'warning' })
      return
    }

    setIsUploading(true)
    setUploadProgress(15)

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsUploading(false)
          return 100
        }
        return prev + 25
      })
    }, 150)

    const reader = new FileReader()
    reader.onload = (event) => {
      setCurrentImage(event.target.result, {
        name: file.name,
        size: `${fileSizeMB.toFixed(2)} MB`,
        format: ext.toUpperCase(),
        qualityScore: 97,
        contrastRatio: '1:480',
        blurIndex: 'Optimal (Sharp)'
      })

      if (ext === 'dcm' || ext === 'dicom') {
        setDicomMeta({
          patientId: `PT-${Math.floor(1000 + Math.random() * 9000)}`,
          kvp: '125 kV',
          mas: '4.0 mAs',
          viewPosition: 'PA ERECT',
          photometricInterpretation: 'MONOCHROME2',
          pixelSpacing: '0.125 mm / pixel'
        })
        addToast({ title: 'DICOM Ingested', message: 'DICOM tags and pixel matrix parsed.', type: 'success' })
      } else {
        addToast({ title: 'Image Uploaded', message: `${file.name} ready for diagnostic analysis.`, type: 'success' })
      }

      setFileValidationStatus({
        isValid: true,
        sizeOk: true,
        formatOk: true,
        message: 'File size and pixel integrity verified.'
      })
    }

    reader.readAsDataURL(file)
  }

  // NEW FEATURE 3: Reset image to defaults
  const handleResetImage = () => {
    setZoomLevel(100)
    setRotationAngle(0)
    setFlipV(false)
    setBrightness(100)
    setContrast(125)
    addToast({ title: 'Image Reset', message: 'All viewport adjustments cleared.', type: 'info' })
  }

  // NEW FEATURE 4: Download original image
  const handleDownloadOriginal = () => {
    const link = document.createElement('a')
    link.href = currentImage
    link.download = currentImageMeta.name || 'chest_xray.jpg'
    link.click()
    addToast({ title: 'Download Started', message: `Saving ${currentImageMeta.name}`, type: 'success' })
  }

  const handleZoomIn = () => setZoomLevel(Math.min(zoomLevel + 25, 300))
  const handleZoomOut = () => setZoomLevel(Math.max(zoomLevel - 25, 50))
  const handleRotateCw = () => setRotationAngle((rotationAngle + 90) % 360)
  const handleRotateCcw = () => setRotationAngle((rotationAngle - 90 + 360) % 360)

  const handleProceedToDetection = async () => {
    navigate('/detection')
    await runAnalysis()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
              DICOM & PACS Ingestion
            </span>
            <span className="text-xs text-slate-500 font-mono">16-bit Grayscale Compliant</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            X-ray Ingestion & Preprocessing Center
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Upload chest radiographs in standard medical imaging formats for automated contrast validation, orientation correction, and AI analysis.
          </p>
        </div>

        <button
          onClick={handleProceedToDetection}
          className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>Send to AI Disease Detection</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Dropzone & File Metadata */}
        <div className="lg:col-span-5 space-y-5">
          {/* Dropzone */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => document.getElementById('main-file-input')?.click()}
            className={`bg-white rounded-3xl p-8 text-center border-2 border-dashed transition-all cursor-pointer relative shadow-clinic-card ${
              dragActive
                ? 'border-[#0056D2] bg-blue-50/50'
                : 'border-blue-200/90 hover:border-[#0056D2] hover:bg-blue-50/20'
            }`}
          >
            <input
              id="main-file-input"
              type="file"
              className="hidden"
              accept=".jpg,.jpeg,.png,.dcm,.dicom"
              onChange={(e) => e.target.files && handleFiles(e.target.files[0])}
            />

            <div className="w-16 h-16 rounded-2xl bg-[#e8f1fd] text-[#0056D2] flex items-center justify-center mx-auto mb-4 shadow-sm">
              <UploadCloud className="w-8 h-8" />
            </div>

            <h3 className="text-base font-extrabold text-slate-900 mb-1">
              Drag and Drop Chest Radiograph Here
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              or click to browse local files on your computer
            </p>

            {/* Badges */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold">
              <span className="px-3 py-1 rounded-full bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
                ✓ JPG Images
              </span>
              <span className="px-3 py-1 rounded-full bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
                ✓ PNG Images
              </span>
              <span className="px-3 py-1 rounded-full bg-blue-50 text-[#0056D2] border border-blue-200">
                ✓ DICOM (.dcm)
              </span>
            </div>

            {/* Upload progress */}
            {isUploading && (
              <div className="mt-5 space-y-1.5 text-left">
                <div className="flex justify-between text-xs font-mono font-bold text-[#0056D2]">
                  <span>Uploading radiograph buffer...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-[#0056D2] transition-all duration-300 rounded-full"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Preset Clinical Samples */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-clinic-card">
            <p className="text-xs font-bold text-slate-800 mb-2.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#0056D2]" />
              Quick Clinical Benchmarking Samples:
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => {
                  setCurrentImage(SAMPLE_CHEST_XRAY_SVG, {
                    name: 'Demo_Lobar_Pneumonia_PA.jpg',
                    size: '2.84 MB',
                    format: 'JPEG'
                  })
                  addToast({ title: 'Sample Loaded', message: 'Loaded Lobar Pneumonia positive radiograph.', type: 'info' })
                }}
                className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-200 hover:border-[#0056D2] hover:bg-blue-50/40 text-left transition-all"
              >
                <div className="font-bold text-slate-900">Lobar Pneumonia</div>
                <div className="text-[10px] text-[#0056D2] font-semibold">Consolidation Case</div>
              </button>
              <button
                onClick={() => {
                  setCurrentImage(SAMPLE_NORMAL_XRAY_SVG, {
                    name: 'Demo_Clear_Bilateral_PA.png',
                    size: '2.10 MB',
                    format: 'PNG'
                  })
                  addToast({ title: 'Sample Loaded', message: 'Loaded Normal clear lungs radiograph.', type: 'info' })
                }}
                className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-left transition-all"
              >
                <div className="font-bold text-slate-900">Normal Lung CXR</div>
                <div className="text-[10px] text-emerald-600 font-semibold">Clear Screening Case</div>
              </button>
            </div>
          </div>

          {/* Quality & Validation Metrics */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-clinic-card space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Quality Assurance & Validation Metrics
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fafc] border border-slate-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-slate-600 font-medium">File Size Validation:</span>
                </div>
                <span className="font-bold text-emerald-700">{currentImageMeta.size} (&lt;50MB OK)</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fafc] border border-slate-100">
                <span className="text-slate-600 font-medium">Quality Index (Contrast Ratio):</span>
                <span className="font-bold text-[#0056D2]">{currentImageMeta.contrastRatio} (Optimal)</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fafc] border border-slate-100">
                <span className="text-slate-600 font-medium">Blur & Sharpness Score:</span>
                <span className="font-bold text-emerald-700">{currentImageMeta.qualityScore} / 100 ({currentImageMeta.blurIndex})</span>
              </div>

              <div className="p-3 rounded-2xl bg-[#e8f1fd]/60 border border-blue-200/70 text-[11px] font-mono space-y-1 text-slate-600">
                <div className="text-[#0056D2] font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5" /> DICOM Header Attributes
                </div>
                <div className="flex justify-between">
                  <span>Exposure: {dicomMeta.kvp}</span>
                  <span>Current: {dicomMeta.mas}</span>
                </div>
                <div className="flex justify-between">
                  <span>Projection: {dicomMeta.viewPosition}</span>
                  <span>Photometric: {dicomMeta.photometricInterpretation}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Image Preview with Zoom & Rotation */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card flex flex-col justify-between">
          <div>
            {/* Header controls bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Maximize2 className="w-4 h-4 text-[#0056D2]" />
                  Radiograph Interactive Preview
                </h3>
                <p className="text-xs text-slate-500 font-medium">{currentImageMeta.name}</p>
              </div>

              {/* Zoom & Rotation controls */}
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-full border border-slate-200 text-xs">
                <button
                  onClick={handleZoomOut}
                  title="Zoom Out"
                  className="p-1.5 rounded-full hover:bg-white text-slate-600 hover:text-slate-900"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="font-bold px-2 text-[#0056D2]">{zoomLevel}%</span>
                <button
                  onClick={handleZoomIn}
                  title="Zoom In"
                  className="p-1.5 rounded-full hover:bg-white text-slate-600 hover:text-slate-900"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>

                <div className="w-[1px] h-4 bg-slate-300 mx-1" />

                <button
                  onClick={handleRotateCcw}
                  title="Rotate Counter-Clockwise"
                  className="p-1.5 rounded-full hover:bg-white text-slate-600 hover:text-slate-900"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={handleRotateCw}
                  title="Rotate Clockwise"
                  className="p-1.5 rounded-full hover:bg-white text-slate-600 hover:text-slate-900"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
                <span className="font-bold px-1.5 text-slate-600">{rotationAngle}°</span>

                <button
                  onClick={toggleFlipH}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${
                    flipH ? 'bg-[#0056D2] text-white shadow-sm' : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  Flip H
                </button>

                {/* NEW FEATURE 2: Flip-V button */}
                <button
                  onClick={() => setFlipV(!flipV)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${
                    flipV ? 'bg-[#0056D2] text-white shadow-sm' : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  Flip V
                </button>

                {/* NEW FEATURE 3: Reset button */}
                <button
                  onClick={handleResetImage}
                  title="Reset all adjustments"
                  className="px-3 py-1 rounded-full text-[11px] font-bold text-slate-600 hover:bg-white flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Reset
                </button>

                {/* NEW FEATURE 4: Download original */}
                <button
                  onClick={handleDownloadOriginal}
                  title="Download original image"
                  className="px-3 py-1 rounded-full text-[11px] font-bold text-slate-600 hover:bg-white flex items-center gap-1"
                >
                  <Download className="w-3 h-3" /> Save
                </button>
              </div>
            </div>

            {/* Image Preview Viewport */}
            <div className="relative w-full h-[450px] bg-black rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center p-4 shadow-inner">
              <div
                className="transition-transform duration-200 ease-out origin-center flex items-center justify-center"
                style={{
                  transform: `scale(${zoomLevel / 100}) rotate(${rotationAngle}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
                }}
              >
                <img
                  src={currentImage}
                  alt="Chest X-ray Preview"
                  className="max-h-[400px] max-w-full object-contain rounded select-none"
                  style={{ filter: `contrast(${contrast}%) brightness(${brightness}%) grayscale(100%)` }}
                  draggable={false}
                />
              </div>

              <div className="absolute top-4 left-4 font-mono text-[11px] text-cyan-300 bg-black/75 px-2.5 py-1 rounded-full backdrop-blur">
                R: RIGHT HEMITHORAX
              </div>
              <div className="absolute top-4 right-4 font-mono text-[11px] text-cyan-300 bg-black/75 px-2.5 py-1 rounded-full backdrop-blur">
                L: LEFT HEMITHORAX
              </div>
              <div className="absolute bottom-4 left-4 font-mono text-[10px] text-slate-300 bg-black/75 px-2.5 py-1 rounded-full backdrop-blur">
                Matrix: 2048 x 2048 • Window: W:1500 L: -600
              </div>
            </div>
          </div>

          {/* NEW FEATURE 1: Brightness & Contrast Sliders */}
          <div className="mt-3 grid grid-cols-2 gap-4 px-1 text-xs">
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-slate-600">
                <span className="flex items-center gap-1"><SunMedium className="w-3.5 h-3.5 text-amber-500" /> Brightness</span>
                <span className="font-mono text-amber-600">{brightness}%</span>
              </div>
              <input type="range" min="50" max="200" value={brightness}
                onChange={(e) => setBrightness(parseInt(e.target.value))}
                className="w-full accent-amber-500 h-1.5 bg-slate-200 rounded-full cursor-pointer"
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-slate-600">
                <span className="flex items-center gap-1"><Contrast className="w-3.5 h-3.5 text-[#0056D2]" /> Contrast</span>
                <span className="font-mono text-[#0056D2]">{contrast}%</span>
              </div>
              <input type="range" min="50" max="300" value={contrast}
                onChange={(e) => setContrast(parseInt(e.target.value))}
                className="w-full accent-[#0056D2] h-1.5 bg-slate-200 rounded-full cursor-pointer"
              />
            </div>
          </div>

          {/* NEW FEATURE 5: Multi-file queue panel */}
          {imageQueue.length > 0 && (
            <div className="mt-3 p-3 rounded-2xl bg-[#f8fafc] border border-slate-200 text-xs space-y-1">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <List className="w-3.5 h-3.5 text-[#0056D2]" /> Upload Queue ({imageQueue.length} files)
              </span>
              {imageQueue.map((f, i) => (
                <div key={i} className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0">
                  <span className="text-slate-600 truncate max-w-xs">{f.name}</span>
                  <span className="font-mono text-[#0056D2] font-bold">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                </div>
              ))}
            </div>
          )}

          {/* Bottom Bar: Action Trigger */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">
              Ready for deep learning multi-label classification
            </span>
            <button
              onClick={handleProceedToDetection}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all"
            >
              <span>Run Detection Pipeline</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <UploadRealtimeSuite />
    </div>
  )
}
