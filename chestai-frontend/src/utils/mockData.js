// High-fidelity clinical mock datasets and SVG chest radiograph generators

export const SAMPLE_CHEST_XRAY_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
  <defs>
    <radialGradient id="lungField" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="%231a2838" />
      <stop offset="60%" stop-color="%230c1420" />
      <stop offset="100%" stop-color="%2305080f" />
    </radialGradient>
    <radialGradient id="infiltrateGrad" cx="35%" cy="40%" r="30%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.7)" />
      <stop offset="60%" stop-color="rgba(200,220,255,0.3)" />
      <stop offset="100%" stop-color="rgba(255,255,255,0)" />
    </radialGradient>
    <filter id="blurFilter" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
  </defs>
  <rect width="100%" height="100%" fill="%2305080f" />
  
  <!-- Spine & Mediastinum Column -->
  <rect x="235" y="40" width="30" height="380" rx="6" fill="%232c3e55" opacity="0.8" />
  <g fill="%23384f6d" opacity="0.9">
    <rect x="232" y="80" width="36" height="12" rx="3" />
    <rect x="232" y="105" width="36" height="12" rx="3" />
    <rect x="230" y="130" width="40" height="13" rx="3" />
    <rect x="230" y="155" width="40" height="13" rx="3" />
    <rect x="228" y="180" width="44" height="14" rx="3" />
    <rect x="228" y="208" width="44" height="14" rx="3" />
    <rect x="226" y="236" width="48" height="15" rx="3" />
    <rect x="226" y="265" width="48" height="15" rx="3" />
    <rect x="224" y="295" width="52" height="16" rx="3" />
    <rect x="224" y="325" width="52" height="16" rx="3" />
  </g>

  <!-- Left Lung Field (Patient Right) -->
  <path d="M 220 120 C 180 80, 110 90, 85 160 C 65 220, 60 300, 75 380 C 120 375, 175 365, 215 350 C 225 280, 225 180, 220 120 Z" fill="url(%23lungField)" stroke="%233a506b" stroke-width="2" />
  
  <!-- Right Lung Field (Patient Left) with Cardiac Notch -->
  <path d="M 280 120 C 320 80, 390 90, 415 160 C 435 220, 440 300, 425 380 C 380 375, 335 360, 295 360 C 320 310, 310 240, 280 180 C 275 150, 275 130, 280 120 Z" fill="url(%23lungField)" stroke="%233a506b" stroke-width="2" />

  <!-- Heart Silhouette (Cardiomediastinal contour) -->
  <path d="M 240 210 C 220 220, 210 260, 215 310 C 220 350, 245 365, 305 365 C 340 365, 360 330, 345 280 C 335 240, 290 205, 240 210 Z" fill="%23314561" opacity="0.88" />

  <!-- Pathological Consolidation / Infiltrate (Right Mid-Lower Zone) -->
  <circle cx="150" cy="260" r="55" fill="url(%23infiltrateGrad)" filter="url(%23blurFilter)" />
  <circle cx="170" cy="290" r="38" fill="url(%23infiltrateGrad)" filter="url(%23blurFilter)" />

  <!-- Clavicles -->
  <path d="M 80 110 Q 160 125, 230 115" stroke="%23587291" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.85" />
  <path d="M 420 110 Q 340 125, 270 115" stroke="%23587291" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.85" />

  <!-- Posterior Ribs -->
  <g stroke="%23476282" stroke-width="5" fill="none" opacity="0.6">
    <path d="M 220 150 Q 140 160, 80 195" />
    <path d="M 280 150 Q 360 160, 420 195" />
    <path d="M 220 180 Q 135 195, 75 235" />
    <path d="M 280 180 Q 365 195, 425 235" />
    <path d="M 220 215 Q 130 235, 70 280" />
    <path d="M 280 215 Q 370 235, 430 280" />
    <path d="M 220 255 Q 130 280, 75 325" />
    <path d="M 280 255 Q 370 280, 425 325" />
    <path d="M 220 295 Q 135 325, 80 365" />
    <path d="M 280 295 Q 365 325, 420 365" />
  </g>

  <!-- Diaphragm domes -->
  <path d="M 60 380 Q 140 340, 225 375" stroke="%23536f8f" stroke-width="6" fill="none" />
  <path d="M 440 380 Q 360 345, 275 375" stroke="%23536f8f" stroke-width="6" fill="none" />
  
  <!-- Annotations / Orientation markers -->
  <text x="35" y="65" fill="%2360a5fa" font-family="sans-serif" font-size="28" font-weight="bold">R</text>
  <text x="440" y="65" fill="%2360a5fa" font-family="sans-serif" font-size="28" font-weight="bold">L</text>
  <text x="35" y="470" fill="%2394a3b8" font-family="monospace" font-size="12">PORTABLE PA ERECT</text>
  <text x="360" y="470" fill="%2394a3b8" font-family="monospace" font-size="12">kVp: 120 | mAs: 3.2</text>
