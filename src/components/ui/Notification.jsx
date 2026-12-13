import React from 'react'
import { CheckCircle, XCircle, Info, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'

export function Notification() {
  const { state, dispatch } = useApp()
  const n = state.notification
  if (!n) return null

  const styles = {
    success: { bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-800', Icon: CheckCircle, iconClass: 'text-emerald-500' },
    error:   { bg: 'bg-red-50 border-red-200',         text: 'text-red-800',     Icon: XCircle,     iconClass: 'text-red-500'     },
    info:    { bg: 'bg-blue-50 border-blue-200',        text: 'text-blue-800',    Icon: Info,         iconClass: 'text-blue-500'    },
  }
  const s = styles[n.type] || styles.info
  const { Icon } = s

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-up max-w-sm">
      <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg ${s.bg}`}>
        <Icon size={18} className={`mt-0.5 flex-shrink-0 ${s.iconClass}`} />
        <p className={`text-sm font-medium flex-1 ${s.text}`}>{n.message}</p>
        <button
          onClick={() => dispatch({ type: 'CLEAR_NOTIFY' })}
          className={`flex-shrink-0 ${s.text} opacity-60 hover:opacity-100`}
        >
          <X size={14} />
        </button>
      </div>
    </div>
  )
}
