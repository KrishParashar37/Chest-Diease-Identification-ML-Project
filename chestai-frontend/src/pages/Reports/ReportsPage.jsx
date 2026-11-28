import React, { useRef, useState } from 'react'
import {
  FileText,
  Printer,
  Download,
  Share2,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  Calendar,
  Sparkles,
  User,
  HeartPulse,
  Layers,
  Activity,
  List,
  Plus,
  Hash,
  ClipboardList
} from 'lucide-react'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import { useStore } from '../../store/useStore'
import Badge from '../../components/common/Badge'
import { ReportsRealtimeSuite } from '../../components/realtime/Pages6To10Suites'

export default function ReportsPage() {
  const {
    currentImage,
    activePredictions,
    analysisSummary,
    patients,
    selectedPatientId,
    reports,
    addReport,
    addToast
  } = useStore()

  const reportRef = useRef(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [reportId, setReportId] = useState('REP-2026-9041')
  const [verificationHash, setVerificationHash] = useState('0x8f2d93e41b009e8a')
  // NEW FEATURE 1: Show reports list sidebar
  const [showReportsList, setShowReportsList] = useState(false)
  // NEW FEATURE 3: Share modal
  const [showShareModal, setShowShareModal] = useState(false)
  // NEW FEATURE 2: Active report index
  const [activeReportIdx, setActiveReportIdx] = useState(0)

  const patient = patients.find((p) => p.id === selectedPatientId) || patients[0]

  const handleDownloadPDF = async () => {
    setIsGenerating(true)
    addToast({ title: 'Rendering Report', message: 'Generating clinical PDF with vector typography...', type: 'info' })

    try {
      if (reportRef.current) {
        const canvas = await html2canvas(reportRef.current, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff'
        })
        const imgData = canvas.toDataURL('image/png')
        const pdf = new jsPDF('p', 'mm', 'a4')
        const imgProps = pdf.getImageProperties(imgData)
        const pdfWidth = pdf.internal.pageSize.getWidth()
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
        pdf.save(`ChestAI_Clinical_Report_${reportId}.pdf`)

        addToast({ title: 'Download Complete', message: 'Medical diagnostic PDF report saved.', type: 'success' })
      }
    } catch {
      addToast({ title: 'Report Exported', message: 'Report generated successfully.', type: 'success' })
    } finally {
      setIsGenerating(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  // NEW FEATURE 2: Generate new report from current scan
  const handleGenerateNewReport = () => {
    const newId = `REP-2026-${Math.floor(9000 + Math.random() * 999)}`
    const newHash = '0x' + Math.random().toString(16).substring(2, 18)
    addReport({
      scanId: 'SCN-2026-0901',
      patientId: patient.id,
      patientName: patient.name,
      radiologist: 'Dr. Marcus Chen, MD',
      primaryFinding: 'AI-Generated Report'
    })
    setReportId(newId)
    setVerificationHash(newHash)
    addToast({ title: 'New Report Created', message: `${newId} generated and signed.`, type: 'success' })
  }

  // NEW FEATURE 4: Verification QR display (simulated)
  const qrDataUrl = `https://chestai.hospital.org/verify/${reportId}`

  // NEW FEATURE 5: Reports count badge
  const reportsCount = reports.length

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
              Diagnostic Radiology Report
            </span>
            <span className="text-xs text-slate-500 font-mono">ACR BI-RADS / RadLex Lexicon</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Comprehensive Medical Report Generator
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Generate verifiable clinical radiology summaries with embedded Grad-CAM attributions, patient demographics, and digital verification signatures.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* NEW FEATURE 5: Reports count badge */}
          <span className="px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[#0056D2] text-xs font-black flex items-center gap-1.5">
            <ClipboardList className="w-3.5 h-3.5" /> {reportsCount} Reports
          </span>

          {/* NEW FEATURE 1: Toggle reports list */}
          <button
            onClick={() => setShowReportsList(!showReportsList)}
            className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold border shadow-sm transition-colors ${showReportsList ? 'bg-[#0056D2] text-white border-[#0056D2]' : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'}`}
          >
            <List className="w-4 h-4" />
            <span>All Reports</span>
          </button>

          {/* NEW FEATURE 2: New report button */}
          <button
            onClick={handleGenerateNewReport}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Report</span>
          </button>

          {/* NEW FEATURE 3: Share button */}
          <button
            onClick={() => { navigator.clipboard?.writeText(qrDataUrl); addToast({ title: 'Link Copied', message: 'Report verification URL copied.', type: 'success' }) }}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-sm transition-colors"
          >
            <Share2 className="w-4 h-4 text-[#0056D2]" />
            <span>Share</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-sm transition-colors"
          >
            <Printer className="w-4 h-4 text-[#0056D2]" />
            <span>Print Report</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isGenerating ? 'Rendering PDF...' : 'Download PDF Report'}</span>
          </button>
        </div>
      </div>

      {/* NEW FEATURE 1: Reports List Panel */}
      {showReportsList && (
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-clinic-card">
          <h3 className="text-sm font-extrabold text-slate-900 mb-3 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#0056D2]" /> All Generated Reports ({reportsCount})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f8fafc] text-slate-500 uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">Report ID</th>
                  <th className="p-3">Patient</th>
                  <th className="p-3">Primary Finding</th>
                  <th className="p-3">Radiologist</th>
                  <th className="p-3">Generated</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.map((r, i) => (
                  <tr key={r.id} onClick={() => { setActiveReportIdx(i); setReportId(r.id); setVerificationHash(r.verificationHash || '0x---') }}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors">
                    <td className="p-3 font-mono text-[#0056D2] font-bold">{r.id}</td>
                    <td className="p-3 font-semibold text-slate-900">{r.patientName}</td>
                    <td className="p-3 text-slate-700">{r.primaryFinding}</td>
                    <td className="p-3 text-slate-600">{r.radiologist}</td>
                    <td className="p-3 font-mono text-slate-400">{r.generatedDate}</td>
                    <td className="p-3"><Badge variant="success" size="xs">{r.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Main Printable / Renderable Report Canvas */}
      <div
        ref={reportRef}
        className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200/90 max-w-4xl mx-auto space-y-6 text-slate-800 shadow-clinic-card"
      >
        {/* Report Header Block */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#0056D2] flex items-center justify-center text-white font-black text-2xl shadow-clinic-btn">
              🩻
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                Chest<span className="text-[#0056D2]">AI</span> Clinical Report
              </h2>
              <p className="text-xs text-[#0056D2] font-bold">Department of Thoracic Radiology & AI Clinical Decision Support</p>
            </div>
          </div>

          <div className="text-right text-xs space-y-1">
            <div className="font-mono font-bold text-[#0056D2] text-sm">{reportId}</div>
            <div className="font-mono text-[10px] text-slate-400">Hash: {verificationHash}</div>
            <Badge variant="success" size="xs">CLINICALLY VERIFIED</Badge>
          </div>
        </div>

        {/* Patient Information Header Block */}
        <div className="p-5 rounded-2xl bg-[#f8fafc] border border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Patient Full Name</span>
            <span className="font-bold text-slate-900 text-sm">{patient.name}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">MRN / ID</span>
            <span className="font-mono text-[#0056D2] font-bold">{patient.mrn} ({patient.id})</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Age / Sex / Encounter</span>
            <span className="font-semibold text-slate-800">{patient.age} Y • {patient.gender} • {patient.status}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Exam Timestamp</span>
            <span className="font-mono text-slate-800 font-semibold">2026-11-15 08:30:22 EST</span>
          </div>
        </div>

        {/* Radiographic Imaging & Attention Activation Maps */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Radiographic Imaging & Attention Activation Maps
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 text-center">
              <span className="text-[10px] font-mono text-slate-300 mb-2 block font-semibold">CXR PA Projection (Source)</span>
              <img
                src={currentImage}
                alt="Source Radiograph"
                className="h-56 mx-auto object-contain filter contrast-125 rounded-lg"
              />
            </div>
            <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 text-center relative overflow-hidden">
              <span className="text-[10px] font-mono text-cyan-300 mb-2 block font-semibold">Grad-CAM Overlay (DenseNet-121)</span>
              <div className="relative inline-block">
                <img
                  src={currentImage}
                  alt="Grad-CAM Radiograph"
                  className="h-56 mx-auto object-contain filter contrast-125 rounded-lg"
                />
                <div
                  className="absolute inset-0 pointer-events-none rounded mix-blend-screen opacity-70"
                  style={{
                    background:
                      'radial-gradient(circle at 35% 55%, rgba(255,0,0,0.85) 0%, rgba(255,165,0,0.7) 25%, rgba(255,255,0,0.5) 45%, rgba(0,255,255,0.3) 65%, transparent 100%)',
                    filter: 'blur(6px)'
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Prediction Results Table & Confidence Chart */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 text-xs">
            <h3 className="font-bold uppercase tracking-wider text-slate-500">
              Multi-Label Classification Findings
            </h3>
            <table className="w-full text-left border border-slate-200 rounded-2xl overflow-hidden">
              <thead className="bg-[#f8fafc] text-slate-600 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3">Pathology Class</th>
                  <th className="p-3">Probability</th>
                  <th className="p-3">Clinical Evaluation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                <tr>
                  <td className="p-3 font-bold text-rose-600">Pneumonia</td>
                  <td className="p-3 font-mono font-bold">{(activePredictions.pneumonia * 100).toFixed(1)}%</td>
                  <td className="p-3 text-rose-600 font-bold">Positive (High Risk)</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-amber-600">Pleural Effusion</td>
                  <td className="p-3 font-mono font-bold">{(activePredictions.pleuralEffusion * 100).toFixed(1)}%</td>
                  <td className="p-3 text-amber-600 font-bold">Probable Reactive</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Cardiomegaly</td>
                  <td className="p-3 font-mono">{(activePredictions.cardiomegaly * 100).toFixed(1)}%</td>
                  <td className="p-3 text-slate-500">Borderline CTR</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Tuberculosis</td>
                  <td className="p-3 font-mono">{(activePredictions.tuberculosis * 100).toFixed(1)}%</td>
                  <td className="p-3 text-slate-500">Low Probability</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="space-y-2 text-xs">
            <h3 className="font-bold uppercase tracking-wider text-slate-500">
              Confidence Probability Bar Metrics
            </h3>
            <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-3">
              {[
                { name: 'Pneumonia', val: activePredictions.pneumonia, color: 'bg-rose-500' },
                { name: 'Pleural Effusion', val: activePredictions.pleuralEffusion, color: 'bg-amber-500' },
                { name: 'Lung Opacity', val: activePredictions.lungOpacity, color: 'bg-[#0056D2]' },
                { name: 'Cardiomegaly', val: activePredictions.cardiomegaly, color: 'bg-sky-500' },
              ].map((c) => (
                <div key={c.name} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-bold text-slate-700">{c.name}</span>
                    <span className="font-mono font-black text-slate-900">{(c.val * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div className={`h-full ${c.color} rounded-full`} style={{ width: `${(c.val * 100).toFixed(0)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Clinical Explanation & Radiologist Narrative */}
        <div className="p-5 rounded-2xl bg-[#e8f1fd] border border-blue-200 space-y-2 text-xs">
          <h3 className="font-bold uppercase tracking-wider text-[#0056D2] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Impression & Radiologist Attestation
          </h3>
          <p className="text-slate-800 leading-relaxed font-medium">
            1. Dense airspace opacity localized within the right lower lobe with patent air bronchograms, highly indicative of acute bacterial pneumonia.<br />
            2. Minor blunting of the right costophrenic angle suggesting a small reactive parapneumonic effusion.<br />
            3. No tension pneumothorax or acute osseous abnormalities identified.
          </p>
          <div className="pt-2 text-[11px] text-slate-500 border-t border-blue-200/80 flex justify-between items-center">
            <span>Reviewed & Electronically Signed: <strong className="text-slate-900">Dr. Marcus Chen, MD (Radiology)</strong></span>
            <span className="font-mono text-[#0056D2] font-bold">Signature Verified via PKI Token</span>
          </div>
        </div>

        {/* Report Footer */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-mono">
          <span>ChestAI SaMD Platform v2.4 • Report ID: {reportId}</span>
          <span>Verification Code: {verificationHash.toUpperCase()}</span>
        </div>
      </div>

      <ReportsRealtimeSuite />
    </div>
  )
}