</svg>`;

export const SAMPLE_NORMAL_XRAY_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
  <defs>
    <radialGradient id="normalLung" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="%23141f2c" />
      <stop offset="65%" stop-color="%230b121a" />
      <stop offset="100%" stop-color="%2305080f" />
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="%2305080f" />
  <rect x="235" y="40" width="30" height="380" rx="6" fill="%232c3e55" opacity="0.8" />
  <path d="M 220 120 C 180 80, 110 90, 85 160 C 65 220, 60 300, 75 380 C 120 375, 175 365, 215 350 C 225 280, 225 180, 220 120 Z" fill="url(%23normalLung)" stroke="%233a506b" stroke-width="2" />
  <path d="M 280 120 C 320 80, 390 90, 415 160 C 435 220, 440 300, 425 380 C 380 375, 335 360, 295 360 C 320 310, 310 240, 280 180 C 275 150, 275 130, 280 120 Z" fill="url(%23normalLung)" stroke="%233a506b" stroke-width="2" />
  <path d="M 240 210 C 220 220, 210 260, 215 310 C 220 350, 245 365, 305 365 C 340 365, 360 330, 345 280 C 335 240, 290 205, 240 210 Z" fill="%23314561" opacity="0.85" />
  <path d="M 80 110 Q 160 125, 230 115" stroke="%23587291" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.85" />
  <path d="M 420 110 Q 340 125, 270 115" stroke="%23587291" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.85" />
  <g stroke="%23476282" stroke-width="5" fill="none" opacity="0.5">
    <path d="M 220 150 Q 140 160, 80 195" />
    <path d="M 280 150 Q 360 160, 420 195" />
    <path d="M 220 180 Q 135 195, 75 235" />
    <path d="M 280 180 Q 365 195, 425 235" />
    <path d="M 220 215 Q 130 235, 70 280" />
    <path d="M 280 215 Q 370 235, 430 280" />
  </g>
  <text x="35" y="65" fill="%2360a5fa" font-family="sans-serif" font-size="28" font-weight="bold">R</text>
  <text x="440" y="65" fill="%2360a5fa" font-family="sans-serif" font-size="28" font-weight="bold">L</text>
  <text x="35" y="470" fill="%2310b981" font-family="monospace" font-size="12">CLEAR BILATERAL LUNG FIELDS</text>
</svg>`;

