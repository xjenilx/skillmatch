import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase, CalendarDays, Building2, TrendingUp, Clock,
  CheckCircle, Trash2, MessageSquare, ChevronDown, ChevronUp,
  FileText, ExternalLink, Trophy, Frown, Search, X
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch } from '../../lib/skillEngine'
import { MatchBadge } from '../../components/ui/MatchScore'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { EmptyState } from '../../components/ui/EmptyState'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'

const STATUS_FILTERS = ['All', 'applied', 'reviewing', 'interviewed', 'offer', 'rejected']
const STATUS_STEP    = { applied: 0, reviewing: 1, interviewed: 2, offer: 3, rejected: -1 }

const STATUS_META = {
  applied:     { emoji: '📨', tip: 'Your application was received. Hang tight.' },
  reviewing:   { emoji: '🔍', tip: 'The recruiter is looking at your profile now.' },
  interviewed: { emoji: '🤝', tip: "You made it to interviews — nice work. Prep well." },
  offer:       { emoji: '🎉', tip: "You got an offer! Take your time to evaluate it." },
  rejected:    { emoji: '😔', tip: "Not this time. Use the skill gap view to level up." },
}

export function ApplicationsPage() {
  const { state, dispatch, notify } = useApp()
  const { applications, jobs, currentUser } = state

  const [filter, setFilter]         = useState('All')
  const [sortBy, setSortBy]         = useState('date')
  const [search, setSearch]         = useState('')
  const [expanded, setExpanded]     = useState(null)
  const [withdrawId, setWithdrawId] = useState(null)
  const [noteEdit, setNoteEdit]     = useState({}) // { appId: draft }

  const myApps = useMemo(
    () => applications.filter(a => a.seeker_id === currentUser?.id),
    [applications, currentUser?.id]
  )

  const filtered = useMemo(() => {
    let r = filter === 'All' ? myApps : myApps.filter(a => a.status === filter)

    // Search by company or job title
    if (search) {
      const q = search.toLowerCase()
      r = r.filter(a => {
        const job = jobs.find(j => j.id === a.job_id)
        return job
          ? job.title.toLowerCase().includes(q) || job.company.toLowerCase().includes(q)
          : false
      })
    }

    if (sortBy === 'date')   return [...r].sort((a, b) => new Date(b.applied_at) - new Date(a.applied_at))
    if (sortBy === 'status') return [...r].sort((a, b) => (STATUS_STEP[b.status] ?? -1) - (STATUS_STEP[a.status] ?? -1))
    if (sortBy === 'score') {
      return r.map(a => {
        const job = jobs.find(j => j.id === a.job_id)
        const { score } = job ? computeMatch(currentUser?.skills || [], job.required_skills) : { score: 0 }
        return { ...a, _score: score }
      }).sort((a, b) => b._score - a._score)
    }
    return r
  }, [myApps, filter, search, sortBy, jobs, currentUser?.skills])

  const stats = {
    total:      myApps.length,
    active:     myApps.filter(a => !['rejected'].includes(a.status)).length,
    interviews: myApps.filter(a => a.status === 'interviewed').length,
    offers:     myApps.filter(a => a.status === 'offer').length,
  }

  const handleWithdraw = (id) => {
    dispatch({ type: 'WITHDRAW_APPLICATION', id })
    notify('Application withdrawn.', 'info')
  }

  const saveNote = (appId, note) => {
    dispatch({ type: 'UPDATE_APPLICATION_NOTE', id: appId, note })
    setNoteEdit(prev => { const n = { ...prev }; delete n[appId]; return n })
    notify('Note saved.')
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-heading mb-1">My Applications</h1>
          <p className="text-sm text-muted">Track every application and its status in real time.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Search */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-9 text-sm w-52"
              placeholder="Search role or company…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X size={13} />
              </button>
            )}
          </div>
          <select
            className="input w-auto text-sm"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
          >
            <option value="date">Sort: Date Applied</option>
            <option value="status">Sort: Status</option>
            <option value="score">Sort: Match Score</option>
          </select>
        </div>
      </div>
      {/* Stats strip */}
      {myApps.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total',      value: stats.total,      icon: Briefcase,   color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30'      },
            { label: 'Active',     value: stats.active,     icon: TrendingUp,  color: 'text-green-600 bg-green-50 dark:bg-green-900/30'    },
            { label: 'Interviews', value: stats.interviews, icon: Clock,       color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/30' },
            { label: 'Offers 🎉',  value: stats.offers,     icon: Trophy,      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30'},
          ].map(s => (
            <div key={s.label} className="card p-4 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}>
                <s.icon size={16} className={s.color.split(' ')[0]} />
              </div>
              <div>
                <div className="text-xl font-bold text-heading">{s.value}</div>
                <div className="text-xs text-muted">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-1.5 mb-6 overflow-x-auto pb-1 flex-wrap">
        {STATUS_FILTERS.map(f => {
          const count = f === 'All' ? myApps.length : myApps.filter(a => a.status === f).length
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                filter === f
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-muted hover:border-brand-300 hover:text-brand-600'
              }`}
            >
              {f === 'All' ? 'All' : STATUS_META[f]?.emoji + ' ' + f.charAt(0).toUpperCase() + f.slice(1)}
              <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${filter === f ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={filter === 'All' ? 'No applications yet' : `No ${filter} applications`}
          description={filter === 'All' ? 'Browse jobs and hit Apply to track your applications here.' : `You have no applications with "${filter}" status right now.`}
          action={filter === 'All' ? <Link to="/jobs" className="btn-primary">Browse Jobs</Link> : <button onClick={() => setFilter('All')} className="btn-secondary">Show all</button>}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(app => {
            const job = jobs.find(j => j.id === app.job_id)
            if (!job) return null
            const { score } = computeMatch(currentUser?.skills || [], job.required_skills)
            return (
              <ApplicationCard
                key={app.id}
                app={app}
                job={job}
                score={score}
                isExpanded={expanded === app.id}
                onToggle={() => setExpanded(expanded === app.id ? null : app.id)}
                onWithdraw={() => setWithdrawId(app.id)}
                noteEdit={noteEdit[app.id]}
                onNoteChange={v => setNoteEdit(prev => ({ ...prev, [app.id]: v }))}
                onNoteSave={() => saveNote(app.id, noteEdit[app.id])}
              />
            )
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!withdrawId}
        onClose={() => setWithdrawId(null)}
        onConfirm={() => handleWithdraw(withdrawId)}
        title="Withdraw Application"
        message="Are you sure you want to withdraw this application? This cannot be undone."
        confirmLabel="Withdraw"
        danger
      />
    </div>
  )
}

function ApplicationCard({ app, job, score, isExpanded, onToggle, onWithdraw, noteEdit, onNoteChange, onNoteSave }) {
  const step  = STATUS_STEP[app.status]
  const steps = ['Applied', 'Reviewing', 'Interviewed', 'Offer']
  const meta  = STATUS_META[app.status]

  return (
    <div className={`card overflow-hidden transition-all ${app.status === 'offer' ? 'ring-2 ring-emerald-400 dark:ring-emerald-600' : ''}`}>
      {/* Offer banner */}
      {app.status === 'offer' && (
        <div className="bg-emerald-500 text-white text-xs font-semibold text-center py-1.5 tracking-wide">
          🎉 Congratulations — you received an offer!
        </div>
      )}

      {/* Summary row */}
      <div className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div className={`w-12 h-12 rounded-xl ${job.company_color || 'bg-slate-700'} flex items-center justify-center flex-shrink-0`}>
            <span className="text-white font-bold text-lg">{job.company_logo}</span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
              <div>
                <Link to={`/jobs/${job.id}`} className="font-semibold text-heading hover:text-brand-600 transition-colors">
                  {job.title}
                </Link>
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted mt-0.5">
                  <span className="flex items-center gap-1"><Building2 size={11} />{job.company}</span>
                  <span className="flex items-center gap-1"><CalendarDays size={11} />Applied {new Date(app.applied_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  {job.salary && <span className="text-emerald-600 dark:text-emerald-400 font-medium">{job.salary}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <MatchBadge score={score} />
                <StatusBadge status={app.status} />
              </div>
            </div>

            {/* Status tip */}
            {meta && (
              <p className="text-xs text-muted italic mt-1">{meta.emoji} {meta.tip}</p>
            )}

            {app.cover_note && (
              <p className="text-xs text-muted mt-1.5 line-clamp-1 italic">"{app.cover_note}"</p>
            )}

            {/* Progress stepper */}
            {app.status !== 'rejected' && (
              <div className="mt-4">
                <div className="flex items-center">
                  {steps.map((s, i) => (
                    <React.Fragment key={s}>
                      <div className="flex flex-col items-center">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                          i < step  ? 'bg-brand-600 border-brand-600 text-white' :
                          i === step ? 'bg-brand-600 border-brand-600 text-white scale-110 shadow-md shadow-brand-200' :
                                       'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-400'
                        }`}>
                          {i < step ? <CheckCircle size={12} /> : i + 1}
                        </div>
                        <span className={`text-xs mt-1 font-medium ${i <= step ? 'text-brand-600 dark:text-brand-400' : 'text-muted'}`}>{s}</span>
                      </div>
                      {i < steps.length - 1 && (
                        <div className={`flex-1 h-0.5 mb-5 mx-1 transition-colors ${i < step ? 'bg-brand-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}

            {app.status === 'rejected' && (
              <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                <Frown size={13} className="text-slate-400" />
                <span>Not selected this time. </span>
                <Link to="/skill-gap" className="text-brand-600 hover:underline">Check your skill gaps →</Link>
              </div>
            )}
          </div>
        </div>

        {/* Expand toggle */}
        <button
          onClick={onToggle}
          className="mt-3 w-full flex items-center justify-center gap-1 text-xs text-muted hover:text-brand-600 transition-colors pt-3 border-t border-slate-100 dark:border-slate-700"
        >
          {isExpanded ? <><ChevronUp size={13} /> Hide details</> : <><ChevronDown size={13} /> Show details & notes</>}
        </button>
      </div>

      {/* Expanded panel */}
      {isExpanded && (
        <div className="border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-5 space-y-4 animate-fade-in">
          {/* Cover note */}
          {app.cover_note && (
            <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-600">
              <p className="text-xs font-semibold text-muted mb-1 flex items-center gap-1"><MessageSquare size={11} /> Your cover note</p>
              <p className="text-sm text-slate-700 dark:text-slate-300 italic leading-relaxed">"{app.cover_note}"</p>
            </div>
          )}

          {/* Personal notes */}
          <div>
            <label className="label text-xs flex items-center gap-1.5"><FileText size={11} /> Private notes (only you see this)</label>
            <textarea
              className="input resize-none text-sm"
              rows={2}
              placeholder="Add private notes about this application, interview prep, follow-up reminders…"
              value={noteEdit !== undefined ? noteEdit : (app.personal_note || '')}
              onChange={e => onNoteChange(e.target.value)}
            />
            {noteEdit !== undefined && (
              <div className="flex gap-2 mt-2">
                <button className="btn-primary text-xs py-1" onClick={onNoteSave}>Save note</button>
                <button className="btn-secondary text-xs py-1" onClick={() => onNoteChange(undefined)}>Cancel</button>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2 pt-1">
            <Link to={`/jobs/${job.id}`} className="btn-secondary text-xs gap-1.5 py-1.5">
              <ExternalLink size={12} /> View Job
            </Link>
            {app.status === 'applied' && (
              <button onClick={onWithdraw} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-red-600 border border-red-200 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20 transition-colors">
                <Trash2 size={12} /> Withdraw
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
