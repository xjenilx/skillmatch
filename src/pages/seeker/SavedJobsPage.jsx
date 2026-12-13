import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, MapPin, Clock, IndianRupee, Users, ChevronRight, Search, X, SlidersHorizontal } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch, rankByScore } from '../../lib/skillEngine'
import { MatchBadge } from '../../components/ui/MatchScore'
import { SkillPill } from '../../components/ui/SkillPill'
import { SaveButton } from '../../components/ui/SaveButton'
import { EmptyState } from '../../components/ui/EmptyState'

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship']

export function SavedJobsPage() {
  const { state } = useApp()
  const { savedJobs, jobs, currentUser } = state
  const seekerSkills = currentUser?.skills || []

  const [search, setSearch]   = useState('')
  const [types, setTypes]     = useState([])
  const [sort, setSort]       = useState('match')
  const [showFilters, setShowFilters] = useState(false)

  const toggleType = (t) => setTypes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])
  const clearAll   = () => { setSearch(''); setTypes([]); setSort('match') }

  const saved = useMemo(() => {
    let r = jobs
      .filter(j => savedJobs.includes(j.id))
      .map(job => {
        const { score, matched, missing } = computeMatch(seekerSkills, job.required_skills)
        return { ...job, score, matched, missing }
      })

    // Search
    if (search) {
      const q = search.toLowerCase()
      r = r.filter(j =>
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.required_skills.some(s => s.toLowerCase().includes(q))
      )
    }

    // Type filter
    if (types.length) r = r.filter(j => types.includes(j.type))

    // Sort
    if (sort === 'match')  r = rankByScore(r)
    if (sort === 'recent') r = [...r].sort((a, b) => new Date(b.posted_at) - new Date(a.posted_at))
    if (sort === 'salary') {
      r = [...r].sort((a, b) => {
        const pa = (a.salary?.match(/₹(\d+)\s*[–-]\s*₹(\d+)\s*LPA/i) || [0,0,0])
        const pb = (b.salary?.match(/₹(\d+)\s*[–-]\s*₹(\d+)\s*LPA/i) || [0,0,0])
        return parseInt(pb[2] || 0) - parseInt(pa[2] || 0)
      })
    }

    return r
  }, [savedJobs, jobs, seekerSkills, search, types, sort])

  const hasSkills = seekerSkills.length > 0
  const activeFilterCount = types.length + (search ? 1 : 0)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-heading mb-1">Saved Jobs</h1>
          <p className="text-sm text-muted">
            {saved.length > 0
              ? `${saved.length} job${saved.length > 1 ? 's' : ''} — sorted by ${sort === 'match' ? 'best match' : sort === 'recent' ? 'most recent' : 'highest pay'}`
              : 'Your bookmarked jobs appear here'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {savedJobs.length > 0 && (
            <span className="badge bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 text-sm font-semibold px-3 py-1">
              <Bookmark size={13} className="mr-1 inline" fill="currentColor" />
              {savedJobs.length} saved
            </span>
          )}
        </div>
      </div>

      {savedJobs.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved jobs yet"
          description="Hit the bookmark icon on any job listing to save it here for later."
          action={<Link to="/jobs" className="btn-primary">Browse Jobs</Link>}
        />
      ) : (
        <>
          {/* Filter / sort bar */}
          <div className="card p-4 mb-5 space-y-3">
            <div className="flex flex-wrap gap-3 items-center">
              {/* Search */}
              <div className="relative flex-1 min-w-48">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="input pl-9 text-sm"
                  placeholder="Search title, company or skill…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Sort */}
              <select
                className="input w-auto text-sm"
                value={sort}
                onChange={e => setSort(e.target.value)}
              >
                <option value="match">✨ Best Match</option>
                <option value="recent">🕐 Most Recent</option>
                <option value="salary">💰 Highest Pay</option>
              </select>

              {/* Filter toggle */}
              <button
                onClick={() => setShowFilters(v => !v)}
                className={`btn-secondary gap-2 relative ${showFilters ? 'border-brand-300 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300' : ''}`}
              >
                <SlidersHorizontal size={14} />
                Filter
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-brand-600 text-white text-[9px] font-bold flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

            {/* Job type filter chips */}
            {showFilters && (
              <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-100 dark:border-slate-700">
                <span className="text-xs font-semibold text-muted self-center">Type:</span>
                {JOB_TYPES.map(t => (
                  <button
                    key={t}
                    onClick={() => toggleType(t)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      types.includes(t)
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-muted hover:bg-slate-200 dark:hover:bg-slate-600'
                    }`}
                  >
                    {t}
                  </button>
                ))}
                {activeFilterCount > 0 && (
                  <button onClick={clearAll} className="px-2.5 py-1 rounded-lg text-xs font-medium text-red-500 border border-red-200 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20 transition-colors ml-auto">
                    <X size={11} className="inline mr-1" />Clear
                  </button>
                )}
              </div>
            )}
          </div>

          {saved.length === 0 ? (
            <div className="card py-12 text-center">
              <p className="text-muted font-medium mb-2">No saved jobs match your search.</p>
              <button className="btn-ghost text-sm text-brand-600" onClick={clearAll}>Clear filters</button>
            </div>
          ) : (
            <div className="space-y-3 stagger">
              {saved.map(job => {
                const hasSkillsLocal = seekerSkills.length > 0
                return (
                  <div key={job.id} className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:shadow-md transition-all group">
                    {/* Logo */}
                    <div className={`w-12 h-12 rounded-xl ${job.company_color || 'bg-slate-700'} flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white font-bold text-lg">{job.company_logo}</span>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <Link to={`/jobs/${job.id}`} className="font-semibold text-heading group-hover:text-brand-600 transition-colors">
                          {job.title}
                        </Link>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted mb-2">
                        <span className="font-medium text-slate-700 dark:text-slate-300">{job.company}</span>
                        <span className="flex items-center gap-1"><MapPin size={10} />{job.location}</span>
                        <span className="flex items-center gap-1"><Clock size={10} />{job.type}</span>
                        {job.salary && <span className="flex items-center gap-1 text-emerald-600 font-medium"><IndianRupee size={10} />{job.salary}</span>}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {job.required_skills.slice(0, 4).map(skill => {
                          const isMatched = hasSkillsLocal && job.matched?.map(s => s.toLowerCase()).includes(skill.toLowerCase())
                          return <SkillPill key={skill} skill={skill} variant={!hasSkillsLocal ? 'default' : isMatched ? 'matched' : 'missing'} size="sm" />
                        })}
                        {job.required_skills.length > 4 && (
                          <span className="badge bg-slate-100 dark:bg-slate-700 text-muted text-xs">+{job.required_skills.length - 4}</span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {hasSkillsLocal && <MatchBadge score={job.score} />}
                      <SaveButton jobId={job.id} />
                      <Link to={`/jobs/${job.id}`} className="btn-primary text-xs gap-1 py-1.5">
                        View <ChevronRight size={12} />
                      </Link>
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
