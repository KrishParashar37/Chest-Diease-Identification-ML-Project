import React, { useState } from 'react'
import {
  PlayCircle,
  PauseCircle,
  RotateCcw,
  Sliders,
  Database,
  Cpu,
  TrendingDown,
  Activity,
  Save,
  Download,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Layers
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import { useStore } from '../../store/useStore'
import Badge from '../../components/common/Badge'
import { TrainingRealtimeSuite } from '../../components/realtime/Pages11To15Suites'

export default function TrainingPage() {
  const {
    datasets,
    trainingJobs,
    startTraining,
    isTraining,
    trainingMetricsHistory,
    addToast
  } = useStore()

  const [architecture, setArchitecture] = useState('DenseNet-121 (CheXNet)')
  const [selectedDataset, setSelectedDataset] = useState(datasets[0]?.name || 'NIH ChestX-ray14 Curated v2')
  const [epochs, setEpochs] = useState(50)
  const [batchSize, setBatchSize] = useState(32)
  const [learningRate, setLearningRate] = useState('1e-4')
  const [optimizer, setOptimizer] = useState('AdamW (Weight Decay: 1e-2)')

  const [currentEpoch, setCurrentEpoch] = useState(50)
  const [liveLossData, setLiveLossData] = useState(trainingMetricsHistory)

  const handleStartTraining = () => {
    startTraining({
      architecture,
      dataset: selectedDataset,
      epochs,
      batchSize,
      learningRate
    })
    setCurrentEpoch(1)

    let ep = 1
    const interval = setInterval(() => {
      ep += 1
      setCurrentEpoch(ep)
      if (ep >= epochs) {
        clearInterval(interval)
        addToast({
          title: 'Training Complete',
          message: `Epoch ${epochs}/${epochs} finished. Final Val AUC: 0.981`,
          type: 'success'
        })
      }
    }, 1500)
  }

  const handleSaveCheckpoint = (format) => {
    addToast({
      title: 'Weights Checkpoint Saved',
      message: `Model weights serialized and exported as ${format.toUpperCase()} archive.`,
      type: 'success'
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
              Distributed GPU Training Worker
            </span>
            <span className="text-xs text-slate-500 font-mono">PyTorch 2.4 / TorchVision CUDA</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Deep Neural Network Model Training Lab
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Configure hyperparameters, launch asynchronous training jobs on GPU clusters, and observe real-time loss convergence curves.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSaveCheckpoint('onnx')}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-sm transition-colors"
          >
            <Download className="w-4 h-4 text-[#0056D2]" />
            <span>Export ONNX</span>
          </button>
          <button
            onClick={() => handleSaveCheckpoint('pt')}
            className="flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save PyTorch Checkpoint (.pt)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Hyperparameters Configuration */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#0056D2]" />
            Hyperparameter Configuration
          </h2>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Model Architecture</label>
            <select
              value={architecture}
              onChange={(e) => setArchitecture(e.target.value)}
              className="w-full bg-[#f8fafc] text-xs text-[#0056D2] font-bold border border-slate-200 rounded-xl px-3 py-2"
            >
              <option value="DenseNet-121 (CheXNet)">DenseNet-121 (CheXNet - Recommended)</option>
              <option value="ResNet-50 DeepChest">ResNet-50 DeepChest</option>
              <option value="EfficientNet-B4 Medical">EfficientNet-B4 Medical</option>
              <option value="Vision Transformer ViT-B/16">Vision Transformer ViT-B/16</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Training Dataset</label>
            <select
              value={selectedDataset}
              onChange={(e) => setSelectedDataset(e.target.value)}
              className="w-full bg-[#f8fafc] text-xs text-slate-800 border border-slate-200 rounded-xl px-3 py-2 font-medium"
            >
              {datasets.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name} ({d.samples.toLocaleString()} CXRs)
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-bold text-slate-700">Training Epochs:</span>
              <span className="font-mono text-[#0056D2] font-black">{epochs} Epochs</span>
            </div>
            <div className="flex gap-1.5 mb-2">
              {[10, 25, 50, 100].map((ep) => (
                <button
                  key={ep}
                  type="button"
                  onClick={() => setEpochs(ep)}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    epochs === ep ? 'bg-[#0056D2] text-white shadow-sm' : 'bg-[#f8fafc] text-slate-600 border border-slate-200'
                  }`}
                >
                  {ep}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Batch Size</label>
            <select
              value={batchSize}
              onChange={(e) => setBatchSize(parseInt(e.target.value))}
              className="w-full bg-[#f8fafc] text-xs text-slate-800 border border-slate-200 rounded-xl px-3 py-2 font-medium"
            >
              <option value={8}>8 (Low VRAM)</option>
              <option value={16}>16 (Standard)</option>
              <option value={32}>32 (Optimal A100 Throughput)</option>
              <option value={64}>64 (Distributed Multi-GPU)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Optimizer & Learning Rate</label>
            <select
              value={optimizer}
              onChange={(e) => setOptimizer(e.target.value)}
              className="w-full bg-[#f8fafc] text-xs text-slate-800 border border-slate-200 rounded-xl px-3 py-2 mb-2 font-medium"
            >
              <option value="AdamW (Weight Decay: 1e-2)">AdamW (Weight Decay: 1e-2)</option>
              <option value="SGD with Momentum 0.9">SGD with Momentum 0.9</option>
              <option value="Cosine Annealing Decay">Cosine Annealing Decay</option>
            </select>

            <div className="flex items-center gap-2">
              <span className="text-slate-500 text-xs font-bold">LR:</span>
              <input
                type="text"
                value={learningRate}
                onChange={(e) => setLearningRate(e.target.value)}
                className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-[#0056D2] font-mono font-bold"
              />
            </div>
          </div>

          <button
            onClick={handleStartTraining}
            disabled={isTraining}
            className="w-full py-3 px-4 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <PlayCircle className="w-4 h-4" />
            <span>{isTraining ? `Training Epoch ${currentEpoch}/${epochs}...` : 'Start GPU Training Job'}</span>
          </button>
        </div>

        {/* Right Column: Live Curves & Validation Metrics */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#0056D2]" />
                  Live Epoch Progress & Convergence
                </h3>
                <p className="text-xs text-slate-500 font-mono font-medium">Epoch {currentEpoch} of {epochs} completed</p>
              </div>
              <Badge variant={isTraining ? 'warning' : 'success'}>
                {isTraining ? 'TRAINING IN PROGRESS' : 'JOB COMPLETED'}
              </Badge>
            </div>

            <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
              <div
                className="h-full bg-gradient-to-r from-[#0056D2] to-sky-400 transition-all duration-300 rounded-full"
                style={{ width: `${(currentEpoch / epochs) * 100}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 text-xs font-mono">
              <div className="p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200">
                <span className="text-slate-500 text-[10px] block font-sans font-bold">Current Train Loss:</span>
                <span className="text-[#0056D2] font-black text-base">0.124</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200">
                <span className="text-slate-500 text-[10px] block font-sans font-bold">Validation Loss:</span>
                <span className="text-blue-600 font-black text-base">0.168</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200">
                <span className="text-slate-500 text-[10px] block font-sans font-bold">Val ROC-AUC:</span>
                <span className="text-emerald-600 font-black text-base">0.978 (Test Set)</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-[#0056D2]" />
                Loss Convergence Curve (Binary Cross-Entropy with Logits)
              </h3>
              <span className="text-xs text-slate-500 font-mono">Train vs Val Loss</span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={liveLossData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="epoch" stroke="#94a3b8" tick={{ fontSize: 11 }} label={{ value: 'Epoch', position: 'insideBottom', offset: -5 }} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '16px', fontSize: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="trainLoss" stroke="#0056D2" strokeWidth={3} name="Train Loss" />
                  <Line type="monotone" dataKey="valLoss" stroke="#ef4444" strokeWidth={2.5} name="Val Loss" />
                  <Line type="monotone" dataKey="valAuc" stroke="#10b981" strokeWidth={2} strokeDasharray="4 4" name="Val AUC" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <TrainingRealtimeSuite />
    </div>
  )
}
