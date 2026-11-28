import React, { useState } from 'react'
import {
  Cpu, Activity, Layers, ShieldCheck, CheckCircle2,
  History, Sparkles, Zap, BarChart2, Download, RefreshCw
} from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { useStore } from '../../store/useStore'
import StatCard from '../../components/common/StatCard'
import Badge from '../../components/common/Badge'
import { ModelMonitoringRealtimeSuite } from '../../components/realtime/Pages6To10Suites'

// NEW FEATURE 2: Latency trend data
const LATENCY_TREND = [
  { time: '00:00', p50: 138, p95: 182 },
  { time: '04:00', p50: 142, p95: 190 },
  { time: '08:00', p50: 155, p95: 210 },
  { time: '12:00', p50: 148, p95: 198 },
  { time: '16:00', p50: 142, p95: 188 },
  { time: '20:00', p50: 139, p95: 184 },
  { time: '23:59', p50: 141, p95: 186 },
]

// NEW FEATURE 1: Per-class precision data
const CLASS_PRECISION = [
  { cls: 'Pneumonia',    precision: 94.1, recall: 95.8 },
  { cls: 'Pleural Eff.', precision: 92.4, recall: 93.1 },
  { cls: 'Cardiomegaly', precision: 91.8, recall: 92.5 },
  { cls: 'Tuberculosis', precision: 89.3, recall: 88.7 },
  { cls: 'Pneumothorax', precision: 96.2, recall: 94.9 },
  { cls: 'Normal',       precision: 97.1, recall: 98.2 },
]

const evaluationHistory = [
  { date: '2026-11-15 03:00', version: 'v2.4.1', valAccuracy: 94.6, rocAuc: 0.978, evaluator: 'Nightly CI/CD Batch' },
  { date: '2026-11-08 03:00', version: 'v2.4.0', valAccuracy: 94.2, rocAuc: 0.974, evaluator: 'Release Candidate Eval' },
  { date: '2026-10-25 03:00', version: 'v2.3.2', valAccuracy: 93.8, rocAuc: 0.969, evaluator: 'Hyperparam Sweep' },
]

const confusionMatrix = [
  { label: 'Pneumonia', predPneumonia: 94, predEffusion: 3,  predNormal: 1, predOther: 2 },
  { label: 'Effusion',  predPneumonia: 4,  predEffusion: 91, predNormal: 2, predOther: 3 },
  { label: 'Normal',    predPneumonia: 1,  predEffusion: 1,  predNormal: 98,predOther: 0 },
  { label: 'TB / Other',predPneumonia: 3,  predEffusion: 2,  predNormal: 1, predOther: 94 },
]

