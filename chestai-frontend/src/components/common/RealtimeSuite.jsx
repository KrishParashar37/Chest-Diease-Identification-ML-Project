import React from 'react'
import { Radio, WifiOff } from 'lucide-react'

/**
 * Shared container for each page's 6 Real-Time Working Features.
 */
export function RealtimeSection({ title, subtitle, connected, badgeText = '6 Live Features Active', children }) {
  return (
    <section className="rounded-3xl border border-blue-200/80 bg-gradient-to-br from-white via-blue-50/30 to-slate-50 p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200/70">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                connected
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-amber-100 text-amber-700'
              }`}
            >
              {connected ? (
                <>
                  <Radio className="w-3 h-3 animate-pulse" />
                  LIVE SSE
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3" />
                  POLLING / OFFLINE
                </>
              )}
            </span>
            <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
          </div>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <span className="px-3 py-1 rounded-full bg-[#0056D2]/10 text-[#0056D2] text-xs font-bold">
          {badgeText}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {children}
      </div>
    </section>
  )
}

export function RealtimeFeatureCard({ number, title, status, icon: Icon, children }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-sm flex flex-col justify-between gap-3">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[#0056D2]/10 text-[#0056D2] text-xs font-extrabold flex items-center justify-center">
              {number}
            </span>
            {Icon && <Icon className="w-4 h-4 text-[#0056D2]" />}
            <h3 className="text-sm font-bold text-slate-800">{title}</h3>
          </div>
          {status && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {status}
            </span>
          )}
        </div>
        <div className="text-xs text-slate-600 space-y-2">{children}</div>
      </div>
    </div>
  )
}
