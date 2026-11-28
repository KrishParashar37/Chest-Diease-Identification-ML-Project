import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UploadCloud, CheckCircle, FileText, Image as ImageIcon, Sparkles } from 'lucide-react'
import Modal from '../common/Modal'
import { useStore } from '../../store/useStore'
import { SAMPLE_CHEST_XRAY_SVG } from '../../utils/mockData'

export default function QuickUploadModal() {
  const { quickUploadOpen, setQuickUploadOpen, setCurrentImage, addToast, runAnalysis } = useStore()
  const [dragOver, setDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const navigate = useNavigate()

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0])
    }
  }

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0])
    }
  }

  const processFile = (file) => {
    setSelectedFile({
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      type: file.type || 'image/jpeg'
    })

    const reader = new FileReader()
    reader.onload = (event) => {
      setCurrentImage(event.target.result, {
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
        format: file.name.endsWith('.dcm') ? 'DICOM (Rendered)' : file.type.toUpperCase()
      })
    }
    reader.readAsDataURL(file)
  }

  const handleRunAnalysis = async () => {
    setIsProcessing(true)
    setQuickUploadOpen(false)
    navigate('/detection')
    await runAnalysis()
    setIsProcessing(false)
  }

  const loadSample = () => {
    setSelectedFile({
      name: 'Sample_Lobar_Pneumonia_PA.jpg',
      size: '2.84 MB',
      type: 'image/jpeg'
    })
    setCurrentImage(SAMPLE_CHEST_XRAY_SVG, {
      name: 'Sample_Lobar_Pneumonia_PA.jpg',
      size: '2.84 MB',
      format: 'JPEG'
    })
    addToast({ title: 'Sample Loaded', message: 'Demo chest radiograph ready for analysis.', type: 'info' })
  }

  return (
    <Modal
      isOpen={quickUploadOpen}
      onClose={() => setQuickUploadOpen(false)}
      title="Quick X-ray Ingestion & AI Evaluation"
      subtitle="Accepts standard DICOM (.dcm), high-res JPEG, and PNG radiographs"
      maxWidth="max-w-xl"
    >
      <div className="space-y-4 text-slate-800">
        {/* Dropzone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all cursor-pointer ${
            dragOver
              ? 'border-[#0056D2] bg-blue-50/60 shadow-md'
              : 'border-blue-200 bg-[#f8fafc] hover:border-[#0056D2] hover:bg-blue-50/30'
          }`}
          onClick={() => document.getElementById('quick-file-input')?.click()}
        >
          <input
            id="quick-file-input"
            type="file"
            className="hidden"
            accept="image/png,image/jpeg,image/jpg,.dcm"
            onChange={handleFileChange}
          />
          <div className="w-16 h-16 rounded-2xl bg-[#e8f1fd] text-[#0056D2] flex items-center justify-center mx-auto mb-3 shadow-sm">
            <UploadCloud className="w-8 h-8" />
          </div>
          <p className="text-sm font-bold text-slate-900">
            Drag & drop chest radiograph here, or <span className="text-[#0056D2] underline">browse</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">Supports JPG, PNG, DICOM up to 50MB</p>
        </div>

        {/* Selected file preview pill or sample button */}
        {selectedFile ? (
          <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f0f6ff] border border-blue-200">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-white text-[#0056D2] border border-blue-100 shadow-sm">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-slate-900 truncate max-w-xs">{selectedFile.name}</p>
                <p className="text-[10px] text-slate-500 font-mono">{selectedFile.size} • {selectedFile.type}</p>
              </div>
            </div>
            <span className="text-emerald-600 text-xs font-bold flex items-center gap-1">
              <CheckCircle className="w-4 h-4" /> Ready
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between text-xs text-slate-500 p-2">
            <span>No file chosen yet</span>
            <button
              onClick={(e) => { e.stopPropagation(); loadSample() }}
              className="text-[#0056D2] hover:underline font-bold flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" /> Use clinical sample radiograph
            </button>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            onClick={() => setQuickUploadOpen(false)}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            Cancel
          </button>
          <button
            disabled={!selectedFile || isProcessing}
            onClick={handleRunAnalysis}
            className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-white rounded-full bg-[#0056D2] hover:bg-[#0046b0] disabled:opacity-50 disabled:cursor-not-allowed shadow-clinic-btn transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>Launch Deep Learning Analysis</span>
          </button>
        </div>
      </div>
    </Modal>
  )
}
