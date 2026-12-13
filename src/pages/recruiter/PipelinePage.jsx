import React, { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Users, ChevronRight, MapPin, GripVertical, Plus } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch } from '../../lib/skillEngine'
import { MatchScoreRing } from '../../components/ui/MatchScore'
import { StatusBadge } from '../../components/ui/StatusBadge'

const COLUMNS = [
  { id: 'applied',     label: 'Applied',     color: 'bg-blue-500',    light: 'bg-blue-50 dark:bg-blue-900/20',   border: 'border-blue-200 dark:border-blue-800'   },
  { id: 'reviewing',   label: 'Reviewing',   color: 'bg-amber-500',   light: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800' },
  { id: 'interviewed', label: 'Interviewed', color: 'bg-purple-500',  light: 'bg-purple-50 dark:bg-purple-900/20',border: 'border-purple-200 dark:border-purple-800'},
  { id: 'offer',       label: 'Offer',       color: 'bg-emerald-500', light: 'bg-emerald-50 dark:bg-emerald-900/20',border:'border-emerald-200 dark:border-emerald-800'},
  { id: 'rejected',    label: 'Rejected',    color: 'bg-slate-400',   light: 'bg-slate-50 dark:bg-slate-800/60', border: 'border-slate-200 dark:border-slate-700' },
]

export function PipelinePage() {
  const { state, dispatch, notify } = useApp()
  const navigate = useNavigate()
  const { applications, jobs, seekers, currentUser } = state

  const myJobs = jobs.filter(j => j.recruiter_id === currentUser?.id)
  const myApps = applications.filter(a => myJobs.some(j => j.id === a.job_id))

  const [selectedJob, setSelectedJob] = useState('all')
  const [dragging,    setDragging]    = useState(null) // { appId }
  const [dragOver,    setDragOver]    = useState(null) // columnId

  const enriched = useMemo(() => {
    const sourceApps = selectedJob === 'all'
      ? myApps
      : myApps.filter(a => a.job_id === selectedJob)

    return sourceApps.map(app => {
      const job    = jobs.find(j => j.id === app.job_id)
      const seeker = seekers.find(s => s.id === app.seeker_id) || { name: 'Unknown', skills: [], avatar_color: 'bg-slate-400', title: '' }
      const { score } = computeMatch(seeker.skills || [], job?.required_skills || [])
      return { ...app, job, seeker, score }
    })
  }, [myApps, selectedJob, jobs, seekers])

  const byColumn = useMemo(() => {
    const cols = {}
    COLUMNS.forEach(c => { cols[c.id] = [] })
    enriched.forEach(app => {
      if (cols[app.status]) cols[app.status].push(app)
    })
    Object.keys(cols).forEach(k => cols[k].sort((a, b) => b.score - a.score))
    return cols
  }, [enriched])

  const handleDrop = (columnId) => {
    if (!dragging || dragging.status === columnId) { setDragging(null); setDragOver(null); return }
    dispatch({ type: 'UPDATE_APPLICATION_STATUS', id: dragging.appId, status: columnId })
    notify(`Moved to ${COLUMNS.find(c => c.id === columnId)?.label}`)
    setDragging(null)
    setDragOver(null)
  }

  return (
    <div className="max-w-full px-4 sm:px-6 py-8 animate-fade-in">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-heading mb-1">Hiring Pipeline</h1>
            <p className="text-sm text-muted">Drag & drop applicants between stages. Sorted by match score within each column.</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              className="input w-auto text-sm"
              value={selectedJob}
              onChange={e => setSelectedJob(e.target.value)}
            >
              <option value="all">All Jobs ({myJobs.length})</option>
              {myJobs.map(j => (
                <option key={j.id} value={j.id}>{j.title}</option>
              ))}
            </select>
            <Link to="/recruiter/post" className="btn-primary text-sm gap-1.5">
              <Plus size={14} /> New Job
            </Link>
          </div>
        </div>

        {enriched.length === 0 ? (
          <div className="card py-16 text-center">
            <Users size={32} className="text-slate-300 mx-auto mb-3" />
            <p className="font-medium text-heading mb-1">No applicants yet</p>
            <p className="text-sm text-muted mb-4">Post jobs and applicants will appear here as cards you can drag between stages.</p>
            <Link to="/recruiter/post" className="btn-primary">Post a Job</Link>
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4" style={{ minHeight: '70vh' }}>
            {COLUMNS.map(col => {
              const cards = byColumn[col.id] || []
              const isOver = dragOver === col.id
              return (
                <div
                  key={col.id}
                  className={`flex-shrink-0 w-72 flex flex-col rounded-2xl border-2 transition-all duration-150 ${
                    isOver ? `${col.border} scale-[1.01] shadow-lg` : 'border-transparent'
                  }`}
                  onDragOver={e => { e.preventDefault(); setDragOver(col.id) }}
                  onDragLeave={() => setDragOver(null)}
                  onDrop={() => handleDrop(col.id)}
                >
                  {/* Column header */}
                  <div className={`${col.light} rounded-t-2xl px-4 py-3 flex items-center justify-between border-b ${col.border}`}>
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${col.color}`} />
                      <span className="font-semibold text-sm text-heading">{col.label}</span>
                    </div>
                    <span className="text-xs font-bold text-muted bg-white dark:bg-slate-700 px-2 py-0.5 rounded-full">
                      {cards.length}
                    </span>
                  </div>

                  {/* Cards */}
                  <div className={`flex-1 p-2 space-y-2 rounded-b-2xl ${col.light} ${isOver ? 'bg-opacity-80' : ''}`}>
                    {cards.map(app => (
                      <PipelineCard
                        key={app.id}
                        app={app}
                        onDragStart={() => setDragging({ appId: app.id, status: app.status })}
                        onDragEnd={() => { setDragging(null); setDragOver(null) }}
                        isDragging={dragging?.appId === app.id}
                        onStatusChange={(status) => {
                          dispatch({ type: 'UPDATE_APPLICATION_STATUS', id: app.id, status })
                          notify(`Moved to ${COLUMNS.find(c => c.id === status)?.label}`)
                        }}
                      />
                    ))}
                    {cards.length === 0 && (
                      <div className={`border-2 border-dashed rounded-xl p-6 text-center text-xs text-muted ${
                        isOver ? `${col.border} bg-white/50 dark:bg-white/5` : 'border-slate-200 dark:border-slate-700'
                      }`}>
                        {isOver ? '📥 Drop here' : 'No applicants'}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function PipelineCard({ app, onDragStart, onDragEnd, isDragging, onStatusChange }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { job, seeker, score, status } = app

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-3 cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-all select-none ${
        isDragging ? 'opacity-40 scale-95' : ''
      }`}
    >
      <div className="flex items-start gap-2 mb-2">
        <GripVertical size={12} className="text-slate-300 mt-1 flex-shrink-0" />
        <div className={`w-6 h-6 rounded-full ${seeker.avatar_color || 'bg-brand-500'} flex items-center justify-center flex-shrink-0`}>
          <span className="text-white text-xs font-bold">{seeker.name?.charAt(0)}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-heading truncate">{seeker.name}</p>
          <p className="text-xs text-muted truncate">{seeker.title}</p>
        </div>
        <MatchScoreRing score={score} size="sm" />
      </div>

      {job && (
        <p className="text-xs text-muted truncate mb-2 pl-4">
          {job.title} · {job.company}
        </p>
      )}

      {/* Quick move menu */}
      <div className="relative pl-4">
        <button
          onClick={() => setMenuOpen(v => !v)}
          onBlur={() => setTimeout(() => setMenuOpen(false), 150)}
          className="text-xs text-brand-600 dark:text-brand-400 hover:underline font-medium"
        >
          Move stage ▾
        </button>
        {menuOpen && (
          <div className="absolute bottom-full left-0 mb-1 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 py-1 z-10 animate-slide-down">
            {COLUMNS.filter(c => c.id !== status).map(col => (
              <button
                key={col.id}
                onMouseDown={() => { onStatusChange(col.id); setMenuOpen(false) }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-heading hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                <span className={`w-2 h-2 rounded-full ${col.color}`} />
                {col.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