export const INITIAL_PATIENTS = [
  {
    id: "PT-8942",
    mrn: "MRN-2026-8942",
    name: "Eleanor Vance",
    age: 58,
    gender: "Female",
    admissionDate: "2026-11-12",
    status: "Inpatient",
    riskLevel: "High",
    primaryCondition: "Bacterial Pneumonia",
    scansCount: 4,
    referringDoctor: "Dr. Marcus Chen, MD",
    history: "Presenting with productive cough, febrile (38.8C), desaturating on room air (SpO2 91%). Prior history of COPD.",
    lastScanDate: "2026-11-15 08:30"
  },
  {
    id: "PT-7719",
    mrn: "MRN-2026-7719",
    name: "Arthur Pendelton",
    age: 64,
    gender: "Male",
    admissionDate: "2026-11-14",
    status: "ICU",
    riskLevel: "Critical",
    primaryCondition: "Pleural Effusion & Cardiomegaly",
    scansCount: 3,
    referringDoctor: "Dr. Sarah Al-Mansoor, MD",
    history: "Congestive heart failure exacerbation, bilateral lower extremity pitting edema, orthopnea.",
    lastScanDate: "2026-11-15 14:15"
  },
  {
    id: "PT-5521",
    mrn: "MRN-2026-5521",
    name: "Sophia Rodriguez",
    age: 32,
    gender: "Female",
    admissionDate: "2026-11-15",
    status: "Outpatient",
    riskLevel: "Low",
    primaryCondition: "Normal / Routine Screening",
    scansCount: 1,
    referringDoctor: "Dr. David Miller, MD",
    history: "Pre-operative evaluation prior to elective laparoscopic cholecystectomy. No respiratory complaints.",
    lastScanDate: "2026-11-15 11:00"
  },
  {
    id: "PT-4390",
    mrn: "MRN-2026-4390",
    name: "James K. Thorne",
    age: 47,
    gender: "Male",
    admissionDate: "2026-11-10",
    status: "Observation",
    riskLevel: "Moderate",
    primaryCondition: "Suspected Tuberculosis",
    scansCount: 2,
    referringDoctor: "Dr. Marcus Chen, MD",
    history: "Night sweats, hemoptysis streaks, unintentional 7kg weight loss over 2 months. Mantoux positive.",
    lastScanDate: "2026-11-13 16:45"
  },
  {
    id: "PT-6102",
    mrn: "MRN-2026-6102",
    name: "Amina Yusuf",
    age: 26,
    gender: "Female",
    admissionDate: "2026-11-15",
    status: "Emergency",
    riskLevel: "High",
    primaryCondition: "Spontaneous Pneumothorax",
    scansCount: 2,
    referringDoctor: "Dr. Elena Rostova, MD",
    history: "Acute onset sharp pleuritic right-sided chest pain following physical exertion. Decreased breath sounds right apex.",
    lastScanDate: "2026-11-15 19:20"
  }
];

