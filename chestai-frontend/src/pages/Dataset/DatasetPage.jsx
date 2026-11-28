import React, { useState } from 'react'
import {
  Database,
  UploadCloud,
  Search,
  Filter,
  Download,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  Sliders,
  Tag,
  FileCheck,
  FileArchive
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { useStore } from '../../store/useStore'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import { SAMPLE_CHEST_XRAY_SVG, SAMPLE_NORMAL_XRAY_SVG } from '../../utils/mockData'
import { DatasetRealtimeSuite } from '../../components/realtime/Pages6To10Suites'

const CLASS_DISTRIBUTION = [
  { name: 'Pneumonia', count: 32400 },
  { name: 'Effusion', count: 28500 },
  { name: 'Infiltration', count: 24100 },
  { name: 'Cardiomegaly', count: 18200 },
  { name: 'Atelectasis', count: 15400 },
  { name: 'Tuberculosis', count: 8900 },
  { name: 'Normal (Clear)', count: 68000 },
]

export default function DatasetPage() {
  const { datasets, addDataset, addToast } = useStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDatasetId, setSelectedDatasetId] = useState(datasets[0]?.id || 'ds-nih-chestxray14')
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [splitRatio, setSplitRatio] = useState({ train: 80, val: 10, test: 10 })

  const [datasetForm, setDatasetForm] = useState({
    name: '',
    samples: 15000,
    classes: 14,
    size: '18.4 GB',
    versionTag: 'v1.0-clinical'
  })

  const handleCreateDataset = (e) => {
    e.preventDefault()
    if (!datasetForm.name) return
    addDataset({
      name: datasetForm.name,
      samples: parseInt(datasetForm.samples),
      classes: parseInt(datasetForm.classes),
      size: datasetForm.size,
      split: `${splitRatio.train}% Train / ${splitRatio.val}% Val / ${splitRatio.test}% Test`
    })
    setIsUploadModalOpen(false)
  }

  const handleDetectMissing = () => {
    addToast({
      title: 'Integrity Scan Completed',
      message: 'Scanned 112,120 archive headers: 0 broken file descriptors found.',
      type: 'success'
    })
  }

  const handleDetectDuplicates = () => {
    addToast({
      title: 'Perceptual Hash Duplicate Audit',
      message: 'Found 142 exact pixel duplicates across cohorts; flagged for removal.',
      type: 'info'
    })
  }

  const handleExportManifest = (format) => {
    addToast({
      title: 'Manifest Exported',
      message: `Ground truth annotations compiled in ${format.toUpperCase()} format.`,
      type: 'success'
    })
  }

  const filteredDatasets = datasets.filter((d) =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const activeDataset = datasets.find((d) => d.id === selectedDatasetId) || datasets[0]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
              Training Corpora & Benchmarks
            </span>
            <span className="text-xs text-slate-500 font-mono">DICOM / PNG Ground Truth Vault</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Dataset Management & Curation Center
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Ingest, audit, split, and version large-scale chest radiography datasets for model pretraining and validation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExportManifest('coco')}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-sm transition-colors"
          >
            <Download className="w-4 h-4 text-[#0056D2]" />
            <span>Export COCO JSON</span>
          </button>
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload New Dataset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Datasets List */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-[#0056D2]" />
              Registered Datasets ({datasets.length})
            </h2>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search datasets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f8fafc] text-xs text-slate-800 pl-10 pr-3 py-2.5 rounded-full border border-slate-200 focus:outline-none focus:border-[#0056D2]"
            />
          </div>

          <div className="space-y-2">
            {filteredDatasets.map((ds) => {
              const isSelected = ds.id === selectedDatasetId
              return (
                <div
                  key={ds.id}
                  onClick={() => setSelectedDatasetId(ds.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-blue-50/70 border-[#0056D2] shadow-sm'
                      : 'bg-[#f8fafc] border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-900 text-xs">{ds.name}</span>
                    <Badge variant="success" size="xs">{ds.status}</Badge>
                  </div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-500 font-medium">
                    <span>{ds.samples.toLocaleString()} scans</span>
                    <span>{ds.size}</span>
                  </div>
                  <div className="text-[10px] text-[#0056D2] font-mono font-bold mt-1">{ds.split}</div>
                </div>
              )
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <span className="text-[11px] uppercase font-bold text-slate-500 block">
              Data Cleaning & Integrity Tools:
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={handleDetectMissing}
                className="p-2.5 rounded-xl bg-[#f8fafc] border border-slate-200 hover:border-[#0056D2] hover:bg-blue-50/50 text-slate-700 font-bold text-left transition-all"
              >
                Scan Corrupted
              </button>
              <button
                onClick={handleDetectDuplicates}
                className="p-2.5 rounded-xl bg-[#f8fafc] border border-slate-200 hover:border-[#0056D2] hover:bg-blue-50/50 text-slate-700 font-bold text-left transition-all"
              >
                Detect Duplicates
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Active Dataset & Preview Gallery */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-black text-slate-900">{activeDataset.name}</h2>
                  <Badge variant="primary">v2.1 Curated</Badge>
                </div>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  Total Samples: {activeDataset.samples.toLocaleString()} • Classes: {activeDataset.classes}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-200 text-xs">
                <span className="font-bold text-slate-700 block mb-0.5">Split Partition:</span>
                <span className="font-mono text-[#0056D2] font-black">
                  {splitRatio.train}% Train / {splitRatio.val}% Val / {splitRatio.test}% Test
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Class Prevalence & Imbalance Distribution
              </h3>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={CLASS_DISTRIBUTION} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '16px', fontSize: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
                    <Bar dataKey="count" fill="#0056D2" radius={[6, 6, 0, 0]} name="Samples Count" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Dataset preview gallery */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#0056D2]" />
                Dataset Sample Preview Gallery (Ground Truth Labels)
              </h3>
              <span className="text-xs text-slate-500 font-mono">Randomly Sampled Validation CXRs</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Bacterial Pneumonia', img: SAMPLE_CHEST_XRAY_SVG, patient: 'NIH-000281' },
                { label: 'Normal Clear CXR', img: SAMPLE_NORMAL_XRAY_SVG, patient: 'NIH-000412' },
                { label: 'Pleural Effusion', img: SAMPLE_CHEST_XRAY_SVG, patient: 'NIH-000941' },
                { label: 'Cardiomegaly', img: SAMPLE_CHEST_XRAY_SVG, patient: 'NIH-001044' },
              ].map((sample, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-200 text-center space-y-2">
                  <div className="h-28 bg-black rounded-xl overflow-hidden flex items-center justify-center p-1 shadow-inner">
                    <img src={sample.img} alt={sample.label} className="max-h-full max-w-full object-contain filter contrast-125" />
                  </div>
                  <div className="text-left">
                    <span className="font-mono text-[10px] text-slate-400 block">{sample.patient}</span>
                    <span className="font-bold text-slate-900 text-[11px] truncate block">{sample.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Dataset Upload Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload & Ingest New Training Dataset"
        subtitle="Accepts ZIP archives containing PNG/DICOM images and CSV ground truth manifests"
      >
        <form onSubmit={handleCreateDataset} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-bold mb-1">Dataset Name</label>
            <input
              type="text"
              required
              placeholder="e.g. PadChest Thoracic Radiography v1.0"
              value={datasetForm.name}
              onChange={(e) => setDatasetForm({ ...datasetForm, name: e.target.value })}
              className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Image Count</label>
              <input
                type="number"
                value={datasetForm.samples}
                onChange={(e) => setDatasetForm({ ...datasetForm, samples: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Estimated Archive Size</label>
              <input
                type="text"
                value={datasetForm.size}
                onChange={(e) => setDatasetForm({ ...datasetForm, size: e.target.value })}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(false)}
              className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold"
            >
              Start Ingestion Pipeline
            </button>
          </div>
        </form>
      </Modal>

      <DatasetRealtimeSuite />
    </div>
  )
}