export default function ModelMonitoringPage() {
  const { models, activeModelId, setActiveModelId, addToast } = useStore()
  const activeModel = models.find((m) => m.id === activeModelId) || models[0]

  // NEW FEATURE 3: GPU temp gauge
  const gpuTemp = 42
  // NEW FEATURE 5: Model comparison toggle
  const [showComparison, setShowComparison] = useState(false)

  // NEW FEATURE 4: Download metrics CSV
  const handleDownloadMetrics = () => {
    const rows = [
      'Metric,Value',
      `Accuracy,${activeModel.accuracy}%`,
      `Precision,${activeModel.precision}%`,
      `Recall,${activeModel.recall}%`,
      `F1 Score,${activeModel.f1Score}%`,
      `ROC-AUC,${activeModel.rocAuc}`,
      `Inference P50,${activeModel.inferenceTimeMs}ms`,
    ].join('\n')
    const blob = new Blob([rows], { type: 'text/csv' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `ChestAI_Model_Metrics_${activeModel.version}.csv`
    link.click()
    addToast({ title: 'Metrics Exported', message: `Model ${activeModel.version} metrics downloaded.`, type: 'success' })
  }

  const handleRollback = (ver) => {
    addToast({ title: 'Model Rollback Triggered', message: `Active endpoint pointed to ${ver}.`, type: 'warning' })
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">MLOps & Model Observability</span>
            <span className="text-xs text-slate-500 font-mono">Inference Telemetry & Drift Detection</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Production ML Model Monitoring & Evaluation
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Real-time tracking of diagnostic classification fidelity, latency percentiles, and confusion matrices.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* NEW FEATURE 4: Download CSV */}
          <button onClick={handleDownloadMetrics}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-sm transition-colors">
            <Download className="w-4 h-4 text-[#0056D2]" /> Export Metrics CSV
          </button>

          {/* NEW FEATURE 5: Compare Models toggle */}
          <button onClick={() => setShowComparison(!showComparison)}
            className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold border transition-colors ${showComparison ? 'bg-[#0056D2] text-white border-[#0056D2]' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
            <RefreshCw className="w-4 h-4" /> Compare Models
          </button>

          {/* Model Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600 font-bold shrink-0">Model:</span>
            <select value={activeModelId}
              onChange={(e) => { setActiveModelId(e.target.value); addToast({ title: 'Switched Model', message: `Serving updated to ${e.target.value}`, type: 'info' }) }}
              className="bg-white text-xs font-bold text-[#0056D2] border border-blue-300 rounded-full px-4 py-2 focus:outline-none shadow-sm">
              {models.map((m) => (
                <option key={m.id} value={m.id}>{m.name} ({m.version})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard title="Overall Accuracy"    value={`${activeModel.accuracy}%`}        subvalue="Test split"      icon={CheckCircle2} badgeText="Verified"    />
        <StatCard title="Precision (PPV)"     value={`${activeModel.precision}%`}       subvalue="Macro-averaged"  icon={ShieldCheck}  badgeText="Low False +" />
        <StatCard title="Recall (Sensitivity)"value={`${activeModel.recall}%`}          subvalue="Macro-averaged"  icon={Activity}     badgeText="High Capture"/>
        <StatCard title="F1 Harmonic Score"   value={`${activeModel.f1Score}%`}         subvalue="Balanced score"  icon={Sparkles}     badgeText="Balanced"   />
        <StatCard title="ROC-AUC Score"       value={activeModel.rocAuc.toString()}     subvalue="Area under curve" icon={BarChart2}    badgeText="Excellent"  />
        <StatCard title="Inference Latency"   value={`${activeModel.inferenceTimeMs} ms`} subvalue="P95: 188ms"   icon={Zap}          badgeText="GPU A100"   />
      </div>

      {/* NEW FEATURE 1: Per-class precision bars */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-[#0056D2]" /> Per-Class Precision & Recall Breakdown
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CLASS_PRECISION.map((item) => (
            <div key={item.cls} className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-100 text-xs space-y-2">
              <div className="flex justify-between font-bold text-slate-800">
                <span>{item.cls}</span>
                <span className="font-mono text-[#0056D2]">{item.precision}%</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Precision</span><span className="font-mono">{item.precision}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full bg-[#0056D2] rounded-full" style={{ width: `${item.precision}%` }} />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Recall</span><span className="font-mono">{item.recall}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${item.recall}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* NEW FEATURE 2: Latency Trend Chart */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500" /> 24h Inference Latency Trend (P50 / P95)
        </h2>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={LATENCY_TREND} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="time" stroke="#94a3b8" tick={{ fontSize: 11 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} unit="ms" />
              <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Line type="monotone" dataKey="p50" stroke="#0056D2" strokeWidth={2.5} name="P50 Latency" dot={false} />
              <Line type="monotone" dataKey="p95" stroke="#f59e0b" strokeWidth={2} name="P95 Latency" dot={false} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Confusion Matrix + GPU Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Confusion Matrix */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0056D2]" /> Multi-Class Confusion Matrix
            </h2>
            <Badge variant="primary">NORMALIZED %</Badge>
          </div>
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-center text-xs">
              <thead className="bg-[#f8fafc] text-slate-600 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3 text-left">Ground Truth</th>
                  <th className="p-3">Pred: Pneumonia</th>
                  <th className="p-3">Pred: Effusion</th>
                  <th className="p-3">Pred: Normal</th>
                  <th className="p-3">Pred: Other</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-slate-800">
                {confusionMatrix.map((row) => (
                  <tr key={row.label} className="hover:bg-blue-50/40">
                    <td className="p-3.5 text-left font-bold text-[#0056D2]">{row.label}</td>
                    <td className={`p-3.5 font-black ${row.predPneumonia > 80 ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500'}`}>{row.predPneumonia}%</td>
                    <td className={`p-3.5 font-black ${row.predEffusion > 80  ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500'}`}>{row.predEffusion}%</td>
                    <td className={`p-3.5 font-black ${row.predNormal > 80   ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500'}`}>{row.predNormal}%</td>
                    <td className={`p-3.5 font-black ${row.predOther > 80    ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500'}`}>{row.predOther}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* GPU Health + NEW FEATURE 3: GPU Temp Gauge */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#0056D2]" /> Hardware & Serving Node
              </h2>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div className="space-y-2.5 text-xs">
              {[
                { label: 'Accelerator', value: 'NVIDIA A100 80GB' },
                { label: 'VRAM Used', value: '4.2 GB / 80 GB (5.2%)' },
                { label: 'Queue Depth', value: '0 Pending' },
                { label: 'Parameters', value: activeModel.parameters },
                { label: 'Concept Drift', value: '0.012 (None Detected)' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between p-3 rounded-2xl bg-[#f8fafc] border border-slate-100">
                  <span className="text-slate-500 font-medium">{label}:</span>
                  <span className="font-bold text-slate-900 font-mono text-right">{value}</span>
                </div>
              ))}
              {/* NEW FEATURE 3: GPU Temperature Gauge */}
              <div className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-100">
                <div className="flex justify-between mb-1.5">
                  <span className="text-slate-500 font-medium">GPU Temperature:</span>
                  <span className={`font-mono font-black ${gpuTemp > 70 ? 'text-rose-600' : gpuTemp > 55 ? 'text-amber-600' : 'text-emerald-600'}`}>{gpuTemp}°C</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${gpuTemp > 70 ? 'bg-rose-500' : gpuTemp > 55 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    style={{ width: `${(gpuTemp / 100) * 100}%` }} />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-semibold">
                  <span>0°C</span><span>50°C</span><span>100°C</span>
                </div>
              </div>
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-[#e8f1fd] border border-blue-200 text-[11px] text-[#0056D2] font-semibold mt-3">
            Weights verified via SHA-256 before loading into CUDA memory.
          </div>
        </div>
      </div>

      {/* NEW FEATURE 5: Model Comparison Panel */}
      {showComparison && (
        <div className="bg-white rounded-3xl p-6 border border-blue-200 shadow-clinic-card space-y-3">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-[#0056D2]" /> Model Comparison Table
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f8fafc] text-slate-600 uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">Model</th>
                  <th className="p-3">Version</th>
                  <th className="p-3">Accuracy</th>
                  <th className="p-3">ROC-AUC</th>
                  <th className="p-3">F1</th>
                  <th className="p-3">Latency</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {models.map((m) => (
                  <tr key={m.id} className={`hover:bg-blue-50/40 ${m.id === activeModelId ? 'bg-blue-50' : ''}`}>
                    <td className="p-3 font-bold text-slate-900 text-xs">{m.name}</td>
                    <td className="p-3 font-mono text-[#0056D2] font-bold">{m.version}</td>
                    <td className="p-3 font-mono text-emerald-600 font-bold">{m.accuracy}%</td>
                    <td className="p-3 font-mono text-blue-600 font-bold">{m.rocAuc}</td>
                    <td className="p-3 font-mono text-slate-700 font-bold">{m.f1Score}%</td>
                    <td className="p-3 font-mono text-amber-600 font-bold">{m.inferenceTimeMs}ms</td>
                    <td className="p-3"><Badge variant={m.status === 'Active' ? 'success' : m.status === 'Standby' ? 'warning' : 'info'} size="xs">{m.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Evaluation History */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <History className="w-4 h-4 text-[#0056D2]" /> Model Evaluation History & Version Rollbacks
          </h2>
          <span className="text-xs text-slate-500 font-mono">CI/CD Automated Benchmarks</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] text-slate-600 uppercase text-[10px] font-bold">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Version</th>
                <th className="p-3">Val Accuracy</th>
                <th className="p-3">ROC-AUC</th>
                <th className="p-3">Pipeline</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-slate-800">
              {evaluationHistory.map((item) => (
                <tr key={item.version} className="hover:bg-blue-50/40">
                  <td className="p-3 text-slate-500">{item.date}</td>
                  <td className="p-3 font-bold text-[#0056D2]">{item.version}</td>
                  <td className="p-3 font-black text-emerald-600">{item.valAccuracy}%</td>
                  <td className="p-3 font-black text-blue-600">{item.rocAuc}</td>
                  <td className="p-3 text-slate-700 font-sans font-medium">{item.evaluator}</td>
                  <td className="p-3 text-right">
                    <button onClick={() => handleRollback(item.version)}
                      className="px-3.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-sans font-bold text-xs border border-slate-200 transition-colors">
                      Rollback to {item.version}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ModelMonitoringRealtimeSuite />
    </div>
  )
}
