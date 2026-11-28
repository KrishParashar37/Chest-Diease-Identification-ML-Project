import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from '../components/layout/Layout'
import LoginPage from '../pages/Login/LoginPage'

// 15 Pages
import DashboardPage from '../pages/Dashboard/DashboardPage'
import UploadPage from '../pages/Upload/UploadPage'
import DetectionPage from '../pages/Detection/DetectionPage'
import ExplainableAIPage from '../pages/ExplainableAI/ExplainableAIPage'
import PatientsPage from '../pages/Patients/PatientsPage'
import HistoryPage from '../pages/History/HistoryPage'
import ReportsPage from '../pages/Reports/ReportsPage'
import AnalyticsPage from '../pages/Analytics/AnalyticsPage'
import ModelMonitoringPage from '../pages/ModelMonitoring/ModelMonitoringPage'
import DatasetPage from '../pages/Dataset/DatasetPage'
import TrainingPage from '../pages/Training/TrainingPage'
import UsersPage from '../pages/Users/UsersPage'
import NotificationsPage from '../pages/Notifications/NotificationsPage'
import SecurityPage from '../pages/Security/SecurityPage'
import SettingsPage from '../pages/Settings/SettingsPage'

export default function AppRoutes() {
  return (
    <Routes>
      {/* Clinician Portal Login Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Main Clinical SPA Layout (15 Dedicated Routes) */}
      <Route path="/" element={<Layout />}>
        {/* 15 Dedicated Routes */}
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="detection" element={<DetectionPage />} />
        <Route path="explainable-ai" element={<ExplainableAIPage />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="model-monitoring" element={<ModelMonitoringPage />} />
        <Route path="datasets" element={<DatasetPage />} />
        <Route path="training" element={<TrainingPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="security" element={<SecurityPage />} />
        <Route path="settings" element={<SettingsPage />} />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  )
}