export const INITIAL_SCANS = [
  {
    id: "SCN-2026-0901",
    patientId: "PT-8942",
    patientName: "Eleanor Vance",
    timestamp: "2026-11-15 08:30:22",
    status: "Completed",
    image: SAMPLE_CHEST_XRAY_SVG,
    detectedDisease: "Pneumonia",
    severity: "High",
    confidence: 0.942,
    predictions: {
      pneumonia: 0.942,
      tuberculosis: 0.124,
      cardiomegaly: 0.285,
      pneumothorax: 0.041,
      pleuralEffusion: 0.638,
      atelectasis: 0.412,
      lungOpacity: 0.887,
      normal: 0.021
    },
    camCenter: { x: 30, y: 52 },
    findings: "Dense consolidation in the right lower lobe with prominent air bronchograms. Associated blunting of the right costophrenic angle indicating reactive effusion."
  },
  {
    id: "SCN-2026-0899",
    patientId: "PT-7719",
    patientName: "Arthur Pendelton",
    timestamp: "2026-11-15 14:15:00",
    status: "Flagged",
    image: SAMPLE_CHEST_XRAY_SVG,
    detectedDisease: "Cardiomegaly",
    severity: "High",
    confidence: 0.915,
    predictions: {
      pneumonia: 0.312,
      tuberculosis: 0.082,
      cardiomegaly: 0.915,
      pneumothorax: 0.019,
      pleuralEffusion: 0.784,
      atelectasis: 0.354,
      lungOpacity: 0.521,
      normal: 0.035
    },
    camCenter: { x: 55, y: 65 },
    findings: "Significant cardiomegaly with CTR estimated at 0.62. Bilateral basilar opacities compatible with vascular congestion and bilateral pleural effusions."
  },
  {
    id: "SCN-2026-0895",
    patientId: "PT-5521",
    patientName: "Sophia Rodriguez",
    timestamp: "2026-11-15 11:00:15",
    status: "Completed",
    image: SAMPLE_NORMAL_XRAY_SVG,
    detectedDisease: "Normal",
    severity: "Normal",
    confidence: 0.984,
    predictions: {
      pneumonia: 0.012,
      tuberculosis: 0.008,
      cardiomegaly: 0.021,
      pneumothorax: 0.005,
      pleuralEffusion: 0.015,
      atelectasis: 0.018,
      lungOpacity: 0.022,
      normal: 0.984
    },
    camCenter: { x: 50, y: 50 },
    findings: "The lungs are clear without focal consolidation, pneumothorax, or pleural effusion. The cardiomediastinal silhouette is normal."
  },
  {
    id: "SCN-2026-0888",
    patientId: "PT-4390",
    patientName: "James K. Thorne",
    timestamp: "2026-11-13 16:45:10",
    status: "Pending Review",
    image: SAMPLE_CHEST_XRAY_SVG,
    detectedDisease: "Tuberculosis",
    severity: "High",
    confidence: 0.876,
    predictions: {
      pneumonia: 0.450,
      tuberculosis: 0.876,
      cardiomegaly: 0.110,
      pneumothorax: 0.065,
      pleuralEffusion: 0.340,
      atelectasis: 0.280,
      lungOpacity: 0.745,
      normal: 0.040
    },
    camCenter: { x: 32, y: 28 },
    findings: "Apical cavitation and nodular infiltrate observed in the right upper lobe. Highly suspicious for active Mycobacterium tuberculosis infection."
  },
  {
    id: "SCN-2026-0882",
    patientId: "PT-6102",
    patientName: "Amina Yusuf",
    timestamp: "2026-11-15 19:20:44",
    status: "Completed",
    image: SAMPLE_CHEST_XRAY_SVG,
    detectedDisease: "Pneumothorax",
    severity: "High",
    confidence: 0.931,
    predictions: {
      pneumonia: 0.080,
      tuberculosis: 0.030,
      cardiomegaly: 0.070,
      pneumothorax: 0.931,
      pleuralEffusion: 0.140,
      atelectasis: 0.620,
      lungOpacity: 0.110,
      normal: 0.025
    },
    camCenter: { x: 78, y: 35 },
    findings: "Visible visceral pleural line with absent peripheral lung markings in the right apical and lateral zones. Subtotal passive atelectasis of the right upper lobe."
  }
];

export const INITIAL_MODELS = [
  {
    id: "chexnet-densenet121",
    name: "CheXNet DenseNet-121 v2.4 (Active Production)",
    version: "2.4.1",
    status: "Active",
    inferenceTimeMs: 142,
    accuracy: 94.6,
    precision: 93.8,
    recall: 95.1,
    f1Score: 94.4,
    rocAuc: 0.978,
    epochsTrained: 50,
    parameters: "7.05 Million",
    lastEvaluated: "2026-11-15 03:00"
  },
  {
    id: "vit-base-patch16",
    name: "Vision Transformer ViT-B/16 Medical-Pretrained",
    version: "1.2.0",
    status: "Standby",
    inferenceTimeMs: 210,
    accuracy: 95.2,
    precision: 94.9,
    recall: 94.8,
    f1Score: 94.8,
    rocAuc: 0.983,
    epochsTrained: 60,
    parameters: "86.5 Million",
    lastEvaluated: "2026-11-14 22:30"
  },
  {
    id: "resnet50-chest-v3",
    name: "ResNet-50 DeepChest Ensemble",
    version: "3.0.1",
    status: "Experimental",
    inferenceTimeMs: 118,
    accuracy: 93.1,
    precision: 92.4,
    recall: 93.5,
    f1Score: 92.9,
    rocAuc: 0.965,
    epochsTrained: 40,
    parameters: "25.6 Million",
    lastEvaluated: "2026-11-12 18:10"
  }
];

