import { create } from 'zustand'
import {
  INITIAL_PATIENTS,
  INITIAL_SCANS,
  INITIAL_MODELS,
  INITIAL_USERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_DATASETS,
  SAMPLE_CHEST_XRAY_SVG
} from '../utils/mockData'
import { audioService } from '../utils/audioService'

export const useStore = create((set, get) => ({
  // Navigation & UI State
  sidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  quickUploadOpen: false,
  setQuickUploadOpen: (open) => set({ quickUploadOpen: open }),

  // Theme & App Preferences
  theme: 'dark-navy',
  setTheme: (theme) => set({ theme }),
  language: 'en',
  setLanguage: (lang) => set({ language: lang }),

  // 10 New Advanced Clinical Features State
  // Feature 1: DICOM Windowing Presets (Lung, Bone, Mediastinum, Standard)
  dicomPreset: 'standard', // 'standard' | 'lung' | 'bone' | 'mediastinum'
  windowWidth: 1500,
  windowLevel: -600,
  setDicomPreset: (preset) => {
    let ww = 1500, wl = -600
    if (preset === 'bone') { ww = 2000; wl = 400 }
    else if (preset === 'mediastinum') { ww = 350; wl = 50 }
    else if (preset === 'standard') { ww = 1000; wl = 0 }
    set({ dicomPreset: preset, windowWidth: ww, windowLevel: wl })
  },
  setWindowWidth: (val) => set({ windowWidth: val }),
  setWindowLevel: (val) => set({ windowLevel: val }),

  // Feature 2: Cardiothoracic Ratio (CTR) Caliper Tool
  ctrActive: false,
  setCtrActive: (active) => set({ ctrActive: active }),
  cardiacDiameterCm: 13.8,
  thoracicDiameterCm: 25.2,
  setCtrMeasurement: (cardiac, thoracic) => set({ cardiacDiameterCm: cardiac, thoracicDiameterCm: thoracic }),

  // Feature 3: Temporal Prior vs Current CXR Comparison
  temporalComparisonMode: false,
  setTemporalComparisonMode: (active) => set({ temporalComparisonMode: active }),
  priorScanDate: '2026-10-18 (28 days prior)',
  progressionStatus: 'Partial Clearing of Right Basilar Infiltrates (-22%)',

  // Feature 4: Automated Structured Impression Narrative
  clinicalImpressionTemplate: 'acr-standard',
  setClinicalImpressionTemplate: (tpl) => set({ clinicalImpressionTemplate: tpl }),

  // Feature 5: Emergency STAT Critical Broadcast Banner
  statEmergencyAlert: null,
  setStatEmergencyAlert: (alert) => set({ statEmergencyAlert: alert }),
  dismissStatAlert: () => set({ statEmergencyAlert: null }),

  // Feature 6: Uncertainty & Entropy Calibration
  uncertaintyStdDev: 0.018, // +/- 1.8%
  entropyScore: 0.14, // Low entropy = high confidence
  reliabilityScore: 98.4, // PACS Quality Index

  // Feature 7: Heatmap Curtain Wipe Position (0 to 100%)
  curtainPosition: 50,
  setCurtainPosition: (pos) => set({ curtainPosition: pos }),

  // Feature 8: Canvas Annotation Marks
  canvasAnnotations: [
    { id: 'ann-1', type: 'roi', label: 'RLL Consolidation', x: 55, y: 62 }
  ],
  addAnnotation: (annot) => set((s) => ({ canvasAnnotations: [...s.canvasAnnotations, annot] })),
  clearAnnotations: () => set({ canvasAnnotations: [] }),

  // Feature 9: PACS Midnight Dark Mode Theme
  pacsMidnightMode: localStorage.getItem('chestai_pacs_midnight') === 'true',
  togglePacsMidnightMode: () => {
    const next = !get().pacsMidnightMode
    set({ pacsMidnightMode: next })
    localStorage.setItem('chestai_pacs_midnight', String(next))
    return next
  },

  // Feature 10: Voice Command Assistant Active
  voiceCommandActive: false,
  setVoiceCommandActive: (active) => set({ voiceCommandActive: active }),

  // Toasts
  toasts: [],
  addToast: (toast) => {
    const id = Date.now().toString()
    const newToast = { id, timestamp: new Date(), ...toast }
    set((state) => ({ toasts: [newToast, ...state.toasts.slice(0, 4)] }))
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
    }, 4500)
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  // Active / Current Upload Image
  currentImage: SAMPLE_CHEST_XRAY_SVG,
  currentImageMeta: {
    name: 'CXR_PA_EleanorVance_20261115.jpg',
    size: '2.84 MB',
    dimensions: '2048 x 2048',
    format: 'JPG (DICOM Grayscale converted)',
    qualityScore: 98,
    contrastRatio: '1:450',
    blurIndex: 'Optimal (Sharp)',
    kvp: 120,
    mas: 3.2,
    patientPosition: 'PA ERECT'
  },
  zoomLevel: 100,
  rotationAngle: 0,
  flipH: false,
  flipV: false,
  setCurrentImage: (image, meta) => set({
    currentImage: image,
    currentImageMeta: { ...get().currentImageMeta, ...meta },
    zoomLevel: 100,
    rotationAngle: 0
  }),
  setZoomLevel: (zoom) => set({ zoomLevel: zoom }),
  setRotationAngle: (deg) => set({ rotationAngle: deg }),
  toggleFlipH: () => set((state) => ({ flipH: !state.flipH })),
  toggleFlipV: () => set((state) => ({ flipV: !state.flipV })),

  // Patients State
  patients: INITIAL_PATIENTS,
  selectedPatientId: 'PT-8942',
  setSelectedPatientId: (id) => set({ selectedPatientId: id }),
  addPatient: (patient) => {
    const id = `PT-${Math.floor(1000 + Math.random() * 9000)}`
    const mrn = `MRN-2026-${Math.floor(1000 + Math.random() * 9000)}`
    const newPatient = {
      id,
      mrn,
      scansCount: 0,
      admissionDate: new Date().toISOString().split('T')[0],
      ...patient
    }
    set((state) => ({ patients: [newPatient, ...state.patients] }))
    get().addToast({ title: 'Patient Created', message: `${patient.name} (${mrn}) enrolled successfully.`, type: 'success' })
    return newPatient
  },
  updatePatient: (id, updatedFields) => {
    set((state) => ({
      patients: state.patients.map((p) => (p.id === id ? { ...p, ...updatedFields } : p))
    }))
    get().addToast({ title: 'Patient Updated', message: `Medical record #${id} saved.`, type: 'info' })
  },
  deletePatient: (id) => {
    set((state) => ({
      patients: state.patients.filter((p) => p.id !== id),
      scans: state.scans.filter((s) => s.patientId !== id)
    }))
    get().addToast({ title: 'Patient Removed', message: `Record deleted from clinical directory.`, type: 'warning' })
  },

  // Scans State
  scans: INITIAL_SCANS,
  selectedScanId: 'SCN-2026-0901',
  setSelectedScanId: (id) => set({ selectedScanId: id }),
  deleteScan: (id) => {
    set((state) => ({
      scans: state.scans.filter((s) => s.id !== id)
    }))
    get().addToast({ title: 'Scan Deleted', message: `Radiograph record ${id} removed.`, type: 'info' })
  },

  // AI Detection State & Running Pipeline
  isAnalyzing: false,
  analysisProgress: 0,
  activePredictions: {
    pneumonia: 0.942,
    tuberculosis: 0.124,
    cardiomegaly: 0.285,
    pneumothorax: 0.041,
    pleuralEffusion: 0.638,
    atelectasis: 0.412,
    lungOpacity: 0.887,
    normal: 0.021
  },
  analysisSummary: "Right lower lobe dense consolidation with air bronchograms and blunting of the right costophrenic angle. Findings are highly consistent with Bacterial Pneumonia.",
  confidenceThreshold: 0.5,
  setConfidenceThreshold: (val) => set({ confidenceThreshold: val }),

  runAnalysis: async () => {
    set({ isAnalyzing: true, analysisProgress: 15 })
    
    // Simulate real pipeline stages
    await new Promise((r) => setTimeout(r, 400))
    set({ analysisProgress: 45 })
    await new Promise((r) => setTimeout(r, 500))
    set({ analysisProgress: 80 })
    await new Promise((r) => setTimeout(r, 400))

    // Randomize slightly for realistic dynamic feel if new scan
    const newPredictions = {
      pneumonia: +(0.85 + Math.random() * 0.12).toFixed(3),
      tuberculosis: +(0.08 + Math.random() * 0.09).toFixed(3),
      cardiomegaly: +(0.20 + Math.random() * 0.15).toFixed(3),
      pneumothorax: +(0.02 + Math.random() * 0.05).toFixed(3),
      pleuralEffusion: +(0.55 + Math.random() * 0.18).toFixed(3),
      atelectasis: +(0.30 + Math.random() * 0.20).toFixed(3),
      lungOpacity: +(0.80 + Math.random() * 0.14).toFixed(3),
      normal: +(0.01 + Math.random() * 0.03).toFixed(3)
    }

    const newScanId = `SCN-2026-0${Math.floor(900 + Math.random() * 99)}`
    const activePatient = get().patients.find((p) => p.id === get().selectedPatientId) || get().patients[0]

    const newScan = {
      id: newScanId,
      patientId: activePatient.id,
      patientName: activePatient.name,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      status: 'Completed',
      image: get().currentImage,
      detectedDisease: 'Pneumonia',
      severity: 'High',
      confidence: newPredictions.pneumonia,
      predictions: newPredictions,
      camCenter: { x: 34, y: 56 },
      findings: 'Dense alveolar opacity verified in right lower lobe base. Reactive parapneumonic effusion indicated.'
    }

    set((state) => ({
      isAnalyzing: false,
      analysisProgress: 100,
      activePredictions: newPredictions,
      scans: [newScan, ...state.scans],
      selectedScanId: newScanId
    }))

    // Clinical audio sound effect
    audioService.playChimeSound()
    if (newPredictions.pneumothorax > 0.4 || newPredictions.pneumonia > 0.92) {
      setTimeout(() => audioService.playCriticalAlertSound(), 350)
    }

    get().addToast({
      title: 'Analysis Complete',
      message: `Multi-label prediction finished for ${activePatient.name}. Peak probability: ${(newPredictions.pneumonia * 100).toFixed(1)}% Pneumonia.`,
      type: 'success'
    })
  },

  // Explainable AI & Grad-CAM controls
  camPalette: 'jet', // 'jet' | 'viridis' | 'inferno' | 'hot'
  setCamPalette: (pal) => set({ camPalette: pal }),
  camOpacity: 0.65,
  setCamOpacity: (val) => set({ camOpacity: val }),
  showBoundingBoxes: true,
  setShowBoundingBoxes: (show) => set({ showBoundingBoxes: show }),
  splitViewMode: 'side-by-side', // 'side-by-side' | 'overlay' | 'curtain'
  setSplitViewMode: (mode) => set({ splitViewMode: mode }),
  highlightIntensity: 75,
  setHighlightIntensity: (val) => set({ highlightIntensity: val }),

  // Medical Reports State
  reports: [
    {
      id: 'REP-2026-9041',
      scanId: 'SCN-2026-0901',
      patientId: 'PT-8942',
      patientName: 'Eleanor Vance',
      radiologist: 'Dr. Marcus Chen, MD',
      generatedDate: '2026-11-15 09:12',
      primaryFinding: 'Lobar Pneumonia (Right Lower Lobe)',
      status: 'Final / Verified',
      verificationHash: '0x8f2d93e41b009e8a'
    },
    {
      id: 'REP-2026-8871',
      scanId: 'SCN-2026-0899',
      patientId: 'PT-7719',
      patientName: 'Arthur Pendelton',
      radiologist: 'Dr. Sarah Al-Mansoor, MD',
      generatedDate: '2026-11-15 15:00',
      primaryFinding: 'Cardiomegaly with Bilateral Effusions',
      status: 'Final / Verified',
      verificationHash: '0x3c71a9e22df6782b'
    }
  ],
  addReport: (report) => {
    const id = `REP-2026-${Math.floor(9000 + Math.random() * 999)}`
    const hash = '0x' + Math.random().toString(16).substring(2, 10) + Math.random().toString(16).substring(2, 10)
    const newReport = {
      id,
      generatedDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'Final / Verified',
      verificationHash: hash,
      ...report
    }
    set((state) => ({ reports: [newReport, ...state.reports] }))
    audioService.playChimeSound()
    get().addToast({ title: 'Report Generated', message: `Medical report ${id} signed and ready for export.`, type: 'success' })
    return newReport
  },

  // ML Models & Evaluation Metrics
  models: INITIAL_MODELS,
  activeModelId: 'chexnet-densenet121',
  setActiveModelId: (id) => set({ activeModelId: id }),

  // Datasets State
  datasets: INITIAL_DATASETS,
  addDataset: (dataset) => {
    const id = `ds-${dataset.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`
    const newDataset = {
      id,
      status: 'Ready',
      duplicatesRemoved: 0,
      missingCleaned: 0,
      lastUpdated: new Date().toISOString().split('T')[0],
      ...dataset
    }
    set((state) => ({ datasets: [newDataset, ...state.datasets] }))
    get().addToast({ title: 'Dataset Uploaded', message: `Cohort ${dataset.name} registered with ${dataset.samples.toLocaleString()} samples.`, type: 'success' })
  },

  // Model Training State
  trainingJobs: [
    {
      id: 'TRN-2026-081',
      architecture: 'DenseNet-121 (CheXNet)',
      dataset: 'NIH ChestX-ray14 Curated v2',
      status: 'Completed',
      epochs: 50,
      currentEpoch: 50,
      batchSize: 32,
      learningRate: '1e-4',
      loss: 0.124,
      valLoss: 0.168,
      valAccuracy: 94.6,
      valAuc: 0.978,
      duration: '4h 32m',
      startedAt: '2026-11-14 18:00'
    }
  ],
  isTraining: false,
  activeTrainingJob: null,
  trainingMetricsHistory: [
    { epoch: 1, trainLoss: 0.68, valLoss: 0.62, valAuc: 0.72 },
    { epoch: 5, trainLoss: 0.45, valLoss: 0.42, valAuc: 0.81 },
    { epoch: 10, trainLoss: 0.32, valLoss: 0.35, valAuc: 0.88 },
    { epoch: 20, trainLoss: 0.22, valLoss: 0.26, valAuc: 0.93 },
    { epoch: 30, trainLoss: 0.17, valLoss: 0.21, valAuc: 0.95 },
    { epoch: 40, trainLoss: 0.14, valLoss: 0.18, valAuc: 0.97 },
    { epoch: 50, trainLoss: 0.12, valLoss: 0.16, valAuc: 0.98 }
  ],
  startTraining: (config) => {
    const jobId = `TRN-2026-0${Math.floor(82 + Math.random() * 50)}`
    const newJob = {
      id: jobId,
      architecture: config.architecture || 'DenseNet-121 (CheXNet)',
      dataset: config.dataset || 'NIH ChestX-ray14 Curated v2',
      status: 'In Progress',
      epochs: config.epochs || 25,
      currentEpoch: 1,
      batchSize: config.batchSize || 32,
      learningRate: config.learningRate || '1e-4',
      loss: 0.65,
      valLoss: 0.68,
      valAccuracy: 71.5,
      valAuc: 0.74,
      duration: '0m',
      startedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    }

    set((state) => ({
      isTraining: true,
      activeTrainingJob: newJob,
      trainingJobs: [newJob, ...state.trainingJobs]
    }))

    get().addToast({
      title: 'Training Job Queued',
      message: `PyTorch training worker started on GPU node (NVIDIA A100). Architecture: ${newJob.architecture}`,
      type: 'info'
    })
  },

  // Users & Staff State
  users: INITIAL_USERS,
  currentUser: (() => {
    try {
      const saved = sessionStorage.getItem('chestai_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })(),
  setCurrentUser: (user) => {
    if (user) {
      try { sessionStorage.setItem('chestai_user', JSON.stringify(user)) } catch {}
    } else {
      try { sessionStorage.removeItem('chestai_user') } catch {}
      try { localStorage.removeItem('chestai_token') } catch {}
    }
    set({ currentUser: user })
  },
  logout: () => {
    try { sessionStorage.removeItem('chestai_user') } catch {}
    try { localStorage.removeItem('chestai_token') } catch {}
    set({ currentUser: null })
  },
  addUser: (user) => {
    const id = `USR-00${get().users.length + 1}`
    const newUser = {
      id,
      status: 'Active',
      scansReviewed: 0,
      reportsApproved: 0,
      lastActive: 'Never',
      ...user
    }
    set((state) => ({ users: [...state.users, newUser] }))
    get().addToast({ title: 'User Account Created', message: `${user.name} added as ${user.role}.`, type: 'success' })
  },
  updateUser: (id, fields) => {
    set((state) => ({
      users: state.users.map((u) => (u.id === id ? { ...u, ...fields } : u))
    }))
    get().addToast({ title: 'Account Updated', message: `Permissions updated for user ${id}.`, type: 'info' })
  },
  deleteUser: (id) => {
    set((state) => ({
      users: state.users.filter((u) => u.id !== id)
    }))
    get().addToast({ title: 'Account Deactivated', message: `User access credentials revoked.`, type: 'warning' })
  },

  // Notifications State
  notifications: INITIAL_NOTIFICATIONS,
  markNotificationRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    }))
  },
  markAllNotificationsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true }))
    }))
    get().addToast({ title: 'Notifications Cleared', message: 'All alerts marked as read.', type: 'info' })
  },
  clearAllNotifications: () => {
    set({ notifications: [] })
    get().addToast({ title: 'Inbox Cleared', message: 'All notifications cleared.', type: 'info' })
  },

  // Audit Logs State
  auditLogs: [
    {
      id: 'LOG-8812',
      event: 'Patient Scan Analysis',
      user: 'Dr. Marcus Chen',
      ip: '10.240.12.44',
      details: 'Evaluated radiograph SCN-2026-0901 with DenseNet-121 v2.4. Generated Grad-CAM heatmap.',
      timestamp: '2026-11-15 08:31:02',
      status: 'Authorized / Compliant'
    },
    {
      id: 'LOG-8811',
      event: 'Medical Report Signed & Exported',
      user: 'Dr. Sarah Al-Mansoor',
      ip: '10.240.12.18',
      details: 'Approved PDF diagnostic report REP-2026-8871 for Arthur Pendelton (MRN-2026-7719).',
      timestamp: '2026-11-15 15:02:18',
      status: 'Authorized / Compliant'
    },
    {
      id: 'LOG-8810',
      event: 'User Authentication Successful',
      user: 'Dr. Elena Rostova',
      ip: '10.240.14.92',
      details: 'Two-factor TOTP authentication verified via Hospital SSO gateway.',
      timestamp: '2026-11-15 18:20:00',
      status: 'Success'
    },
    {
      id: 'LOG-8809',
      event: 'Model Checkpoint Saved',
      user: 'Alex Vance, MS',
      ip: '10.240.20.10',
      details: 'Exported PyTorch checkpoint weights for ViT-B/16 to encrypted object storage.',
      timestamp: '2026-11-14 23:14:55',
      status: 'Success'
    },
    {
      id: 'LOG-8808',
      event: 'Failed API Token Validation',
      user: 'Anonymous Client',
      ip: '192.168.1.105',
      details: 'Invalid Bearer token supplied to /api/v1/predict endpoint. Request throttled.',
      timestamp: '2026-11-14 14:10:19',
      status: 'Blocked / Security Warning'
    }
  ],
  addAuditLog: (log) => {
    const id = `LOG-${Math.floor(8815 + Math.random() * 1000)}`
    const newLog = {
      id,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      ...log
    }
    set((state) => ({ auditLogs: [newLog, ...state.auditLogs] }))
  },

  // System & API Settings
  apiConfig: {
    apiUrl: import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace(/\/api\/v1\/?$/, '') : 'http://localhost:8000',
    timeoutMs: 15000,
    apiKey: 'ck_live_9921_chestai_enterprise_prod',
    gpuAcceleration: true,
    batchSize: 16,
    gradCamLayer: 'features.denseblock4.denselayer16.conv2',
    dbStatus: 'Connected (MySQL 8.0.35 - Pool: 18/20 conn)',
    dbLatency: '3.2 ms',
    cloudStorage: 'AWS S3 (us-east-1 / chestai-vault)',
    autoBackupDaily: true,
    backupRetentionDays: 90
  },
  updateApiConfig: (newConfig) => {
    set((state) => ({ apiConfig: { ...state.apiConfig, ...newConfig } }))
    get().addToast({ title: 'Configuration Saved', message: 'API and infrastructure preferences updated.', type: 'success' })
  }
}))
