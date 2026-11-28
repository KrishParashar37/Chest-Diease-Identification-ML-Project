// Clinical Knowledge Base for Retrieval-Augmented Generation (RAG)

export const RAG_DOCUMENTS = [
  {
    id: "doc-pneumonia-acr",
    title: "ACR Appropriateness Criteria - Acute Respiratory Illness (Pneumonia)",
    category: "Clinical Guidelines",
    source: "American College of Radiology (ACR)",
    content: "Pneumonia on chest radiograph typically manifests as focal airspace consolidation, ground-glass opacity, or reticulonodular opacities. Air bronchograms within an area of homogeneous opacity are diagnostic for alveolar filling disease. Lobar consolidation frequently involves the right lower lobe or right middle lobe. Reactive parapneumonic pleural effusions occur in 40-57% of bacterial pneumonia cases."
  },
  {
    id: "doc-cardiomegaly-ctr",
    title: "Cardiothoracic Ratio (CTR) Diagnostic Standards",
    category: "Radiology Criteria",
    source: "Fleischner Society Guidelines",
    content: "On an upright Posteroanterior (PA) chest radiograph taken at full inspiration, Cardiomegaly is defined as a maximum transverse cardiac diameter exceeding 50% (CTR > 0.50) of the maximum internal thoracic diameter. Elevated CTR correlates with left ventricular hypertrophy, dilated cardiomyopathy, and pericardial effusion. Anteroposterior (AP) portable views can artificially exaggerate cardiac silhouette size by 15-20%."
  },
  {
    id: "doc-pneumothorax-urgency",
    title: "Tension & Spontaneous Pneumothorax Urgent Triage Protocol",
    category: "Emergency Triage",
    source: "British Thoracic Society (BTS)",
    content: "Pneumothorax is identified by a thin, sharp white visceral pleural line with absent peripheral pulmonary markings. In Tension Pneumothorax, marked mediastinal shift away from the affected side, flattening of the ipsilateral hemidiaphragm, and vascular compression represent an acute medical emergency requiring immediate needle decompression or chest tube thoracostomy."
  },
  {
    id: "doc-pleural-effusion",
    title: "Pleural Effusion Volumetric & Positional Markers",
    category: "Pathology Detection",
    source: "Thoracic Imaging Reference Manual",
    content: "Blunting of the posterior costophrenic angle on a lateral radiograph occurs with ~50-75 mL of fluid, whereas 175-200 mL is required to cause visible lateral costophrenic angle blunting on an upright PA projection. Massive pleural effusions cause complete opacification of the hemithorax with contralateral mediastinal shift."
  },
  {
    id: "doc-gradcam-interpretability",
    title: "Grad-CAM Mathematical Attribution in DenseNet-121",
    category: "AI Interpretability",
    source: "Selvaraju et al. / CheXNet Technical Whitepaper",
    content: "Grad-CAM computes the gradient of the class score score y^c with respect to feature activation maps A^k of the final convolutional layer (denseblock4.denselayer16.conv2). Global average pooling of gradients yields neuron importance weights alpha_k^c. A ReLU activation is applied to the linear combination to highlight positive attributions that support the target pathology class."
  },
  {
    id: "doc-model-telemetry",
    title: "CheXNet DenseNet-121 Production Model Specs",
    category: "Model Telemetry",
    source: "ChestAI Model Registry v2.4.1",
    content: "CheXNet uses a 121-layer Dense Convolutional Network pretrained on ImageNet and fine-tuned on NIH ChestX-ray14 (112,120 radiographs) with binary cross-entropy loss. Achieves 94.6% validation accuracy and 0.978 ROC-AUC on internal hospital validation splits. Average inference latency on NVIDIA A100 Tensor Core GPU is 142ms."
  }
];

