import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Activity, Briefcase, Bookmark, User, CheckCircle, Clock, TrendingUp, Zap } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch } from '../../lib/skillEngine'

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const d = Math.floor(diff / 86400000)
  if (d === 0) return 'Today'
  if (d === 1) return 'Yesterday'
  if (d < 7)   return `${d} days ago`
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const STATUS_EVENTS = {
  applied:     { icon: Briefcase,    color: 'text-blue-500',    bg: 'bg-blue-50 dark:bg-blue-900/30',    label: 'Applied to'          },
  reviewing:   { icon: Clock,        color: 'text-amber-500',   bg: 'bg-amber-50 dark:bg-amber-900/30',  label: 'Application reviewed'  },
  interviewed: { icon: CheckCircle,  color: 'text-purple-500',  bg: 'bg-purple-50 dark:bg-purple-900/30',label: 'Interview scheduled for'},
  offer:       { icon: TrendingUp,   color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/30',label:'Offer received from'  },
  rejected:    { icon: Activity,     color: 'text-slate-400',   bg: 'bg-slate-50 dark:bg-slate-800',     label: 'Not selected at'      },
}

export function ActivityFeedPage() {
  const { state } = useApp()
  const { applications, savedJobs, jobs, currentUser } = state
  const skills = currentUser?.skills || []
  const myApps = applications.filter(a => a.seeker_id === currentUser?.id)

  // Build a timeline of events
  const events = useMemo(() => {
    const list = []

    // Application events
    myApps.forEach(app => {
      const job = jobs.find(j => j.id === app.job_id)
      if (!job) return
      const { score } = computeMatch(skills, job.required_skills)
      list.push({
        id: `app-${app.id}`,
        type: 'application',
        status: app.status,
        date: app.applied_at,
        job, score,
        note: app.cover_note,
      })
    })

    // Profile skills update (simulated)
    if (skills.length > 0) {
      list.push({
        id: 'skills-added',
        type: 'skills',
        date: new Date(Date.now() - 86400000 * 2).toISOString().slice(0, 10),
        skillCount: skills.length,
      })
    }

    return list.sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [myApps, jobs, skills])

  // Suggested next actions
  const suggestions = []
  if (skills.length === 0)   suggestions.push({ icon: User,     label: 'Add your skills',      link: '/profile',   cta: 'Go to Profile'   })
  if (savedJobs.length === 0) suggestions.push({ icon: Bookmark, label: 'Save a job you like',  link: '/jobs',      cta: 'Browse Jobs'     })
  if (myApps.length === 0)   suggestions.push({ icon: Briefcase,label: 'Submit your first application', link: '/jobs', cta: 'Find Jobs' })
  if (skills.length > 0 && myApps.length > 0 && !myApps.some(a => a.status === 'interviewed'))
    suggestions.push({ icon: TrendingUp, label: 'Check your skill gap',    link: '/skill-gap', cta: 'View Gaps'       })

  // Group events by date
  const grouped = useMemo(() => {
    const g = {}
    events.forEach(e => {
      const key = timeAgo(e.date)
      if (!g[key]) g[key] = []
      g[key].push(e)
    })
    return g
  }, [events])

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-heading mb-1 flex items-center gap-2">
          <Activity size={22} className="text-brand-500" /> Activity Feed
        </h1>
        <p className="text-sm text-muted">Your personal job search timeline — applications, status updates, and next steps.</p>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Applications', value: myApps.length,                               color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30'   },
          { label: 'In Progress',  value: myApps.filter(a => !['rejected'].includes(a.status)).length, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' },
          { label: 'Saved Jobs',   value: savedJobs.length,                             color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30' },
        ].map(s => (
          <div key={s.label} className={`card p-4 text-center border-0 ${s.color.split(' ').slice(1).join(' ')}`}>
            <div className={`text-2xl font-bold ${s.color.split(' ')[0]}`}>{s.value}</div>
            <div className="text-xs text-muted mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Suggested actions */}
      {suggestions.length > 0 && (
        <div className="card p-5 mb-8 bg-brand-50 dark:bg-brand-900/20 border-brand-100 dark:border-brand-800">
          <div className="flex items-center gap-2 mb-3">
            <Zap size={15} className="text-brand-500" fill="currentColor" />
            <h2 className="font-semibold text-brand-700 dark:text-brand-300 text-sm">Suggested next steps</h2>
          </div>
          <div className="space-y-2">
            {suggestions.map((s, i) => (
              <div key={i} className="flex items-center justify-between gap-3 p-3 bg-white dark:bg-slate-800 rounded-xl border border-brand-100 dark:border-brand-800">
                <div className="flex items-center gap-2.5">
                  <s.icon size={15} className="text-brand-500 flex-shrink-0" />
                  <span className="text-sm text-heading">{s.label}</span>
                </div>
                <Link to={s.link} className="btn-primary text-xs py-1 px-3 flex-shrink-0">{s.cta}</Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timeline */}
      {events.length === 0 ? (
        <div className="text-center py-16">
          <Activity size={40} className="text-slate-200 dark:text-slate-700 mx-auto mb-3" />
          <p className="font-semibold text-heading mb-1">No activity yet</p>
          <p className="text-sm text-muted mb-4">Apply to jobs or save listings to see your activity here.</p>
          <Link to="/jobs" className="btn-primary">Start Exploring</Link>
        </div>
      ) : (
        <div>
          {Object.entries(grouped).map(([date, evts]) => (
            <div key={date} className="mb-6">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs font-bold text-muted uppercase tracking-wide">{date}</span>
                <div className="flex-1 h-px bg-slate-100 dark:bg-slate-700" />
              </div>
              <div className="space-y-3">
                {evts.map(evt => <EventCard key={evt.id} evt={evt} />)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function EventCard({ evt }) {
  if (evt.type === 'skills') {
    return (
      <div className="flex items-start gap-3 p-4 card">
        <div className="w-9 h-9 rounded-xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
          <Zap size={16} className="text-brand-500" />
        </div>
        <div>
          <p className="text-sm font-medium text-heading">Updated your skill profile</p>
          <p className="text-xs text-muted mt-0.5">Profile now has {evt.skillCount} skills — match scores are live across all jobs.</p>
        </div>
      </div>
    )
  }

  const meta = STATUS_EVENTS[evt.status] || STATUS_EVENTS.applied
  const Icon = meta.icon

  return (
    <div className="flex items-start gap-3 p-4 card hover:border-brand-100 dark:hover:border-brand-700 transition-colors">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${meta.bg}`}>
        <Icon size={16} className={meta.color} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-heading">
          <span className="font-medium">{meta.label} </span>
          <Link to={`/jobs/${evt.job.id}`} className="font-semibold text-brand-600 hover:underline">{evt.job.title}</Link>
          <span className="text-muted"> at {evt.job.company}</span>
        </p>
        {evt.note && <p className="text-xs text-muted mt-0.5 italic line-clamp-1">"{evt.note}"</p>}
        <div className="flex items-center gap-3 mt-1.5">
          {evt.score > 0 && <span className={`text-xs font-bold ${evt.score >= 70 ? 'text-emerald-600' : evt.score >= 50 ? 'text-amber-600' : 'text-muted'}`}>{evt.score}% match</span>}
          <span className="text-xs text-muted">{timeAgo(evt.date)}</span>
        </div>
      </div>
    </div>
  )
}
