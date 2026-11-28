import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../utils/cn'

export default function StatCard({
  title,
  value,
  subvalue,
  change,
  isPositive,
  icon: Icon,
  badgeText,
  className,
  onClick
}) {
  return (
    <motion.div
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      onClick={onClick}
      className={cn(
        'bg-white rounded-2xl p-5 border border-slate-200/90 shadow-clinic-card transition-all cursor-pointer group hover:border-blue-300 hover:shadow-clinic-hover relative overflow-hidden',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">{value}</h3>
            {subvalue && <span className="text-xs text-slate-500 font-medium">{subvalue}</span>}
          </div>
        </div>

        {Icon && (
          <div className="p-3 rounded-2xl bg-[#e8f1fd] text-[#0056D2] border border-blue-100 group-hover:scale-105 group-hover:bg-[#0056D2] group-hover:text-white transition-all shadow-sm">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        {change !== undefined && (
          <div className="flex items-center gap-1.5 font-semibold">
            <span
              className={cn(
                'px-2 py-0.5 rounded-full text-[11px] font-bold',
                isPositive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
              )}
            >
              {isPositive ? '↑ +' : '↓ -'}{Math.abs(change)}%
            </span>
            <span className="text-slate-500 font-normal">vs last cycle</span>
          </div>
        )}
        {badgeText && (
          <span className="text-[11px] text-[#0056D2] font-semibold bg-[#e8f1fd] px-2.5 py-0.5 rounded-full border border-blue-200/70">
            {badgeText}
          </span>
        )}
      </div>
    </motion.div>
  )
}
