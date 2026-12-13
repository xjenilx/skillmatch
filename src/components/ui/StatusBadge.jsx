import React from 'react'

const STATUS_CONFIG = {
  applied:    { label: 'Applied',     class: 'bg-blue-50 text-blue-700 ring-blue-200'     },
  reviewing:  { label: 'Reviewing',   class: 'bg-amber-50 text-amber-700 ring-amber-200'  },
  interviewed:{ label: 'Interviewed', class: 'bg-purple-50 text-purple-700 ring-purple-200'},
  offer:      { label: '🎉 Offer',    class: 'bg-emerald-50 text-emerald-700 ring-emerald-200'},
  rejected:   { label: 'Not Selected',class: 'bg-slate-100 text-slate-500 ring-slate-200' },
}

export function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.applied
  return (
    <span className={`badge ring-1 ${cfg.class}`}>
      {cfg.label}
    </span>
  )
}

export const STATUS_OPTIONS = Object.entries(STATUS_CONFIG).map(([value, { label }]) => ({ value, label }))
