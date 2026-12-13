import React from 'react'
import { CheckCircle, XCircle, Info, X, AlertTriangle } from 'lucide-react'
import { useApp } from '../../context/AppContext'

export function Notification() {
  const { state, dispatch } = useApp()
  const n = state.notification
  if (!n) return null

  const styles = {
    success: { bg: 'bg-white dark:bg-slate-800 border-l-4 border-emerald-500', icon: CheckCircle, iconCls: 'text-emerald-500', text: 'text-slate-800 dark:text-slate-100' },
    error:   { bg: 'bg-white dark:bg-slate-800 border-l-4 border-red-500',     icon: XCircle,     iconCls: 'text-red-500',     text: 'text-slate-800 dark:text-slate-100' },
    info:    { bg: 'bg-white dark:bg-slate-800 border-l-4 border-blue-500',    icon: Info,        iconCls: 'text-blue-500',    text: 'text-slate-800 dark:text-slate-100' },
    warning: { bg: 'bg-white dark:bg-slate-800 border-l-4 border-amber-500',   icon: AlertTriangle,iconCls:'text-amber-500',  text: 'text-slate-800 dark:text-slate-100' },
  }
  const s = styles[n.type] || styles.info
  const Icon = s.icon

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-slide-up max-w-sm w-full">
      <div className={`flex items-start gap-3 px-4 py-3.5 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-700 ${s.bg}`}>
        <Icon size={18} className={`mt-0.5 flex-shrink-0 ${s.iconCls}`} />
        <p className={`text-sm font-medium flex-1 leading-snug ${s.text}`}>{n.message}</p>
        <button
          onClick={() => dispatch({ type: 'CLEAR_NOTIFY' })}
          className="flex-shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  )
}