export function retrieveRagContext(query, activePatient, activeScan) {
  const queryLower = query.toLowerCase();
  const matchedDocs = [];

  // Match clinical documents
  for (const doc of RAG_DOCUMENTS) {
    const titleMatch = doc.title.toLowerCase().split(' ').some(w => w.length > 3 && queryLower.includes(w));
    const contentMatch = doc.content.toLowerCase().split(' ').some(w => w.length > 4 && queryLower.includes(w));
    if (titleMatch || contentMatch) {
      matchedDocs.push(doc);
    }
  }

  // Synthesize intelligent clinical response
  let answer = "";
  let citations = matchedDocs.map(d => d.source);

  if (queryLower.includes("pneumonia") || queryLower.includes("eleanor") || queryLower.includes("0901")) {
    answer = `Based on the active radiograph (SCN-2026-0901) for Eleanor Vance (MRN-2026-8942), CheXNet detected a 94.2% probability of Lobar Pneumonia. The Grad-CAM heatmap reveals high focal activation localized in the right lower hemithorax, correlating with dense alveolar consolidation, patent air bronchograms, and reactive blunting of the right costophrenic angle (ACR criteria).`;
    citations.push("Patient Record PT-8942", "ACR Appropriateness Criteria");
  } else if (queryLower.includes("cardiomegaly") || queryLower.includes("ctr") || queryLower.includes("heart")) {
    answer = `Cardiomegaly is diagnosed when the Cardiothoracic Ratio (CTR) exceeds 0.50 on an erect PA radiograph. For patient Arthur Pendelton (PT-7719), the estimated CTR is 0.62 with 91.5% AI confidence, associated with bilateral congestive pleural effusion and vascular engorgement.`;
    citations.push("Fleischner Society Guidelines", "Patient Record PT-7719");
  } else if (queryLower.includes("pneumothorax") || queryLower.includes("tension") || queryLower.includes("amina")) {
    answer = `Pneumothorax is identified by a visible visceral pleural line and the total absence of peripheral lung parenchyma markings. For Amina Yusuf (PT-6102), the model identified a critical apical pneumothorax (93.1% probability). As per BTS emergency guidelines, tension status requires immediate clinical bedside evaluation.`;
    citations.push("British Thoracic Society (BTS)", "Patient Record PT-6102");
  } else if (queryLower.includes("grad-cam") || queryLower.includes("heatmap") || queryLower.includes("explain")) {
    answer = `Grad-CAM (Gradient-weighted Class Activation Mapping) extracts gradients from the final convolutional layer (denseblock4.denselayer16.conv2). It projects spatial activation weights back onto the original 2048x2048 radiograph matrix, allowing clinicians to visually verify whether neural weights focus on actual parenchymal lesions rather than radiographic artifacts.`;
    citations.push("CheXNet Technical Whitepaper", "Selvaraju et al.");
  } else if (queryLower.includes("accuracy") || queryLower.includes("model") || queryLower.includes("metric") || queryLower.includes("a100")) {
    answer = `The active model is CheXNet DenseNet-121 v2.4.1 running on NVIDIA A100 Tensor Core GPUs. Benchmark metrics: 94.6% Accuracy, 93.8% Precision, 95.1% Sensitivity/Recall, and 0.978 ROC-AUC score across 14 thoracic disease categories. Average inference latency is 142 ms.`;
    citations.push("ChestAI Model Registry v2.4.1", "CI/CD Test Split");
  } else {
    answer = `Based on retrieved clinical protocols and hospital records: ChestAI actively monitors 8 thoracic pathologies (Pneumonia, TB, Cardiomegaly, Pneumothorax, Pleural Effusion, Atelectasis, Lung Opacity, and Normal scans). All AI outputs provide calibrated probability metrics and Grad-CAM spatial localization for radiologist review.`;
    citations.push("ChestAI Clinical Knowledge Base");
  }

  // Deduplicate citations
  citations = Array.from(new Set(citations));

  return {
    answer,
    citations,
    retrievedDocs: matchedDocs.slice(0, 2)
  };
}
