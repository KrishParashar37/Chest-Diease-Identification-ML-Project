import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  FileCheck2,
  AlertTriangle,
  Clock,
  TrendingUp,
  Cpu,
  UploadCloud,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Search,
  Filter,
  BarChart2,
  Phone,
  Calendar,
  Star,
  Users,
  Award,
  Zap,
  Bell,
  Trophy,
  HeartPulse
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar
} from 'recharts'
import StatCard from '../../components/common/StatCard'
import Badge from '../../components/common/Badge'
import { useStore } from '../../store/useStore'
import { DashboardRealtimeSuite } from '../../components/realtime/Pages1To5Suites'

const WEEKLY_DATA = [
  { day: 'Mon', scans: 42, normal: 26, abnormal: 16 },
  { day: 'Tue', scans: 55, normal: 34, abnormal: 21 },
  { day: 'Wed', scans: 68, normal: 41, abnormal: 27 },
  { day: 'Thu', scans: 51, normal: 30, abnormal: 21 },
  { day: 'Fri', scans: 74, normal: 45, abnormal: 29 },
  { day: 'Sat', scans: 38, normal: 25, abnormal: 13 },
  { day: 'Sun', scans: 29, normal: 20, abnormal: 9 },
]

const MONTHLY_DATA = [
  { month: 'Jun', total: 1120, pneumonia: 340, effusion: 210, cardiomegaly: 190 },
  { month: 'Jul', total: 1250, pneumonia: 390, effusion: 240, cardiomegaly: 215 },
  { month: 'Aug', total: 1410, pneumonia: 430, effusion: 280, cardiomegaly: 240 },
  { month: 'Sep', total: 1380, pneumonia: 410, effusion: 265, cardiomegaly: 230 },
  { month: 'Oct', total: 1540, pneumonia: 490, effusion: 310, cardiomegaly: 265 },
  { month: 'Nov', total: 1620, pneumonia: 530, effusion: 335, cardiomegaly: 280 },
]

const DISEASE_DISTRIBUTION = [
  { name: 'Pneumonia', value: 34, color: '#0056D2' },
  { name: 'Pleural Effusion', value: 22, color: '#0284c7' },
  { name: 'Cardiomegaly', value: 18, color: '#6366f1' },
  { name: 'Tuberculosis', value: 12, color: '#f59e0b' },
  { name: 'Pneumothorax', value: 8, color: '#ef4444' },
  { name: 'Atelectasis', value: 6, color: '#8b5cf6' },
]

// NEW FEATURE 1: Top 3 diseases leaderboard data
const TOP_DISEASES = [
  { rank: 1, name: 'Pneumonia', count: 2410, pct: 34.2, color: 'text-blue-600', bg: 'bg-blue-50' },
  { rank: 2, name: 'Pleural Effusion', count: 1540, pct: 21.9, color: 'text-sky-600', bg: 'bg-sky-50' },
  { rank: 3, name: 'Cardiomegaly', count: 1240, pct: 17.6, color: 'text-indigo-600', bg: 'bg-indigo-50' },
]