export const INITIAL_USERS = [
  {
    id: "USR-001",
    name: "Dr. Marcus Chen",
    email: "marcus.chen@chestai.hospital.org",
    role: "Lead Radiologist",
    department: "Thoracic Imaging",
    status: "Active",
    license: "MD-CA-993812",
    scansReviewed: 1420,
    reportsApproved: 1390,
    lastActive: "Just now"
  },
  {
    id: "USR-002",
    name: "Dr. Sarah Al-Mansoor",
    email: "sarah.almansoor@chestai.hospital.org",
    role: "Senior Pulmonologist",
    department: "Pulmonary Medicine & ICU",
    status: "Active",
    license: "MD-NY-441290",
    scansReviewed: 876,
    reportsApproved: 852,
    lastActive: "12 mins ago"
  },
  {
    id: "USR-003",
    name: "Dr. Elena Rostova",
    email: "elena.rostova@chestai.hospital.org",
    role: "Emergency Radiologist",
    department: "Trauma & Acute Care",
    status: "Active",
    license: "MD-MA-710283",
    scansReviewed: 2130,
    reportsApproved: 2095,
    lastActive: "1 hour ago"
  },
  {
    id: "USR-004",
    name: "Alex Vance, MS",
    email: "alex.vance@chestai.research.edu",
    role: "AI Research Scientist",
    department: "Biomedical Machine Learning",
    status: "Active",
    license: "RS-88301",
    scansReviewed: 340,
    reportsApproved: 0,
    lastActive: "3 hours ago"
  },
  {
    id: "USR-005",
    name: "Jennifer Hayes",
    email: "jennifer.hayes@chestai.hospital.org",
    role: "PACS Administrator",
    department: "Health Informatics",
    status: "Active",
    license: "IT-ADMIN-04",
    scansReviewed: 0,
    reportsApproved: 0,
    lastActive: "Yesterday"
  }
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: "NOTIF-101",
    type: "urgent",
    category: "AI Alerts",
    title: "Critical Pneumothorax Detected",
    message: "Patient Amina Yusuf (PT-6102) has a high-probability tension pneumothorax (93.1%). Immediate clinical assessment recommended.",
    timestamp: "10 mins ago",
    read: false,
    link: "/explainable-ai"
  },
  {
    id: "NOTIF-102",
    type: "success",
    category: "Scans",
    title: "Analysis Completed",
    message: "Chest radiograph SCN-2026-0901 for Eleanor Vance finished multi-label inference in 142ms.",
    timestamp: "45 mins ago",
    read: false,
    link: "/detection"
  },
  {
    id: "NOTIF-103",
    type: "info",
    category: "System",
    title: "Nightly Model Evaluation Finished",
    message: "Validation benchmark against NIH ChestX-ray14 test split yielded 94.6% accuracy (ROC-AUC 0.978).",
    timestamp: "4 hours ago",
    read: true,
    link: "/model-monitoring"
  },
  {
    id: "NOTIF-104",
    type: "warning",
    category: "Security",
    title: "Audit Log Threshold Alert",
    message: "External IP 192.168.1.105 attempted 3 failed authorization queries on the FHIR API bridge.",
    timestamp: "7 hours ago",
    read: true,
    link: "/security"
  }
];

export const INITIAL_DATASETS = [
  {
    id: "ds-nih-chestxray14",
    name: "NIH ChestX-ray14 Curated v2",
    samples: 112120,
    classes: 14,
    size: "42.8 GB",
    split: "70% Train / 15% Val / 15% Test",
    status: "Ready",
    duplicatesRemoved: 142,
    missingCleaned: 18,
    lastUpdated: "2026-10-20"
  },
  {
    id: "ds-chexpert-official",
    name: "Stanford CheXpert v1.0 Multi-View",
    samples: 224316,
    classes: 14,
    size: "98.2 GB",
    split: "80% Train / 10% Val / 10% Test",
    status: "Ready",
    duplicatesRemoved: 310,
    missingCleaned: 45,
    lastUpdated: "2026-11-01"
  },
  {
    id: "ds-rsna-pneumonia",
    name: "RSNA Pneumonia Detection Challenge",
    samples: 26684,
    classes: 3,
    size: "12.4 GB",
    split: "75% Train / 15% Val / 10% Test",
    status: "Ready",
    duplicatesRemoved: 64,
    missingCleaned: 6,
    lastUpdated: "2026-11-10"
  }
];
