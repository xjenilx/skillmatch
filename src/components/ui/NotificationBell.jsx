import React, { useState, useRef, useEffect } from 'react'
import { Bell, CheckCheck, Info, CheckCircle, XCircle } from 'lucide-react'
import { useApp } from '../../context/AppContext'

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1)  return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

const typeIcon = {
  success: <CheckCircle size={13} className="text-emerald-500 flex-shrink-0" />,
  error:   <XCircle    size={13} className="text-red-500 flex-shrink-0" />,
  info:    <Info       size={13} className="text-blue-500 flex-shrink-0" />,
}

export function NotificationBell() {
  const { state, dispatch } = useApp()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const unread = state.notifications.filter(n => !n.read).length

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="relative p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 transition-colors"
        title="Notifications"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center pulse-dot">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 card shadow-xl z-50 animate-slide-down overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b divider">
            <span className="text-sm font-semibold text-heading">Notifications</span>
            {unread > 0 && (
              <button
                onClick={() => dispatch({ type: 'MARK_ALL_READ' })}
                className="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-800 font-medium"
              >
                <CheckCheck size={12} /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto">
            {state.notifications.length === 0 ? (
              <div className="py-8 text-center text-muted text-sm">No notifications yet</div>
            ) : (
              state.notifications.slice(0, 10).map(n => (
                <div
                  key={n.id}
                  onClick={() => dispatch({ type: 'MARK_NOTIFICATION_READ', id: n.id })}
                  className={`flex items-start gap-3 px-4 py-3 border-b divider last:border-0 cursor-pointer transition-colors ${
                    !n.read ? 'bg-brand-50/50 dark:bg-brand-900/20 hover:bg-brand-50 dark:hover:bg-brand-900/30' : 'hover:bg-slate-50 dark:hover:bg-slate-700/40'
                  }`}
                >
                  <div className="mt-0.5">{typeIcon[n.type] || typeIcon.info}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-heading leading-snug">{n.message}</p>
                    <p className="text-xs text-muted mt-0.5">{timeAgo(n.timestamp)}</p>
                  </div>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-brand-500 flex-shrink-0 mt-1" />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
