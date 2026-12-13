import React, { useState, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft, Users, Trophy, ChevronDown, CheckCircle, XCircle,
  MapPin, Sparkles, Mail, StickyNote, Download, Search,
  Star, StarOff, Filter
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch, rankByScore } from '../../lib/skillEngine'
import { MatchScoreRing, MatchScoreBar } from '../../components/ui/MatchScore'
import { SkillPill } from '../../components/ui/SkillPill'
import { StatusBadge, STATUS_OPTIONS } from '../../components/ui/StatusBadge'
import { EmptyState } from '../../components/ui/EmptyState'
import { Modal } from '../../components/ui/Modal'

export function ApplicantsPage() {
  const { id } = useParams()
  const { state, dispatch, notify } = useApp()
  const navigate = useNavigate()

  const job          = state.jobs.find(j => j.id === id)
  const applications = state.applications.filter(a => a.job_id === id)

  const [expanded,      setExpanded]      = useState(null)
  const [statusFilter,  setStatusFilter]  = useState('All')
  const [search,        setSearch]        = useState('')
  const [minScore,      setMinScore]      = useState(0)
  const [starred,       setStarred]       = useState([])
  const [emailDraft,    setEmailDraft]    = useState(null)  // { app, template }
  const [recruiterNotes,setRecruiterNotes]= useState({})    // { appId: text }
  const [bulkSelected,  setBulkSelected] = useState([])
  const [bulkStatus,    setBulkStatus]   = useState('')
  const [showStarred,   setShowStarred]  = useState(false)

  const enriched = useMemo(() => {
    return applications.map(app => {
      const seeker = state.seekers.find(s => s.id === app.seeker_id) || {
        id: app.seeker_id, name: 'Anonymous Seeker', title: 'Job Seeker',
        skills: [], avatar_color: 'bg-slate-400', location: 'Unknown',
      }
      const { score, matched, missing } = computeMatch(seeker.skills || [], job?.required_skills || [])
      return { ...app, seeker, score, matched, missing }
    })
  }, [applications, state.seekers, job])

  const ranked = useMemo(() => {
    let r = enriched.filter(a => {
      if (statusFilter !== 'All' && a.status !== statusFilter) return false
      if (a.score < minScore) return false
      if (showStarred && !starred.includes(a.id)) return false
      if (search) {
        const q = search.toLowerCase()
        return a.seeker.name?.toLowerCase().includes(q) || a.seeker.title?.toLowerCase().includes(q)
      }
      return true
    })
    return rankByScore(r)
  }, [enriched, statusFilter, minScore, search, showStarred, starred])

  const handleStatusChange = (appId, status) => {
    dispatch({ type: 'UPDATE_APPLICATION_STATUS', id: appId, status })
    notify(`Status updated to "${status}".`)
  }

  const handleBulkStatus = () => {
    if (!bulkStatus || bulkSelected.length === 0) return
    bulkSelected.forEach(id => dispatch({ type: 'UPDATE_APPLICATION_STATUS', id, status: bulkStatus }))
    notify(`Updated ${bulkSelected.length} applicants to "${bulkStatus}".`)
    setBulkSelected([])
    setBulkStatus('')
  }

  const toggleStar = (id) => setStarred(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const toggleBulk = (id) => setBulkSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  const EMAIL_TEMPLATES = {
    interview: (name, title) => `Hi ${name},\n\nThank you for applying to our ${title} role. We were impressed by your profile and would love to schedule an interview.\n\nPlease reply with your availability for a 30-minute call this week.\n\nBest regards`,
    offer:     (name, title) => `Hi ${name},\n\nCongratulations! We're thrilled to extend an offer for the ${title} position.\n\nWe'll follow up shortly with the full offer letter and next steps.\n\nBest regards`,
    reject:    (name, title) => `Hi ${name},\n\nThank you for taking the time to apply for our ${title} role. After careful consideration, we've decided to move forward with other candidates at this time.\n\nWe'll keep your profile on file and wish you the best in your search.\n\nBest regards`,
  }

  const exportCSV = () => {
    const rows = [['Name','Title','Location','Score','Status','Applied','Skills']]
    ranked.forEach(a => {
      rows.push([a.seeker.name, a.seeker.title, a.seeker.location, a.score + '%', a.status, a.applied_at, (a.seeker.skills || []).join('; ')])
    })
    const csv  = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = `applicants-${job?.title?.replace(/ /g,'-')}.csv`; a.click()
    URL.revokeObjectURL(url)
    notify('Exported as CSV!')
  }

  if (!job) return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <p className="text-muted mb-4">Job not found.</p>
      <Link to="/recruiter/jobs" className="btn-primary">Back to Jobs</Link>
    </div>
  )

  const topScore = ranked[0]?.score || 0
  const avgScore = enriched.length ? Math.round(enriched.reduce((s, a) => s + a.score, 0) / enriched.length) : 0

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <button onClick={() => navigate(-1)} className="btn-ghost text-muted">
          <ArrowLeft size={16} /> Back to jobs
        </button>
        <button onClick={exportCSV} className="btn-secondary text-xs gap-1.5">
          <Download size={13} /> Export CSV
        </button>
      </div>

      {/* Job header */}
      <div className="card p-5 mb-6">
        <div className="flex items-center gap-4 flex-wrap">
          <div className={`w-14 h-14 rounded-2xl ${job.company_color || 'bg-slate-700'} flex items-center justify-center`}>
            <span className="text-white font-bold text-2xl">{job.company_logo}</span>
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-heading">{job.title}</h1>
            <p className="text-sm text-muted">{job.company} · {job.location} · {job.type}</p>
          </div>
          <div className="flex gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-heading">{enriched.length}</div>
              <div className="text-xs text-muted">Applicants</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-emerald-600">{topScore}%</div>
              <div className="text-xs text-muted">Top score</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-brand-600">{avgScore}%</div>
              <div className="text-xs text-muted">Avg score</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total',      value: enriched.length,                            color: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600'   },
          { label: 'Top 70%+',   value: enriched.filter(a => a.score >= 70).length, color: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600' },
          { label: 'Starred',    value: starred.length,                             color: 'bg-amber-50 dark:bg-amber-900/30 text-amber-600' },
          { label: 'Offers',     value: enriched.filter(a => a.status === 'offer').length, color: 'bg-purple-50 dark:bg-purple-900/30 text-purple-600' },
        ].map(s => (
          <div key={s.label} className={`card p-4 text-center border-0 ${s.color.split(' ').slice(0,2).join(' ')}`}>
            <div className={`text-xl font-bold ${s.color.split(' ')[2]}`}>{s.value}</div>
            <div className="text-xs text-muted mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters row */}
      <div className="card p-4 mb-5 space-y-3">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9 text-sm" placeholder="Search by name or title…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted">Min match:</span>
            <input type="range" min={0} max={90} step={10} value={minScore} onChange={e => setMinScore(Number(e.target.value))} className="w-20 accent-brand-600" />
            <span className="text-xs font-bold text-brand-600">{minScore}%</span>
          </div>
          <button
            onClick={() => setShowStarred(v => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${showStarred ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' : 'btn-secondary'}`}
          >
            <Star size={12} /> Starred only
          </button>
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {['All', ...STATUS_OPTIONS.map(o => o.value)].map(f => (
            <button key={f} onClick={() => setStatusFilter(f)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                statusFilter === f ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-muted hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              {f === 'All' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Bulk actions */}
      {bulkSelected.length > 0 && (
        <div className="card p-3 mb-4 bg-brand-50 dark:bg-brand-900/20 border-brand-200 dark:border-brand-700 flex flex-wrap items-center gap-3 animate-slide-down">
          <span className="text-sm font-semibold text-brand-700 dark:text-brand-300">{bulkSelected.length} selected</span>
          <select className="input w-auto text-sm py-1" value={bulkStatus} onChange={e => setBulkStatus(e.target.value)}>
            <option value="">Move to status…</option>
            {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button onClick={handleBulkStatus} disabled={!bulkStatus} className="btn-primary text-xs py-1.5">Apply</button>
          <button onClick={() => setBulkSelected([])} className="btn-secondary text-xs py-1.5">Clear</button>
        </div>
      )}

      <div className="flex items-center gap-2 mb-4">
        <Sparkles size={13} className="text-brand-500" />
        <span className="text-xs text-brand-600 dark:text-brand-400 font-medium">
          Showing {ranked.length} applicant{ranked.length !== 1 ? 's' : ''} — ranked by AI skill-match score
        </span>
      </div>

      {ranked.length === 0 ? (
        <EmptyState icon={Users} title="No applicants match filters" description="Try adjusting your filters or score threshold." />
      ) : (
        <div className="space-y-3">
          {ranked.map((app, idx) => (
            <ApplicantCard
              key={app.id}
              app={app}
              rank={idx + 1}
              isExpanded={expanded === app.id}
              onToggle={() => setExpanded(expanded === app.id ? null : app.id)}
              onStatusChange={handleStatusChange}
              isStarred={starred.includes(app.id)}
              onStar={() => toggleStar(app.id)}
              isBulkSelected={bulkSelected.includes(app.id)}
              onBulkToggle={() => toggleBulk(app.id)}
              onEmailDraft={(tmpl) => setEmailDraft({ app, template: EMAIL_TEMPLATES[tmpl]?.(app.seeker.name, job.title) })}
              recruiterNote={recruiterNotes[app.id] || ''}
              onNoteChange={v => setRecruiterNotes(prev => ({ ...prev, [app.id]: v }))}
            />
          ))}
        </div>
      )}

      {/* Email draft modal */}
      <Modal isOpen={!!emailDraft} onClose={() => setEmailDraft(null)} title="Draft Email" size="md">
        {emailDraft && (
          <div className="space-y-3">
            <p className="text-xs text-muted">Edit this draft and copy to your email client.</p>
            <textarea
              className="input resize-none text-sm font-mono leading-relaxed"
              rows={9}
              value={emailDraft.template}
              onChange={e => setEmailDraft(prev => ({ ...prev, template: e.target.value }))}
            />
            <div className="flex gap-2">
              <button className="btn-secondary flex-1 justify-center text-sm" onClick={() => setEmailDraft(null)}>Close</button>
              <button
                className="btn-primary flex-1 justify-center text-sm"
                onClick={() => {
                  navigator.clipboard?.writeText(emailDraft.template)
                  notify('Email copied to clipboard!')
                  setEmailDraft(null)
                }}
              >
                <Mail size={14} /> Copy to Clipboard
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function ApplicantCard({ app, rank, isExpanded, onToggle, onStatusChange, isStarred, onStar, isBulkSelected, onBulkToggle, onEmailDraft, recruiterNote, onNoteChange }) {
  const { seeker, score, matched, missing, status, cover_note, applied_at } = app

  const rankMedal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null

  return (
    <div className={`card overflow-hidden transition-all ${isBulkSelected ? 'ring-2 ring-brand-400' : ''}`}>
      <div
        className="p-4 flex items-center gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
        onClick={onToggle}
      >
        {/* Bulk checkbox */}
        <input
          type="checkbox"
          checked={isBulkSelected}
          onChange={onBulkToggle}
          onClick={e => e.stopPropagation()}
          className="w-4 h-4 rounded accent-brand-600 flex-shrink-0"
        />

        {/* Rank */}
        <div className="w-7 text-center flex-shrink-0">
          {rankMedal
            ? <span className="text-lg">{rankMedal}</span>
            : <span className="text-xs font-bold text-muted">#{rank}</span>
          }
        </div>

        {/* Avatar */}
        <div className={`w-10 h-10 rounded-full ${seeker.avatar_color || 'bg-brand-500'} flex items-center justify-center flex-shrink-0`}>
          <span className="text-white font-bold">{seeker.name?.charAt(0)}</span>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-heading">{seeker.name}</span>
            <StatusBadge status={status} />
            {isStarred && <Star size={12} className="text-amber-500 fill-amber-500" />}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted mt-0.5">
            {seeker.title && <span>{seeker.title}</span>}
            {seeker.location && <span className="flex items-center gap-1"><MapPin size={10} />{seeker.location}</span>}
            <span>Applied {new Date(applied_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
          </div>
          <div className="mt-2 max-w-xs">
            <MatchScoreBar score={score} showLabel={false} />
          </div>
        </div>

        {/* Score + actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <MatchScoreRing score={score} size="md" showLabel />
          <button
            onClick={e => { e.stopPropagation(); onStar() }}
            className={`p-1.5 rounded-lg transition-colors ${isStarred ? 'text-amber-500 bg-amber-50 dark:bg-amber-900/30' : 'text-slate-300 hover:text-amber-500 hover:bg-amber-50'}`}
            title={isStarred ? 'Unstar' : 'Star applicant'}
          >
            {isStarred ? <Star size={15} fill="currentColor" /> : <StarOff size={15} />}
          </button>
          <ChevronDown size={15} className={`text-slate-300 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
        </div>
      </div>

      {/* Expanded panel */}
      {isExpanded && (
        <div className="border-t border-slate-100 dark:border-slate-700 p-5 bg-slate-50 dark:bg-slate-800/50 space-y-5 animate-fade-in">
          {/* Skills breakdown */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 mb-2">
                <CheckCircle size={12} /> Matched ({matched.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {matched.length > 0 ? matched.map(s => <SkillPill key={s} skill={s} variant="matched" size="sm" />) : <span className="text-xs text-muted">None</span>}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1 mb-2">
                <XCircle size={12} /> Missing ({missing.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {missing.length > 0 ? missing.map(s => <SkillPill key={s} skill={s} variant="missing" size="sm" />) : <span className="text-xs text-muted">All covered!</span>}
              </div>
            </div>
          </div>

          {/* All skills */}
          {seeker.skills?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted mb-2">All skills ({seeker.skills.length})</p>
              <div className="flex flex-wrap gap-1.5">
                {seeker.skills.map(s => <SkillPill key={s} skill={s} variant="default" size="sm" />)}
              </div>
            </div>
          )}

          {/* Cover note */}
          {cover_note && (
            <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-600">
              <p className="text-xs font-semibold text-muted mb-1">Cover Note</p>
              <p className="text-sm text-slate-700 dark:text-slate-300 italic">"{cover_note}"</p>
            </div>
          )}

          {/* Recruiter note */}
          <div>
            <label className="label text-xs flex items-center gap-1.5"><StickyNote size={11} /> Your private note</label>
            <textarea
              className="input resize-none text-sm"
              rows={2}
              placeholder="Add private notes about this candidate…"
              value={recruiterNote}
              onChange={e => onNoteChange(e.target.value)}
              onClick={e => e.stopPropagation()}
            />
          </div>

          {/* Status + email actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <span className="text-xs font-semibold text-muted">Status:</span>
            {STATUS_OPTIONS.map(opt => (
              <button key={opt.value} onClick={() => onStatusChange(app.id, opt.value)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                  status === opt.value ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-muted hover:border-brand-300 hover:text-brand-600'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Email templates */}
          <div className="flex flex-wrap gap-2">
            <span className="text-xs font-semibold text-muted self-center">Email:</span>
            {[
              { key: 'interview', label: '📅 Invite to Interview', color: 'text-blue-600 border-blue-200 hover:bg-blue-50 dark:border-blue-700 dark:hover:bg-blue-900/20' },
              { key: 'offer',     label: '🎉 Send Offer',          color: 'text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:border-emerald-700 dark:hover:bg-emerald-900/20' },
              { key: 'reject',    label: '😔 Send Rejection',      color: 'text-slate-500 border-slate-200 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700' },
            ].map(t => (
              <button key={t.key} onClick={() => onEmailDraft(t.key)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${t.color}`}
              >
                <Mail size={11} /> {t.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
