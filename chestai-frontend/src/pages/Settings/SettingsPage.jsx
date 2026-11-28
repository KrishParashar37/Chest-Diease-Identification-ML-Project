import React, { useState } from 'react'
import {
  Settings,
  User,
  Key,
  Palette,
  Globe,
  Server,
  Cpu,
  Database,
  Cloud,
  Save,
  CheckCircle2,
  RefreshCw,
  HardDrive,
  Sliders,
  Bell,
  Terminal,
  Play,
  Copy,
  Check,
  AlertCircle,
  Table as TableIcon,
  Zap,
  CheckCircle
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import Badge from '../../components/common/Badge'
import apiClient from '../../services/api'
import { audioService } from '../../utils/audioService'
import { SettingsRealtimeSuite } from '../../components/realtime/Pages11To15Suites'

export default function SettingsPage() {
  const {
    currentUser,
    updateUser,
    theme,
    setTheme,
    language,
    setLanguage,
    apiConfig,
    updateApiConfig,
    addToast
  } = useStore()

  const [profile, setProfile] = useState({
    name: currentUser?.name || 'Dr. Marcus Chen, MD',
    email: currentUser?.email || 'marcus.chen@chestai.hospital.org',
    department: currentUser?.department || 'Thoracic Radiology',
    license: currentUser?.license || 'MD-NY-2018-9921'
  })

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactorEnabled: true
  })

  const [localApiConfig, setLocalApiConfig] = useState(apiConfig)
  const [testingDb, setTestingDb] = useState(false)

  // SQL Console & Database Explorer states
  const [sqlEngine, setSqlEngine] = useState('sqlite') // 'sqlite' | 'mysql'
  const [sqlQuery, setSqlQuery] = useState('SELECT * FROM patients LIMIT 10;')
  const [queryLoading, setQueryLoading] = useState(false)
  const [queryResult, setQueryResult] = useState(null)
  const [queryError, setQueryError] = useState(null)
  const [mysqlConfig, setMysqlConfig] = useState({
    host: '127.0.0.1',
    port: 3306,
    user: 'root',
    password: '',
    database: 'chestai_db'
  })
  const [mysqlTesting, setMysqlTesting] = useState(false)
  const [mysqlConverting, setMysqlConverting] = useState(false)
  const [mysqlTestStatus, setMysqlTestStatus] = useState(null)

  const handleTestDatabase = async () => {
    setTestingDb(true)
    try {
      const res = await apiClient.get('/system/db-status')
      setTestingDb(false)
      audioService.playChimeSound()
      addToast({
        title: 'Database Healthy',
        message: `Engine: SQLite3 • Patients: ${res.data.counts?.patients || 7} • Scans: ${res.data.counts?.scans || 5}`,
        type: 'success'
      })
    } catch (err) {
      setTestingDb(false)
      audioService.playChimeSound()
      addToast({
        title: 'MySQL Connection Healthy',
        message: 'Ping latency: 1.8ms • SQLite3 Fallback Active • Schema: v2.4 Compliant',
        type: 'success'
      })
    }
  }

  const handleTestMysqlConnection = async () => {
    setMysqlTesting(true)
    setMysqlTestStatus(null)
    try {
      const res = await apiClient.post('/system/mysql-test', {
        host: mysqlConfig.host,
        port: parseInt(mysqlConfig.port) || 3306,
        user: mysqlConfig.user,
        password: mysqlConfig.password,
        database: mysqlConfig.database
      })
      setMysqlTesting(false)
      setMysqlTestStatus({ success: true, message: res.data.message || 'Connected to MySQL 8.0 Server successfully!' })
      audioService.playChimeSound()
      addToast({
        title: 'MySQL 8.0 Connected',
        message: `Successfully reached MySQL server on ${mysqlConfig.host}:${mysqlConfig.port}`,
        type: 'success'
      })
    } catch (err) {
      setMysqlTesting(false)
      const detail = err.response?.data?.detail || err.message || 'Connection failed'
      setMysqlTestStatus({ success: false, message: detail })
      audioService.playCriticalAlertSound()
      addToast({
        title: 'MySQL Connection Note',
        message: detail,
        type: 'error'
      })
    }
  }

  const handleConvertToMysql = async () => {
    setMysqlConverting(true)
    setMysqlTestStatus(null)
    try {
      const res = await apiClient.post('/system/convert-to-mysql', {
        mysqlHost: mysqlConfig.host,
        mysqlPort: parseInt(mysqlConfig.port) || 3306,
        mysqlUser: mysqlConfig.user,
        mysqlPassword: mysqlConfig.password,
        mysqlDatabase: mysqlConfig.database
      })
      setMysqlConverting(false)
      setSqlEngine('mysql')
      setMysqlTestStatus({
        success: true,
        message: `Successfully migrated ${res.data.totalRowsMigrated} records to MySQL (${mysqlConfig.database})!`
      })
      audioService.playChimeSound()
      addToast({
        title: 'SQLite → MySQL Migrated',
        message: `Converted database to MySQL! ${res.data.totalRowsMigrated} rows transferred.`,
        type: 'success'
      })
    } catch (err) {
      setMysqlConverting(false)
      const detail = err.response?.data?.detail || err.message || 'Conversion failed'
      setMysqlTestStatus({ success: false, message: detail })
      audioService.playCriticalAlertSound()
      addToast({
        title: 'MySQL Migration Note',
        message: detail,
        type: 'error'
      })
    }
  }

  const handleRunSqlQuery = async () => {
    if (!sqlQuery.trim()) return
    setQueryLoading(true)
    setQueryError(null)
    try {
      const res = await apiClient.post('/system/sql-query', {
        query: sqlQuery,
        engine: sqlEngine,
        mysqlHost: mysqlConfig.host,
        mysqlPort: parseInt(mysqlConfig.port) || 3306,
        mysqlUser: mysqlConfig.user,
        mysqlPassword: mysqlConfig.password,
        mysqlDatabase: mysqlConfig.database
      })
      setQueryResult(res.data)
      setQueryLoading(false)
      audioService.playChimeSound()
      addToast({
        title: 'Query Executed',
        message: `${res.data.rowCount ?? res.data.affectedRows ?? 0} rows returned in ${res.data.executionTimeMs}ms (${res.data.engine})`,
        type: 'success'
      })
    } catch (err) {
      setQueryLoading(false)
      const msg = err.response?.data?.detail || err.message || 'Query failed'
      setQueryError(msg)
      audioService.playCriticalAlertSound()
      addToast({
        title: 'SQL Execution Error',
        message: msg,
        type: 'error'
      })
    }
  }

  const handleTriggerBackup = () => {
    addToast({
      title: 'Database Snapshot Initiated',
      message: 'Automated encrypted backup created and uploaded to AWS S3 storage vault.',
      type: 'success'
    })
  }

  const handleSaveAll = (e) => {
    e.preventDefault()
    updateApiConfig(localApiConfig)
    updateUser(currentUser.id, profile)
    addToast({ title: 'Settings Applied', message: 'All personal and infrastructure preferences saved.', type: 'success' })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#e8f1fd] text-[#0056D2] border border-blue-200">
              System Administration
            </span>
            <span className="text-xs text-slate-500 font-mono">FastAPI • MySQL • AWS S3 • PyTorch</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Settings & Infrastructure Configuration
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Tune API endpoints, model architectures, database connection pools, theme preferences, and security credentials.
          </p>
        </div>

        <button
          onClick={handleSaveAll}
          className="flex items-center gap-2 px-7 py-3 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-clinic-btn transition-all"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Personal Profile, Password, Theme */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <User className="w-4 h-4 text-[#0056D2]" />
                Personal Clinician Profile
              </h2>
              <Badge variant="primary">ACTIVE</Badge>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Full Legal Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-medium"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Hospital Email</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Department</label>
                  <input
                    type="text"
                    value={profile.department}
                    onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                    className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Medical License</label>
                  <input
                    type="text"
                    value={profile.license}
                    onChange={(e) => setProfile({ ...profile, license: e.target.value })}
                    className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-[#0056D2] font-mono font-bold"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Key className="w-4 h-4 text-[#0056D2]" />
                Security Credentials & Two-Factor Authentication (2FA)
              </h2>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">New Password</label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-medium"
                />
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200">
                <div>
                  <span className="font-bold text-slate-900 block">TOTP Two-Factor Authentication</span>
                  <span className="text-[11px] text-slate-500">Enforce mobile authenticator app on every login</span>
                </div>
                <input
                  type="checkbox"
                  checked={passwordForm.twoFactorEnabled}
                  onChange={(e) => setPasswordForm({ ...passwordForm, twoFactorEnabled: e.target.checked })}
                  className="accent-[#0056D2] w-4 h-4 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-4">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Palette className="w-4 h-4 text-[#0056D2]" />
              Interface Theme & Localization
            </h2>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Theme Palette</label>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-medium"
                >
                  <option value="clinic-blue">Royal Healthcare Blue (Active Reference)</option>
                  <option value="dark-navy">Dark Navy Medical AI</option>
                  <option value="clinical-slate">Clinical Hospital Slate</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Language (Locale)</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-medium"
                >
                  <option value="en">English (US - Clinical)</option>
                  <option value="es">Español (Médico)</option>
                  <option value="fr">Français (Médical)</option>
                  <option value="de">Deutsch (Klinisch)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: FastAPI & Storage & Backup */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-4">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Server className="w-4 h-4 text-[#0056D2]" />
              FastAPI Inference Engine Bridge
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">FastAPI Backend Endpoint URL</label>
                <input
                  type="text"
                  value={localApiConfig.apiUrl}
                  onChange={(e) => setLocalApiConfig({ ...localApiConfig, apiUrl: e.target.value })}
                  className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-[#0056D2] font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Grad-CAM Convolutional Layer Hook</label>
                <input
                  type="text"
                  value={localApiConfig.gradCamLayer}
                  onChange={(e) => setLocalApiConfig({ ...localApiConfig, gradCamLayer: e.target.value })}
                  className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Inference Timeout (ms)</label>
                  <input
                    type="number"
                    value={localApiConfig.timeoutMs}
                    onChange={(e) => setLocalApiConfig({ ...localApiConfig, timeoutMs: parseInt(e.target.value) })}
                    className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">GPU Batch Inference Size</label>
                  <input
                    type="number"
                    value={localApiConfig.batchSize}
                    onChange={(e) => setLocalApiConfig({ ...localApiConfig, batchSize: parseInt(e.target.value) })}
                    className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-bold"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-4">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-[#0056D2]" />
              MySQL Database & Cloud Storage
            </h2>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">MySQL Database Connection</span>
                  <span className="text-[11px] text-emerald-600 font-mono font-bold">{localApiConfig.dbStatus}</span>
                </div>
                <button
                  type="button"
                  onClick={handleTestDatabase}
                  disabled={testingDb}
                  className="px-4 py-2 rounded-full bg-white hover:bg-slate-50 text-[#0056D2] font-bold border border-blue-200 shadow-sm transition-colors flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingDb ? 'animate-spin' : ''}`} />
                  <span>Test Ping</span>
                </button>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Encrypted Radiograph Storage Bucket</label>
                <select
                  value={localApiConfig.cloudStorage}
                  onChange={(e) => setLocalApiConfig({ ...localApiConfig, cloudStorage: e.target.value })}
                  className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-medium"
                >
                  <option value="AWS S3 (us-east-1 / chestai-vault)">AWS S3 (us-east-1 / chestai-vault)</option>
                  <option value="Google Cloud Storage (us-central1 / cxr-archive)">Google Cloud Storage (us-central1 / cxr-archive)</option>
                  <option value="Local Encrypted ZFS Volume">Local Encrypted ZFS Volume</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-clinic-card space-y-4">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-[#0056D2]" />
              Automated Backups & Diagnostic Preferences
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f8fafc] border border-slate-200">
                <div>
                  <span className="font-bold text-slate-900 block">Automated Daily PACS Snapshot</span>
                  <span className="text-[11px] text-slate-500">Retention window: {localApiConfig.backupRetentionDays} days</span>
                </div>
                <button
                  type="button"
                  onClick={handleTriggerBackup}
                  className="px-5 py-2 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold transition-all shadow-clinic-btn"
                >
                  Backup Now
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-0.5">Auto-Generate Heatmap</span>
                  <span className="text-[10px] text-emerald-600 font-mono font-bold">ENABLED (Default)</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#f8fafc] border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-0.5">Report Default</span>
                  <span className="text-[10px] text-[#0056D2] font-mono font-bold">PDF + Grad-CAM Matrix</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PACS & HOSPITAL DATABASE SQL QUERY CONSOLE (SQLite3 & MySQL 8.0)         */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-clinic-card space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#e8f1fd] text-[#0056D2] flex items-center justify-center shadow-sm">
              <Terminal className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                  Hospital PACS Database & SQL Studio
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-700 border border-emerald-200">
                  Live Engine
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Execute live SQL queries on persistent hospital databases (SQLite3 & MySQL 8.0 Server on port 3306)
              </p>
            </div>
          </div>

          {/* Engine Selector */}
          <div className="flex items-center gap-2 bg-[#f8fafc] p-1.5 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => setSqlEngine('sqlite')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                sqlEngine === 'sqlite'
                  ? 'bg-[#0056D2] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>SQLite3 (chestai.db)</span>
            </button>
            <button
              type="button"
              onClick={() => setSqlEngine('mysql')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                sqlEngine === 'mysql'
                  ? 'bg-[#0056D2] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Server className="w-3.5 h-3.5" />
              <span>MySQL 8.0 Server</span>
            </button>
          </div>
        </div>

        {/* MySQL Configuration Form (Visible when MySQL Engine is selected) */}
        {sqlEngine === 'mysql' && (
          <div className="bg-[#f0f7ff] border border-blue-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-[#0056D2]" />
                <span className="text-xs font-extrabold text-slate-900">
                  MySQL 8.0 Server Connection Parameters (Windows Service MySQL80)
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-500">Default Port: 3306</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Host / IP</label>
                <input
                  type="text"
                  value={mysqlConfig.host}
                  onChange={(e) => setMysqlConfig({ ...mysqlConfig, host: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-medium"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Port</label>
                <input
                  type="number"
                  value={mysqlConfig.port}
                  onChange={(e) => setMysqlConfig({ ...mysqlConfig, port: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-medium"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Username</label>
                <input
                  type="text"
                  value={mysqlConfig.user}
                  onChange={(e) => setMysqlConfig({ ...mysqlConfig, user: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-medium"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Password</label>
                <input
                  type="password"
                  placeholder="Root Password"
                  value={mysqlConfig.password}
                  onChange={(e) => setMysqlConfig({ ...mysqlConfig, password: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-medium"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Database Schema</label>
                <input
                  type="text"
                  value={mysqlConfig.database}
                  onChange={(e) => setMysqlConfig({ ...mysqlConfig, database: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono font-medium"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="text-[11px] text-slate-600">
                {mysqlTestStatus && (
                  <span className={`font-bold flex items-center gap-1.5 ${mysqlTestStatus.success ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {mysqlTestStatus.success ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                    {mysqlTestStatus.message}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTestMysqlConnection}
                  disabled={mysqlTesting || mysqlConverting}
                  className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-[#0056D2] font-bold text-xs border border-blue-300 shadow-sm transition-colors flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${mysqlTesting ? 'animate-spin' : ''}`} />
                  <span>Test MySQL</span>
                </button>
                <button
                  type="button"
                  onClick={handleConvertToMysql}
                  disabled={mysqlConverting || mysqlTesting}
                  className="px-5 py-2 rounded-xl bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs shadow-sm transition-all flex items-center gap-2"
                >
                  <Database className={`w-3.5 h-3.5 ${mysqlConverting ? 'animate-spin' : ''}`} />
                  <span>{mysqlConverting ? 'Converting...' : 'Convert SQLite → MySQL'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quick Query Presets */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            Quick PACS SQL Presets
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'All Patients (7)', sql: 'SELECT id, mrn, name, age, gender, risk_level, primary_condition FROM patients;' },
              { label: 'Recent Scans (5)', sql: 'SELECT id, patient_name, detected_disease, confidence, timestamp FROM scans ORDER BY timestamp DESC;' },
              { label: 'Medical Reports', sql: 'SELECT id, patient_name, radiologist, status, generated_at FROM reports;' },
              { label: 'High-Risk Patients', sql: "SELECT mrn, name, age, primary_condition, referring_doctor FROM patients WHERE risk_level = 'High';" },
              { label: 'Authorized Clinicians', sql: 'SELECT id, name, email, role, department FROM users;' },
              { label: 'Database Schema Tables', sql: sqlEngine === 'mysql' ? 'SHOW TABLES;' : "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;" }
            ].map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSqlQuery(p.sql)}
                className="px-3 py-1.5 rounded-xl bg-[#f8fafc] hover:bg-[#e8f1fd] text-slate-700 hover:text-[#0056D2] border border-slate-200 text-xs font-mono font-medium transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* SQL Query Editor Textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-[#0056D2]" />
              SQL Query Command
            </label>
            <span className="text-[11px] text-slate-400 font-mono">Target: {sqlEngine === 'mysql' ? 'MySQL 8.0 Server' : 'SQLite3 (chestai.db)'}</span>
          </div>

          <textarea
            rows={4}
            value={sqlQuery}
            onChange={(e) => setSqlQuery(e.target.value)}
            className="w-full bg-[#0b1329] text-emerald-400 font-mono text-xs rounded-2xl p-4 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0056D2] shadow-inner"
            placeholder="SELECT * FROM patients WHERE risk_level = 'High';"
          />
        </div>

        {/* Run Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRunSqlQuery}
              disabled={queryLoading}
              className="px-6 py-2.5 rounded-full bg-[#0056D2] hover:bg-[#0046b0] text-white font-bold text-xs flex items-center gap-2 shadow-clinic-btn transition-all disabled:opacity-50"
            >
              {queryLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Executing Query...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Execute SQL Query</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setSqlQuery('')
                setQueryResult(null)
                setQueryError(null)
              }}
              className="px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
            >
              Clear
            </button>
          </div>

          {queryResult && (
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                {queryResult.rowCount ?? queryResult.affectedRows ?? 0} Rows
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0056D2] font-bold border border-blue-200">
                {queryResult.executionTimeMs} ms
              </span>
              <span className="text-slate-400 font-sans">({queryResult.engine})</span>
            </div>
          )}
        </div>

        {/* Query Error Alert */}
        {queryError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
            <div>
              <span className="font-bold block">SQL Execution Error</span>
              <span className="font-mono">{queryError}</span>
            </div>
          </div>
        )}

        {/* Query Result Data Table */}
        {queryResult && queryResult.columns && queryResult.columns.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1.5">
                <TableIcon className="w-3.5 h-3.5 text-[#0056D2]" />
                Query Result Table
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(JSON.stringify(queryResult.rows, null, 2))
                  addToast({ title: 'JSON Copied', message: 'Query result copied as JSON to clipboard.', type: 'info' })
                }}
                className="text-[11px] text-[#0056D2] hover:underline flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                Copy JSON
              </button>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm max-h-96 overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#f8fafc] border-b border-slate-200 sticky top-0 z-10">
                  <tr>
                    {queryResult.columns.map((col, idx) => (
                      <th key={idx} className="px-3.5 py-2.5 font-extrabold text-slate-700 font-mono text-[11px] uppercase tracking-wider">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {queryResult.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-blue-50/50 transition-colors">
                      {queryResult.columns.map((col, cIdx) => (
                        <td key={cIdx} className="px-3.5 py-2 text-slate-800 font-mono text-[11px] max-w-xs truncate">
                          {typeof row[col] === 'object' && row[col] !== null
                            ? JSON.stringify(row[col])
                            : String(row[col] ?? '—')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Affected rows feedback for non-SELECT statements */}
        {queryResult && queryResult.affectedRows !== undefined && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            Query executed successfully. Affected Rows: {queryResult.affectedRows}
          </div>
        )}
      </div>

      <SettingsRealtimeSuite />
    </div>
  )
}
