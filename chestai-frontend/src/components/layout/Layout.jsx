import React from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import ToastContainer from '../common/ToastContainer'
import QuickUploadModal from './QuickUploadModal'
import RagChatbot from '../chat/RagChatbot'
import StatEmergencyBanner from '../common/StatEmergencyBanner'
import { useStore } from '../../store/useStore'
import { cn } from '../../utils/cn'

export default function Layout() {
  const { sidebarCollapsed, pacsMidnightMode } = useStore()

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col font-sans transition-colors duration-300',
        pacsMidnightMode
          ? 'bg-slate-950 text-slate-100'
          : 'bg-[#f4f8fd] bg-clinic-pattern text-slate-800'
      )}
    >
      {/* Feature 5: STAT Emergency Banner */}
      <StatEmergencyBanner />

      {/* Fixed Sidebar */}
      <Sidebar />

      {/* Main App Container */}
      <div
        className={cn(
          'flex-1 flex flex-col transition-all duration-300 ease-in-out min-h-screen',
          sidebarCollapsed ? 'ml-20' : 'ml-64'
        )}
      >
        <Navbar />

        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>

        <footer
          className={cn(
            'px-6 py-4 border-t text-center text-xs flex flex-col sm:flex-row items-center justify-between gap-2 transition-colors',
            pacsMidnightMode
              ? 'bg-slate-900 border-slate-800 text-slate-400'
              : 'bg-white border-slate-200/80 text-slate-500'
          )}
        >
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0056D2]"></span>
            <span className={cn('font-semibold', pacsMidnightMode ? 'text-slate-200' : 'text-slate-700')}>
              ChestAI Clinical Diagnostic System v2.4 • HIPAA Compliant
            </span>
          </div>
          <div className="text-[11px] opacity-80">
            Excellence in AI Healthcare With Compassionate Care • Professional Radiologist Verification Required
          </div>
        </footer>
      </div>

      <ToastContainer />
      <QuickUploadModal />
      <RagChatbot />
    </div>
  )
}
