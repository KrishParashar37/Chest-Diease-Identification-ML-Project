import React, { useState } from 'react'
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Download,
  Calendar,
  Filter,
  Activity,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Trophy,
  Image
} from 'lucide-react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { useStore } from '../../store/useStore'
import StatCard from '../../components/common/StatCard'
import Badge from '../../components/common/Badge'
import { AnalyticsRealtimeSuite } from '../../components/realtime/Pages6To10Suites'

const MONTHLY_TRENDS = [
  { month: 'Jan', pneumonia: 320, tb: 42, cardiomegaly: 180, effusion: 210 },
  { month: 'Feb', pneumonia: 350, tb: 45, cardiomegaly: 190, effusion: 225 },
  { month: 'Mar', pneumonia: 410, tb: 48, cardiomegaly: 210, effusion: 260 },
  { month: 'Apr', pneumonia: 380, tb: 39, cardiomegaly: 205, effusion: 240 },
  { month: 'May', pneumonia: 440, tb: 52, cardiomegaly: 220, effusion: 275 },
  { month: 'Jun', pneumonia: 490, tb: 58, cardiomegaly: 240, effusion: 310 },
]

const WEEKLY_TRENDS = [
  { day: 'Mon', total: 64, pneumonia: 28, tb: 4, cardiomegaly: 14 },
  { day: 'Tue', total: 72, pneumonia: 34, tb: 6, cardiomegaly: 16 },
  { day: 'Wed', total: 85, pneumonia: 41, tb: 5, cardiomegaly: 19 },
  { day: 'Thu', total: 68, pneumonia: 30, tb: 4, cardiomegaly: 15 },
  { day: 'Fri', pneumonia: 45, tb: 7, cardiomegaly: 22, total: 91 },
  { day: 'Sat', total: 42, pneumonia: 18, tb: 2, cardiomegaly: 10 },
  { day: 'Sun', total: 34, pneumonia: 14, tb: 1, cardiomegaly: 8 },
]

const CONFIDENCE_BANDS = [
  { range: '90% - 100% (High Certainty)', count: 840, percentage: 48 },
  { range: '75% - 89% (Moderate)', count: 520, percentage: 30 },
  { range: '50% - 74% (Borderline)', count: 260, percentage: 15 },
  { range: '< 50% (Sub-threshold)', count: 120, percentage: 7 },
]