export default function DashboardPage() {
  const { scans, setSelectedScanId, setQuickUploadOpen, notifications } = useStore()
  const [graphMode, setGraphMode] = useState('weekly') // 'weekly' | 'monthly'
  // NEW FEATURE 1: Live uptime ticker
  const [uptimeSeconds, setUptimeSeconds] = useState(2937600)
  const navigate = useNavigate()

  const totalScans = scans.length + 1845
  const normalScans = Math.round(totalScans * 0.58)
  const abnormalScans = totalScans - normalScans
  const todayScansCount = 68

  // NEW FEATURE 1: Uptime ticker effect
  useEffect(() => {
    const timer = setInterval(() => setUptimeSeconds((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  const formatUptime = (s) => {
    const d = Math.floor(s / 86400)
    const h = Math.floor((s % 86400) / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = s % 60
    return `${d}d ${h}h ${m}m ${sec}s`
  }

  // NEW FEATURE 2: Patient risk summary counts
  const criticalCount = 2
  const highRiskCount = 8
  const icuCount = 3
  // NEW FEATURE 5: Today's unread alerts count
  const unreadAlerts = notifications?.filter((n) => !n.read).length || 2

  return (
    <div className="space-y-6">
      {/* Top Clinic Hero Banner (Exact match to reference styling: white card, blue badge pills, bold heading with blue highlight) */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-clinic-card relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-8">
        <div className="space-y-4 max-w-2xl z-10">
          {/* Reference pill badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200/70 flex items-center gap-1.5 shadow-sm">
              <Award className="w-3.5 h-3.5 text-[#0056D2]" />
              Accredited AI Diagnostic Hub
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#0056D2] border border-blue-200/70 flex items-center gap-1.5 shadow-sm">
              <Clock className="w-3.5 h-3.5" />
              24/7 Emergency Triage
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200/70 flex items-center gap-1.5 shadow-sm">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              4.9/5 Clinical Accuracy Rating
            </span>
          </div>

          {/* Heading with royal blue highlight */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Excellence in <span className="text-[#0056D2] underline decoration-blue-300 underline-offset-8">AI Healthcare</span> With Compassionate Care
          </h1>

          <p className="text-sm md:text-base text-slate-600 leading-relaxed max-w-xl">
            State-of-the-art deep learning chest radiograph identification with instant multi-label disease classification, Grad-CAM attention maps, and certified clinical reports.
          </p>

          {/* Key Metric Numbers (from reference card) */}
          <div className="flex items-center gap-8 py-2">
            <div>
              <div className="text-2xl font-black text-[#0056D2]">15+</div>
              <div className="text-xs text-slate-500 font-semibold">Years Clinical Experience</div>
            </div>
            <div className="w-[1px] h-8 bg-slate-200" />
            <div>
              <div className="text-2xl font-black text-[#0056D2]">5000+</div>
              <div className="text-xs text-slate-500 font-semibold">Patients Evaluated</div>
            </div>
            <div className="w-[1px] h-8 bg-slate-200" />
            <div>
              <div className="text-2xl font-black text-[#0056D2]">50+</div>
              <div className="text-xs text-slate-500 font-semibold">Thoracic Specialists</div>
            </div>
          </div>

          {/* Action buttons (solid royal blue pill + white outline button from reference) */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => setQuickUploadOpen(true)}
              className="flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-sm shadow-clinic-btn transition-all transform active:scale-95"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Quick Upload X-ray</span>
            </button>

            <button
              onClick={() => navigate('/patients')}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-blue-50/60 text-[#0056D2] font-bold text-sm border-2 border-[#0056D2] transition-all"
            >
              <Users className="w-4 h-4" />
              <span>View Patient Roster</span>
            </button>
          </div>
        </div>

        {/* Right side graphic callout card (from reference image) */}
        <div className="w-full lg:w-96 flex flex-col gap-3">
          {/* Reference floating appointment badge */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#0056D2] to-[#0043a8] text-white shadow-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-200 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Next Available AI Analysis
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold">READY</span>
            </div>
            <div className="text-xl font-extrabold">Instant (142 ms)</div>
            <p className="text-xs text-blue-100 font-medium">Dr. Marcus Chen & CheXNet v2.4 On Duty</p>
          </div>

          {/* Reference emergency hotline pill */}
          <div className="p-4 rounded-2xl bg-[#e8f1fd] border border-blue-200/80 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#0056D2] text-white flex items-center justify-center shrink-0 shadow-md">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] text-slate-500 uppercase font-bold tracking-wider">Emergency AI Hotline</div>
              <div className="text-lg font-black text-slate-900">+1 (555) 911-2468</div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid (Features 1, 2, 3, 4) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Feature 1: Total X-ray scans */}
        <StatCard
          title="Total X-ray Scans"
          value={totalScans.toLocaleString()}
          subvalue="PACS Verified"
          change={12.4}
          isPositive={true}
          icon={Activity}
          badgeText="PACS Synced"
          onClick={() => navigate('/history')}
        />

        {/* Feature 2: Normal scan count */}
        <StatCard
          title="Normal Scans"
          value={normalScans.toLocaleString()}
          subvalue="58.2% clear lung"
          change={8.1}
          isPositive={true}
          icon={FileCheck2}
          badgeText="Verified Clear"
          onClick={() => navigate('/history')}
        />

        {/* Feature 3: Abnormal scan count */}
        <StatCard
          title="Abnormal Scans"
          value={abnormalScans.toLocaleString()}
          subvalue="41.8% positive"
          change={-3.2}
          isPositive={false}
          icon={AlertTriangle}
          badgeText="Critical Alert"
          onClick={() => navigate('/history')}
        />

        {/* Feature 4: Today's scan statistics */}
        <StatCard
          title="Today's Scans"
          value={todayScansCount.toString()}
          subvalue="12 in queue"
          change={19.5}
          isPositive={true}
          icon={Clock}
          badgeText="Peak: 14:00"
          onClick={() => navigate('/upload')}
        />
      </div>

      {/* Charts Grid: Weekly/Monthly Graphs (Features 5, 6) & Disease Distribution (Feature 8) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Features 5 & 6: Weekly / Monthly Scan Graphs with toggle */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#0056D2]" />
                Radiography Throughput & Volume Trends
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {graphMode === 'weekly' ? 'Weekly Daily Scan Volume (Normal vs Abnormal)' : 'Monthly Longitudinal Pathology Trajectory'}
              </p>
            </div>

            {/* Toggle Feature 5 vs Feature 6 */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-full border border-slate-200 text-xs">
              <button
                onClick={() => setGraphMode('weekly')}
                className={`px-4 py-1.5 rounded-full font-bold transition-all ${
                  graphMode === 'weekly' ? 'bg-[#0056D2] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Weekly Scan Graph
              </button>
              <button
                onClick={() => setGraphMode('monthly')}
                className={`px-4 py-1.5 rounded-full font-bold transition-all ${
                  graphMode === 'monthly' ? 'bg-[#0056D2] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Monthly Scan Graph
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {graphMode === 'weekly' ? (
                <AreaChart data={WEEKLY_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorScans" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stop-color="#0056D2" stopOpacity={0.3} />
                      <stop offset="95%" stop-color="#0056D2" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorAbnormal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stop-color="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stop-color="#ef4444" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="day" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '16px', fontSize: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                  />
                  <Area type="monotone" dataKey="scans" stroke="#0056D2" strokeWidth={3} fillOpacity={1} fill="url(#colorScans)" name="Total Scans" />
                  <Area type="monotone" dataKey="abnormal" stroke="#ef4444" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAbnormal)" name="Abnormal Identified" />
                </AreaChart>
              ) : (
                <BarChart data={MONTHLY_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '16px', fontSize: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                  />
                  <Bar dataKey="total" fill="#0056D2" radius={[6, 6, 0, 0]} name="Total Monthly Scans" />
                  <Bar dataKey="pneumonia" fill="#38bdf8" radius={[6, 6, 0, 0]} name="Pneumonia Cases" />
                  <Bar dataKey="effusion" fill="#06b6d4" radius={[6, 6, 0, 0]} name="Effusion Cases" />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Feature 8: Disease distribution chart */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card flex flex-col justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-[#0056D2]" />
              Disease Distribution Chart
            </h2>
            <p className="text-xs text-slate-500 font-medium mb-3">Prevalence breakdown across identified pathologies</p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={DISEASE_DISTRIBUTION}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {DISEASE_DISTRIBUTION.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '16px', fontSize: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-slate-100 text-xs">
            {DISEASE_DISTRIBUTION.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-700 font-medium truncate">{item.name}</span>
                <span className="text-slate-500 font-bold ml-auto">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* NEW FEATURE 2: Patient Risk Summary Widget + NEW FEATURE 5: Today's Alerts Mini-Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Feature 2: Patient Risk Summary */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-clinic-card flex flex-col gap-3">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <HeartPulse className="w-4 h-4 text-rose-500" /> Patient Risk Summary
          </h3>
          <div className="grid grid-cols-3 gap-2 text-xs text-center">
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-100">
              <div className="text-2xl font-black text-rose-600">{criticalCount}</div>
              <div className="text-[10px] text-rose-500 font-bold">Critical</div>
            </div>
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100">
              <div className="text-2xl font-black text-amber-600">{highRiskCount}</div>
              <div className="text-[10px] text-amber-500 font-bold">High Risk</div>
            </div>
            <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100">
              <div className="text-2xl font-black text-[#0056D2]">{icuCount}</div>
              <div className="text-[10px] text-[#0056D2] font-bold">ICU</div>
            </div>
          </div>
          <button onClick={() => navigate('/patients')} className="text-xs text-[#0056D2] font-bold hover:underline flex items-center gap-1">
            View All Patients <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {/* Feature 3: Top 3 Diseases Leaderboard */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-clinic-card flex flex-col gap-3">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" /> Top 3 Diseases This Month
          </h3>
          <div className="space-y-2">
            {TOP_DISEASES.map((d) => (
              <div key={d.name} className={`flex items-center justify-between p-2.5 rounded-xl ${d.bg} border border-slate-100 text-xs`}>
                <div className="flex items-center gap-2">
                  <span className={`font-black text-base w-5 text-center ${d.color}`}>#{d.rank}</span>
                  <span className="font-bold text-slate-900">{d.name}</span>
                </div>
                <div className="text-right">
                  <span className={`font-black font-mono ${d.color}`}>{d.pct}%</span>
                  <span className="text-slate-400 text-[10px] block">{d.count.toLocaleString()} cases</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Feature 1: Live Uptime Ticker + Feature 5: Today's Alerts */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-clinic-card flex flex-col gap-3">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-500" /> System Live Status
          </h3>
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-xs">
            <span className="text-emerald-600 font-bold block text-[10px] uppercase tracking-wider">System Uptime</span>
            <span className="font-mono font-black text-emerald-700 text-sm">{formatUptime(uptimeSeconds)}</span>
          </div>
          {/* Feature 4: Quick Stats Badge Animation */}
          <div className="flex gap-2 text-xs">
            <span className="px-2 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#0056D2] font-bold animate-pulse">
              142ms Avg
            </span>
            <span className="px-2 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">
              99.98% Uptime
            </span>
          </div>
          {/* Feature 5: Today's Alerts Mini-Panel */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-rose-50 border border-rose-100 text-xs cursor-pointer hover:bg-rose-100 transition-colors" onClick={() => navigate('/notifications')}>
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-rose-600" />
              <span className="font-bold text-rose-800">Unread Alerts</span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white font-black text-[11px]">{unreadAlerts}</span>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Feature 7 Recent Scan Activity & Feature 9 Model Status Indicator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Feature 7: Recent scan activity */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0056D2]" />
                Recent Scan Activity
              </h2>
              <p className="text-xs text-slate-500 font-medium">Live feed of processed chest radiographs</p>
            </div>
            <button
              onClick={() => navigate('/history')}
              className="text-xs font-bold text-[#0056D2] hover:underline flex items-center gap-1"
            >
              <span>View all scans</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8fafc] text-slate-600 border-b border-slate-200 uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-3 px-3">Scan ID</th>
                  <th className="py-3 px-3">Patient</th>
                  <th className="py-3 px-3">Primary Diagnosis</th>
                  <th className="py-3 px-3">Confidence</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scans.slice(0, 4).map((scan) => (
                  <tr
                    key={scan.id}
                    onClick={() => {
                      setSelectedScanId(scan.id)
                      navigate('/explainable-ai')
                    }}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-3 font-mono font-bold text-[#0056D2]">{scan.id}</td>
                    <td className="py-3.5 px-3 font-bold text-slate-900">{scan.patientName}</td>
                    <td className="py-3.5 px-3">
                      <span className="font-semibold text-slate-800">{scan.detectedDisease}</span>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-[#0056D2] rounded-full"
                            style={{ width: `${(scan.confidence * 100).toFixed(0)}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-slate-700">{(scan.confidence * 100).toFixed(1)}%</span>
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
                    <td className="py-3.5 px-3 text-right">
                      <button className="text-[#0056D2] hover:underline font-bold inline-flex items-center gap-1">
                        Inspect <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Feature 9: Model status indicator */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#0056D2]" />
                Model Status Indicator
              </h2>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                ONLINE
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mb-4">Deep learning inference engine telemetry</p>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fafc] border border-slate-100">
                <span className="text-slate-600 font-medium">Active Architecture</span>
                <span className="font-bold text-slate-900">CheXNet DenseNet-121</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fafc] border border-slate-100">
                <span className="text-slate-600 font-medium">Avg Inference Latency</span>
                <span className="font-mono text-[#0056D2] font-bold">142 ms (P95: 188ms)</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fafc] border border-slate-100">
                <span className="text-slate-600 font-medium">ROC-AUC Benchmark</span>
                <span className="font-mono text-emerald-600 font-bold">0.978 (Test Split)</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fafc] border border-slate-100">
                <span className="text-slate-600 font-medium">GPU Acceleration</span>
                <span className="font-semibold text-slate-800">NVIDIA A100 (4.2 / 80 GB)</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fafc] border border-slate-100">
                <span className="text-slate-600 font-medium">System Uptime</span>
                <span className="font-mono font-bold text-slate-700">99.98% (34 days)</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate('/model-monitoring')}
            className="w-full mt-4 py-2.5 px-3 rounded-full bg-[#e8f1fd] hover:bg-[#0056D2] text-[#0056D2] hover:text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm"
          >
            <span>Open Model Performance Dashboard</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <DashboardRealtimeSuite />
    </div>
  )
}
