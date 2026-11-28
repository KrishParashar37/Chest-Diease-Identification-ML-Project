import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Clock,
  Search,
  Filter,
  Copy,
  Check,
  Trash2,
  Eye,
  Sliders,
  Calendar,
  Layers,
  ArrowUpDown,
  Download,
  AlertTriangle
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import Badge from '../../components/common/Badge'
import { HistoryRealtimeSuite } from '../../components/realtime/Pages6To10Suites'

export default function HistoryPage() {
  const { scans, deleteScan, setSelectedScanId, setSelectedPatientId, addToast } = useStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [minConfidence, setMinConfidence] = useState(0)
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [copiedId, setCopiedId] = useState(null)
  const [sortField, setSortField] = useState('timestamp')
  const [sortAsc, setSortAsc] = useState(false)

  const navigate = useNavigate()

  const handleCopyId = (id) => {
    navigator.clipboard.writeText(id)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
    addToast({ title: 'Copied to Clipboard', message: `Scan identifier ${id} copied.`, type: 'info' })
  }

  const handleDeleteScan = (id) => {
    if (window.confirm(`Permanently remove scan record ${id} from PACS archive?`)) {
      deleteScan(id)
    }
  }

  const filteredScans = scans
    .filter((s) => {
      const matchesSearch =
        s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.detectedDisease.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesConf = s.confidence >= minConfidence
      const matchesStatus = statusFilter === 'all' || s.status === statusFilter
      return matchesSearch && matchesConf && matchesStatus
    })
    .sort((a, b) => {
      let valA = a[sortField]
      let valB = b[sortField]
      if (sortAsc) return valA > valB ? 1 : -1
      return valA < valB ? 1 : -1
    })

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc)
    } else {
      setSortField(field)
      setSortAsc(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
              PACS Radiograph Archive
            </span>
            <span className="text-xs text-slate-500 font-mono">DICOM Store & Retrieval</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Comprehensive Scan History & Audit Trail
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Query, filter, and review all previous automated chest radiograph analyses and clinical confidence scores.
          </p>
        </div>

        <button
          onClick={() => navigate('/upload')}
          className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all self-start md:self-auto"
        >
          <span>+ Ingest New X-ray</span>
        </button>
      </div>

      {/* Filter and Query Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-clinic-card space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Scan ID (SCN-...), Patient Name, or Disease..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f8fafc] text-xs text-slate-800 pl-10 pr-4 py-2.5 rounded-full border border-slate-200 focus:outline-none focus:border-[#0056D2]"
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-2 text-xs">
            <span className="text-slate-600 font-bold shrink-0">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-[#f8fafc] text-slate-800 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium"
            >
              <option value="all">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Flagged">Flagged</option>
              <option value="Pending Review">Pending Review</option>
            </select>
          </div>

          <div className="md:col-span-4 flex items-center gap-2 text-xs">
            <span className="text-slate-600 font-bold shrink-0">Window:</span>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full bg-[#f8fafc] text-slate-800 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium"
            >
              <option value="all">All-Time Scans</option>
              <option value="today">Today (Last 24 Hours)</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>
          </div>
        </div>

        {/* Confidence slider filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <span className="text-slate-600 font-bold flex items-center gap-1.5 shrink-0">
              <Sliders className="w-3.5 h-3.5 text-[#0056D2]" />
              Min Confidence Threshold:
            </span>
            <input
              type="range"
              min="0"
              max="0.95"
              step="0.05"
              value={minConfidence}
              onChange={(e) => setMinConfidence(parseFloat(e.target.value))}
              className="w-full accent-[#0056D2] h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
            <span className="font-mono text-[#0056D2] font-black w-12 text-right">
              {(minConfidence * 100).toFixed(0)}%
            </span>
          </div>

          <div className="text-xs text-slate-500 font-semibold">
            Showing <span className="text-[#0056D2] font-extrabold">{filteredScans.length}</span> matching archive entries
          </div>
        </div>
      </div>

      {/* Datatable */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] text-slate-600 border-b border-slate-200 uppercase tracking-wider font-bold">
              <tr>
                <th className="py-3 px-3 cursor-pointer hover:text-[#0056D2]" onClick={() => toggleSort('id')}>
                  <div className="flex items-center gap-1">
                    <span>Scan ID</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 cursor-pointer hover:text-[#0056D2]" onClick={() => toggleSort('patientName')}>
                  <div className="flex items-center gap-1">
                    <span>Associated Patient</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 cursor-pointer hover:text-[#0056D2]" onClick={() => toggleSort('timestamp')}>
                  <div className="flex items-center gap-1">
                    <span>Exam Date & Time</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3">Primary Diagnosis</th>
                <th className="py-3 px-3 cursor-pointer hover:text-[#0056D2]" onClick={() => toggleSort('confidence')}>
                  <div className="flex items-center gap-1">
                    <span>Confidence Score</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3">Scan Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredScans.map((scan) => (
                <tr
                  key={scan.id}
                  className="hover:bg-blue-50/40 transition-colors cursor-pointer group"
                  onClick={() => {
                    setSelectedScanId(scan.id)
                    navigate('/explainable-ai')
                  }}
                >
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <span className="font-mono font-bold text-[#0056D2]">{scan.id}</span>
                      <button
                        onClick={() => handleCopyId(scan.id)}
                        className="text-slate-400 hover:text-[#0056D2] p-1 rounded transition-colors"
                        title="Copy Scan ID"
                      >
                        {copiedId === scan.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </td>

                  <td className="py-3.5 px-3 font-bold text-slate-900">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedPatientId(scan.patientId)
                        navigate('/patients')
                      }}
                      className="text-[#0056D2] hover:underline font-bold"
                    >
                      {scan.patientName}
                    </button>
                    <span className="block text-[10px] text-slate-400 font-mono">{scan.patientId}</span>
                  </td>

                  <td className="py-3.5 px-3 font-mono text-slate-600">
                    {scan.timestamp}
                  </td>

                  <td className="py-3.5 px-3">
                    <span className="font-semibold text-slate-800">{scan.detectedDisease}</span>
                    <span className="block text-[10px] text-slate-500 truncate max-w-xs">{scan.findings}</span>
                  </td>

                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-[#0056D2] rounded-full"
                          style={{ width: `${(scan.confidence * 100).toFixed(0)}%` }}
                        />
                      </div>
                      <span className="font-mono font-bold text-slate-800">{(scan.confidence * 100).toFixed(1)}%</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-3">
                    <Badge
                      variant={
                        scan.status === 'Completed'
                          ? 'success'
                          : scan.status === 'Flagged'
                          ? 'danger'
                          : 'warning'
                      }
                    >
                      {scan.status}
                    </Badge>
                  </td>

                  <td className="py-3.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => {
                          setSelectedScanId(scan.id)
                          navigate('/explainable-ai')
                        }}
                        className="p-2 rounded-lg text-slate-400 hover:text-[#0056D2] hover:bg-blue-50"
                        title="View Grad-CAM"
                      >
                        <Layers className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteScan(scan.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        title="Delete Scan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <HistoryRealtimeSuite />
    </div>
  )
}