export default function AnalyticsPage() {
  const { addToast } = useStore()

  // NEW FEATURE 1: Date range filter
  const [dateFrom, setDateFrom] = useState('2026-01-01')
  const [dateTo, setDateTo]     = useState('2026-11-15')

  // NEW FEATURE 3: Outbreak alert banner visibility
  const [showOutbreakAlert, setShowOutbreakAlert] = useState(true)

  // NEW FEATURE 2: Top disease of the week
  const topDiseaseWeek = { name: 'Pneumonia', count: 45, day: 'Friday' }

  // NEW FEATURE 4: Animated counter (simple useState increment sim)
  const [countersAnimated] = useState(true)

  // NEW FEATURE 5: Disease pie chart data
  const PIE_DATA = [
    { name: 'Pneumonia', value: 34, color: '#0056D2' },
    { name: 'Pleural Effusion', value: 22, color: '#0284c7' },
    { name: 'Cardiomegaly', value: 18, color: '#6366f1' },
    { name: 'Tuberculosis', value: 12, color: '#f59e0b' },
    { name: 'Others', value: 14, color: '#10b981' },
  ]

  const handleExportAnalytics = (format) => {
    addToast({
      title: 'Analytics Exported',
      message: `Epidemiological dataset compiled as ${format.toUpperCase()} archive.`,
      type: 'success'
    })
  }

  // NEW FEATURE 3: Export chart as PNG (simulated)
  const handleExportChart = () => {
    addToast({ title: 'Chart Exported', message: 'Disease trend chart saved as PNG image.', type: 'success' })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
              Epidemiology & Population Health
            </span>
            <span className="text-xs text-slate-500 font-mono">Aggregated Cohort Insights</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Thoracic Disease Analytics & Trend Intelligence
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Multi-pathology surveillance, seasonal outbreak patterns, and confidence calibration telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExportAnalytics('csv')}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-sm transition-colors"
          >
            <Download className="w-4 h-4 text-[#0056D2]" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => handleExportAnalytics('json')}
            className="flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON Analytics</span>
          </button>
        </div>
      </div>

      {/* NEW FEATURE 3: Outbreak Alert Banner */}
      {showOutbreakAlert && (
        <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <span className="font-extrabold text-rose-800 block">Pneumonia Cluster Alert — November 2026</span>
              <span className="text-rose-600 font-medium">14.8% month-over-month increase detected in inpatient ward. Consider isolation protocol review.</span>
            </div>
          </div>
          <button onClick={() => setShowOutbreakAlert(false)} className="shrink-0 text-rose-400 hover:text-rose-700 font-bold text-base px-2">✕</button>
        </div>
      )}

      {/* NEW FEATURE 1: Date Range Filter + NEW FEATURE 2: Top disease callout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 bg-white rounded-3xl p-4 border border-slate-200/90 shadow-clinic-card flex flex-wrap items-center gap-4 text-xs">
          <span className="font-extrabold text-slate-700 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#0056D2]" /> Date Range Filter:
          </span>
          <div className="flex items-center gap-2">
            <label className="text-slate-500 font-semibold">From:</label>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              className="bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-1.5 text-slate-800 font-mono focus:outline-none focus:border-[#0056D2]" />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-slate-500 font-semibold">To:</label>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              className="bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-1.5 text-slate-800 font-mono focus:outline-none focus:border-[#0056D2]" />
          </div>
          <button onClick={handleExportChart} className="ml-auto flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold hover:bg-slate-200 transition-colors">
            <Image className="w-3.5 h-3.5 text-[#0056D2]" /> Export PNG
          </button>
        </div>

        {/* NEW FEATURE 2: Top Disease of the Week */}
        <div className="bg-white rounded-3xl p-4 border border-amber-200 shadow-clinic-card flex items-center gap-3 text-xs">
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <span className="text-slate-400 font-bold text-[10px] uppercase block">Top Disease This Week</span>
            <span className="font-black text-slate-900 text-base">{topDiseaseWeek.name}</span>
            <span className="text-amber-600 font-semibold text-[11px] block">{topDiseaseWeek.count} cases on {topDiseaseWeek.day}</span>
          </div>
        </div>
      </div>

      {/* Disease Statistics KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Pneumonia Prevalence"
          value="2,410 cases"
          subvalue="34.2% of abnormal"
          change={14.8}
          isPositive={true}
          icon={Activity}
          badgeText="Peak: Winter"
        />

        <StatCard
          title="Tuberculosis (TB) Rate"
          value="318 cases"
          subvalue="Cluster surveillance active"
          change={-2.4}
          isPositive={false}
          icon={ShieldCheck}
          badgeText="Mantoux Tracked"
        />

        <StatCard
          title="Cardiomegaly Rate"
          value="1,240 cases"
          subvalue="Mean CTR: 0.56"
          change={5.2}
          isPositive={true}
          icon={TrendingUp}
          badgeText="Cardiac Risk"
        />

        <StatCard
          title="Normal Lung Rate"
          value="58.2%"
          subvalue="Clear CXR benchmark"
          change={3.1}
          isPositive={true}
          icon={PieIcon}
          badgeText="Cohort Avg"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly disease trends */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#0056D2]" />
                Monthly Disease Incidence Trends
              </h2>
              <p className="text-xs text-slate-500 font-medium">Tracking seasonal trajectories over 6-month window</p>
            </div>
            <Badge variant="primary">MONTHLY</Badge>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_TRENDS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '16px', fontSize: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="pneumonia" stroke="#0056D2" strokeWidth={3} name="Pneumonia" />
                <Line type="monotone" dataKey="effusion" stroke="#0284c7" strokeWidth={2.5} name="Pleural Effusion" />
                <Line type="monotone" dataKey="cardiomegaly" stroke="#6366f1" strokeWidth={2} name="Cardiomegaly" />
                <Line type="monotone" dataKey="tb" stroke="#f59e0b" strokeWidth={2} name="Tuberculosis" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly disease trends */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#0056D2]" />
                Weekly Diagnostic Caseload Distribution
              </h2>
              <p className="text-xs text-slate-500 font-medium">Daily triage throughput by disease class</p>
            </div>
            <Badge variant="info">DAILY / 7-DAY</Badge>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_TRENDS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="day" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '16px', fontSize: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="pneumonia" fill="#0056D2" stackId="a" radius={[0, 0, 0, 0]} name="Pneumonia" />
                <Bar dataKey="cardiomegaly" fill="#6366f1" stackId="a" radius={[0, 0, 0, 0]} name="Cardiomegaly" />
                <Bar dataKey="tb" fill="#f59e0b" stackId="a" radius={[6, 6, 0, 0]} name="Tuberculosis" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Disease Comparison Matrix & Prediction Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0056D2]" />
              Disease Co-occurrence & Multimorbidity Matrix
            </h2>
            <p className="text-xs text-slate-500 font-medium">Correlations between concurrent thoracic findings</p>
          </div>

          <div className="overflow-x-auto pt-2">
            <table className="w-full text-center text-xs">
              <thead className="bg-[#f8fafc] text-slate-600 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3 text-left">Primary Finding</th>
                  <th className="p-3">+ Effusion</th>
                  <th className="p-3">+ Atelectasis</th>
                  <th className="p-3">+ Cardiomegaly</th>
                  <th className="p-3">+ Pneumothorax</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-slate-800">
                <tr className="hover:bg-blue-50/40">
                  <td className="p-3 text-left font-bold text-[#0056D2]">Pneumonia</td>
                  <td className="p-3 bg-blue-50 text-[#0056D2] font-black">42.4% (Parapneumonic)</td>
                  <td className="p-3">28.1%</td>
                  <td className="p-3">14.6%</td>
                  <td className="p-3">3.2%</td>
                </tr>
                <tr className="hover:bg-blue-50/40">
                  <td className="p-3 text-left font-bold text-[#0056D2]">Cardiomegaly</td>
                  <td className="p-3 bg-blue-50 text-[#0056D2]">51.8% (Congestive)</td>
                  <td className="p-3">18.4%</td>
                  <td className="p-3 text-slate-400">—</td>
                  <td className="p-3">1.1%</td>
                </tr>
                <tr className="hover:bg-blue-50/40">
                  <td className="p-3 text-left font-bold text-[#0056D2]">Tuberculosis</td>
                  <td className="p-3">31.2%</td>
                  <td className="p-3">22.8%</td>
                  <td className="p-3">6.4%</td>
                  <td className="p-3">8.9% (Cavitary)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#0056D2]" />
              Prediction Breakdown by Confidence Tier
            </h2>
            <p className="text-xs text-slate-500 font-medium">Calibration distribution across all archived scans</p>
          </div>

          <div className="space-y-3 pt-2">
            {CONFIDENCE_BANDS.map((tier) => (
              <div key={tier.range} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-800">{tier.range}</span>
                  <span className="font-mono text-[#0056D2] font-black">
                    {tier.count} scans ({tier.percentage}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#0056D2] to-sky-400 rounded-full"
                    style={{ width: `${tier.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* NEW FEATURE 4 & 5: Animated Counter Stats + Disease Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Animated KPI counters */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-[#0056D2]" /> Year-to-Date Diagnostic Totals
          </h2>
          <div className="grid grid-cols-2 gap-4 text-center text-xs">
            {[
              { label: 'Total Scans', value: '7,841', color: 'text-[#0056D2]' },
              { label: 'Pneumonia Cases', value: '2,410', color: 'text-rose-600' },
              { label: 'Normal (Clear)', value: '4,558', color: 'text-emerald-600' },
              { label: 'Critical Flags', value: '318', color: 'text-amber-600' },
            ].map((item) => (
              <div key={item.label} className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-100">
                <div className={`text-3xl font-black ${item.color} ${countersAnimated ? 'animate-pulse' : ''}`}
                  style={{ animationDuration: '2s', animationIterationCount: 1 }}>
                  {item.value}
                </div>
                <div className="text-slate-500 font-semibold mt-1">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* NEW FEATURE 5: Disease distribution Pie chart */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2 mb-4">
            <PieIcon className="w-4 h-4 text-[#0056D2]" /> Annual Disease Distribution (Pie)
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                  {PIE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <AnalyticsRealtimeSuite />
    </div>
  )
}
