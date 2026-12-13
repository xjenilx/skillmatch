import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Users, Pencil, Trash2, Briefcase, TrendingUp, CalendarDays, Award, BarChart3, Search, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch } from '../../lib/skillEngine'
import { EmptyState } from '../../components/ui/EmptyState'

const STATUS_COLORS = {
  applied:     'bg-blue-500',
  reviewing:   'bg-amber-500',
  interviewed: 'bg-purple-500',
  offer:       'bg-emerald-500',
  rejected:    'bg-slate-400',
}

export function RecruiterJobsPage() {
  const { state, dispatch, notify } = useApp()
  const { jobs, applications, currentUser, seekers } = state

  const myJobs = jobs.filter(j => j.recruiter_id === currentUser?.id)
  const myApps = applications.filter(a => myJobs.some(j => j.id === a.job_id))

  const [jobSearch, setJobSearch] = useState('')
  const [jobTypeFilter, setJobTypeFilter] = useState('all')

  const filteredJobs = useMemo(() => {
    let r = myJobs
    if (jobSearch) {
      const q = jobSearch.toLowerCase()
      r = r.filter(j => j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q))
    }
    if (jobTypeFilter !== 'all') r = r.filter(j => j.type === jobTypeFilter)
    return r
  }, [myJobs, jobSearch, jobTypeFilter])

  const totalApplicants = myApps.length

  // Score distribution
  const scoreBuckets = useMemo(() => {
    const buckets = { '0–25': 0, '26–50': 0, '51–75': 0, '76–100': 0 }
    myApps.forEach(app => {
      const job    = myJobs.find(j => j.id === app.job_id)
      const seeker = seekers.find(s => s.id === app.seeker_id)
      if (!job || !seeker) return
      const { score } = computeMatch(seeker.skills || [], job.required_skills)
      if (score <= 25)       buckets['0–25']++
      else if (score <= 50)  buckets['26–50']++
      else if (score <= 75)  buckets['51–75']++
      else                   buckets['76–100']++
    })
    return buckets
  }, [myApps, myJobs, seekers])

  const maxBucket = Math.max(...Object.values(scoreBuckets), 1)

  // Status distribution
  const statusCount = useMemo(() => {
    const c = { applied: 0, reviewing: 0, interviewed: 0, offer: 0, rejected: 0 }
    myApps.forEach(a => { if (c[a.status] !== undefined) c[a.status]++ })
    return c
  }, [myApps])

  // Top job by applicants
  const topJob = [...myJobs].sort((a, b) => b.applicant_count - a.applicant_count)[0]

  const handleDelete = (jobId, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return
    dispatch({ type: 'DELETE_JOB', id: jobId })
    notify('Job deleted.')
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-heading mb-1">My Job Posts</h1>
          <p className="text-sm text-muted">Manage listings and view applicants ranked by skill match.</p>
        </div>
        <Link to="/recruiter/post" className="btn-primary">
          <Plus size={16} /> Post New Job
        </Link>
      </div>

      {/* Stats strip */}
      {myJobs.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Active Jobs',    value: myJobs.length,       icon: Briefcase,  color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30'   },
            { label: 'Total Applicants', value: totalApplicants,   icon: Users,      color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/30'},
            { label: 'Avg / Job',      value: myJobs.length ? Math.round(totalApplicants / myJobs.length) : 0, icon: TrendingUp, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' },
            { label: 'Offers Extended',value: statusCount.offer,   icon: Award,      color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30'  },
          ].map(s => (
            <div key={s.label} className="card p-4 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color.split(' ').slice(1).join(' ')}`}>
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

      {/* Analytics row */}
      {totalApplicants > 0 && (
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          {/* Application status breakdown */}
          <div className="card p-5 sm:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 size={15} className="text-brand-500" />
              <h3 className="text-sm font-semibold text-heading">Applications by Status</h3>
            </div>
            <div className="space-y-2.5">
              {Object.entries(statusCount).map(([status, count]) => (
                <div key={status}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs capitalize text-heading font-medium">{status}</span>
                    <span className="text-xs text-muted">{count}</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${STATUS_COLORS[status]}`}
                      style={{ width: totalApplicants ? `${(count / totalApplicants) * 100}%` : '0%' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Match score distribution */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={15} className="text-brand-500" />
              <h3 className="text-sm font-semibold text-heading">Match Score Spread</h3>
            </div>
            <div className="space-y-2.5">
              {[
                { label: '76–100%', key: '76–100', color: 'bg-emerald-500' },
                { label: '51–75%',  key: '51–75',  color: 'bg-blue-500'    },
                { label: '26–50%',  key: '26–50',  color: 'bg-amber-500'   },
                { label: '0–25%',   key: '0–25',   color: 'bg-red-400'     },
              ].map(b => (
                <div key={b.key}>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-heading">{b.label}</span>
                    <span className="text-xs text-muted">{scoreBuckets[b.key]}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${b.color}`}
                      style={{ width: `${(scoreBuckets[b.key] / maxBucket) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Top performing job */}
      {topJob && totalApplicants > 0 && (
        <div className="card p-5 mb-6 border-brand-200 dark:border-brand-700 bg-brand-50/50 dark:bg-brand-900/10">
          <div className="flex items-center gap-3">
            <Award size={18} className="text-amber-500" />
            <div>
              <span className="text-xs font-semibold text-muted uppercase tracking-wide">Top Job by Applicants</span>
              <p className="font-semibold text-heading">{topJob.title} at {topJob.company}</p>
            </div>
            <div className="ml-auto text-right">
              <span className="text-2xl font-bold text-brand-600">{topJob.applicant_count}</span>
              <p className="text-xs text-muted">applicants</p>
            </div>
            <Link to={`/recruiter/jobs/${topJob.id}/applicants`} className="btn-primary text-xs py-1.5">
              View All
            </Link>
          </div>
        </div>
      )}

      {/* Job list */}
      {myJobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs posted yet"
          description="Create your first listing — applicants will be ranked by AI skill match automatically."
          action={<Link to="/recruiter/post" className="btn-primary">Post Your First Job</Link>}
        />
      ) : (
        <>
          {/* Search + filter bar */}
          <div className="flex flex-wrap gap-3 mb-4 items-center">
            <div className="relative flex-1 min-w-48">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="input pl-9 text-sm"
                placeholder="Search by title or company…"
                value={jobSearch}
                onChange={e => setJobSearch(e.target.value)}
              />
              {jobSearch && (
                <button onClick={() => setJobSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  <X size={13} />
                </button>
              )}
            </div>
            <select className="input w-auto text-sm" value={jobTypeFilter} onChange={e => setJobTypeFilter(e.target.value)}>
              <option value="all">All types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          {filteredJobs.length === 0 ? (
            <div className="card py-10 text-center">
              <p className="text-muted font-medium mb-2">No jobs match your search.</p>
              <button className="btn-ghost text-sm text-brand-600" onClick={() => { setJobSearch(''); setJobTypeFilter('all') }}>Clear filters</button>
            </div>
          ) : (
            <div className="space-y-3 stagger">
              {filteredJobs.map(job => {
                const appCount = applications.filter(a => a.job_id === job.id).length
                return (
                  <div key={job.id} className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl ${job.company_color || 'bg-slate-700'} flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white font-bold text-xl">{job.company_logo}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h2 className="font-semibold text-heading">{job.title}</h2>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted mt-1">
                        <span>{job.location}</span>
                        <span>{job.type}</span>
                        {job.salary && <span className="text-emerald-600 font-medium">{job.salary}</span>}
                        <span className="flex items-center gap-1"><CalendarDays size={10} />Posted {job.posted_at}</span>
                        <span className="font-semibold text-brand-600">{appCount} applicant{appCount !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Link to={`/recruiter/jobs/${job.id}/applicants`} className="btn-secondary text-xs gap-1.5 py-1.5">
                        <Users size={13} /> Applicants
                      </Link>
                      <Link to={`/recruiter/jobs/${job.id}/edit`} className="btn-secondary text-xs gap-1.5 py-1.5">
                        <Pencil size={13} /> Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(job.id, job.title)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
