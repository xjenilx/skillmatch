import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search, MapPin, Clock, IndianRupee, Users, ChevronRight, Sparkles, SlidersHorizontal, X, Send, CheckCircle } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch, rankByScore } from '../../lib/skillEngine'
import { MatchBadge, MatchScoreBar } from '../../components/ui/MatchScore'
import { SkillPill } from '../../components/ui/SkillPill'
import { SaveButton } from '../../components/ui/SaveButton'
import { Modal } from '../../components/ui/Modal'

const TAG_COLORS = {  'Remote':      'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300',
  'Hot 🔥':      'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-300',
  'High Pay 💰': 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  'Startup':     'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  'Equity':      'bg-lime-50 text-lime-700 dark:bg-lime-900/30 dark:text-lime-300',
  'Internship':  'bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
  'Hybrid':      'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
  'On-site':     'bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  'AI':          'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-900/30 dark:text-fuchsia-300',
  'Staff Level': 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300',
  'Open Source': 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
  'Systems':     'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  'Design':      'bg-pink-50 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300',
  'Management':  'bg-cyan-50 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
  'Relocation':  'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
}

const ALL_TAGS = Object.keys(TAG_COLORS)
const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship']
const SORT_OPTIONS = [
  { value: 'match',  label: '✨ Best Match' },
  { value: 'recent', label: '🕐 Most Recent' },
  { value: 'salary', label: '💰 Highest Pay' },
  { value: 'applicants', label: '👥 Most Popular' },
]

function parseSalary(s = '') {
  // INR LPA: ₹28 – ₹42 LPA  →  use upper bound in lakhs as sort key
  const lpa = s.match(/₹(\d+)\s*[–\-]\s*₹(\d+)\s*LPA/)
  if (lpa) return parseInt(lpa[2])
  const lpa2 = s.match(/₹(\d+)\s*LPA/)
  if (lpa2) return parseInt(lpa2[1])
  // Fallback USD k
  const usd = s.match(/\$(\d+)k/)
  return usd ? parseInt(usd[1]) : 0
}

/** Determine work mode (remote/hybrid/onsite) from job tags + location text */
function getWorkMode(job) {
  const jobTags = job.tags || []
  const loc     = (job.location || '').toLowerCase()
  if (jobTags.includes('Remote') || loc.includes('remote')) return 'remote'
  if (jobTags.includes('Hybrid') || loc.includes('hybrid')) return 'hybrid'
  if (jobTags.includes('On-site') || loc.includes('on-site') || loc.includes('onsite')) return 'onsite'
  return 'onsite' // cities without modifier are on-site
}

export function JobsPage() {
  const { state, dispatch, notify } = useApp()
  const { jobs, currentUser } = state
  const seekerSkills = currentUser?.skills || []

  const [search, setSearch]       = useState('')
  const [sort, setSort]           = useState('match')
  const [sidebarOpen, setSidebar] = useState(true)
  const [types, setTypes]         = useState([])
  const [tags, setTags]           = useState([])
  const [minScore, setMinScore]   = useState(0)
  const [minSalary, setMinSalary] = useState(0)
  const [locationFilter, setLoc]  = useState('all') // 'all' | 'remote' | 'hybrid' | 'onsite'

  // Quick apply state
  const [applyJob, setApplyJob]   = useState(null)
  const [coverNote, setCoverNote] = useState('')
  const [applying, setApplying]   = useState(false)

  const hasSkills = seekerSkills.length > 0

  const jobsWithScores = useMemo(() => {
    return jobs.map(job => {
      const { score, matched, missing } = computeMatch(seekerSkills, job.required_skills)
      // Pre-build a skills text string for search
      const skills_text = job.required_skills.join(' ')
      return { ...job, score, matched, missing, skills_text }
    })
  }, [jobs, seekerSkills])

  const filtered = useMemo(() => {
    let r = jobsWithScores.filter(j => {
      const q = search.toLowerCase()
      if (q && !j.title.toLowerCase().includes(q) && !j.company.toLowerCase().includes(q) && !j.skills_text?.toLowerCase().includes(q)) return false
      if (types.length && !types.includes(j.type)) return false
      if (tags.length  && !tags.some(t => j.tags?.includes(t))) return false
      if (j.score < minScore) return false
      // Show jobs with no listed salary regardless of min-salary filter; only filter when salary is known
      const sal = parseSalary(j.salary)
      if (minSalary > 0 && sal > 0 && sal < minSalary) return false
      // Location filter: use work mode derived from tags + location text
      if (locationFilter !== 'all') {
        const mode = getWorkMode(j)
        if (locationFilter === 'remote' && mode !== 'remote') return false
        if (locationFilter === 'hybrid' && mode !== 'hybrid') return false
        if (locationFilter === 'onsite' && mode !== 'onsite') return false
      }
      return true
    })
    if (sort === 'match')      r = rankByScore(r)
    if (sort === 'recent')     r = [...r].sort((a, b) => new Date(b.posted_at) - new Date(a.posted_at))
    if (sort === 'salary')     r = [...r].sort((a, b) => parseSalary(b.salary) - parseSalary(a.salary))
    if (sort === 'applicants') r = [...r].sort((a, b) => b.applicant_count - a.applicant_count)
    return r
  }, [jobsWithScores, search, types, tags, minScore, minSalary, sort, locationFilter])

  const activeFilterCount = types.length + tags.length + (minScore > 0 ? 1 : 0) + (minSalary > 0 ? 1 : 0) + (locationFilter !== 'all' ? 1 : 0)

  const clearAll = () => { setTypes([]); setTags([]); setMinScore(0); setMinSalary(0); setLoc('all'); setSearch('') }

  const toggleType = (t) => setTypes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])
  const toggleTag  = (t) => setTags(prev  => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])

  const handleQuickApply = async () => {
    if (!applyJob) return
    setApplying(true)
    await new Promise(r => setTimeout(r, 500))
    dispatch({ type: 'APPLY', jobId: applyJob.id, coverNote })
    notify(`Applied to ${applyJob.title} at ${applyJob.company}! 🎉`)
    setApplyJob(null)
    setCoverNote('')
    setApplying(false)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-heading">Browse Jobs</h1>
          <p className="text-sm text-muted mt-0.5">
            {hasSkills
              ? <><Sparkles size={12} className="inline text-brand-500 mr-1" />Matching against your {seekerSkills.length} skills</>
              : <span>Add skills to <Link to="/profile" className="text-brand-600 hover:underline">your profile</Link> to see match scores</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            className="input w-auto text-sm"
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button
            onClick={() => setSidebar(v => !v)}
            className={`btn-secondary gap-2 relative ${sidebarOpen ? 'border-brand-300 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300' : ''}`}
          >
            <SlidersHorizontal size={15} />
            Filters
            {activeFilterCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-brand-600 text-white text-[9px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className={`flex gap-6 ${sidebarOpen ? 'flex-col lg:flex-row' : ''}`}>
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="w-full lg:w-64 flex-shrink-0 space-y-5 animate-slide-down lg:animate-none">
            {/* Search */}
            <div className="card p-4">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="input pl-9 text-sm"
                  placeholder="Title, company or skill…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            {/* Job Type */}
            <div className="card p-4">
              <h3 className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Job Type</h3>
              <div className="space-y-2">
                {JOB_TYPES.map(t => (
                  <label key={t} className="flex items-center gap-2.5 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={types.includes(t)}
                      onChange={() => toggleType(t)}
                      className="w-4 h-4 rounded accent-brand-600"
                    />
                    <span className="text-sm text-heading group-hover:text-brand-600 transition-colors">{t}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Location */}
            <div className="card p-4">
              <h3 className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Location</h3>
              <div className="space-y-2">
                {[['all','All locations'],['remote','Remote only'],['hybrid','Hybrid'],['onsite','On-site']].map(([v,l]) => (
                  <label key={v} className="flex items-center gap-2.5 cursor-pointer group">
                    <input
                      type="radio"
                      name="location"
                      checked={locationFilter === v}
                      onChange={() => setLoc(v)}
                      className="w-4 h-4 accent-brand-600"
                    />
                    <span className="text-sm text-heading group-hover:text-brand-600 transition-colors">{l}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Min salary — only applies to jobs with listed salary */}
            <div className="card p-4">
              <h3 className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Min Salary (LPA)</h3>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted">At least</span>
                <span className="text-sm font-bold text-brand-600">{minSalary > 0 ? `₹${minSalary}L` : 'Any'}</span>
              </div>
              <input
                type="range" min={0} max={60} step={5}
                value={minSalary}
                onChange={e => setMinSalary(Number(e.target.value))}
                className="w-full accent-brand-600"
              />
              <div className="flex justify-between text-xs text-muted mt-1">
                <span>Any</span><span>₹60L</span>
              </div>
              <p className="text-xs text-muted mt-2 opacity-70">Jobs with no salary listed always show.</p>
            </div>

            {/* Match score */}
            {hasSkills && (
              <div className="card p-4">
                <h3 className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Min Match Score</h3>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted">Threshold</span>
                  <span className="text-sm font-bold text-brand-600">{minScore}%</span>
                </div>
                <input
                  type="range" min={0} max={90} step={10}
                  value={minScore}
                  onChange={e => setMinScore(Number(e.target.value))}
                  className="w-full accent-brand-600"
                />
                <div className="flex justify-between text-xs text-muted mt-1">
                  <span>0%</span><span>90%</span>
                </div>
              </div>
            )}

            {/* Tags */}
            <div className="card p-4">
              <h3 className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Tags</h3>
              <div className="flex flex-wrap gap-1.5">
                {ALL_TAGS.map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`badge text-xs cursor-pointer transition-all border ${
                      tags.includes(tag)
                        ? 'bg-brand-600 text-white border-brand-600'
                        : `${TAG_COLORS[tag] || 'bg-slate-100 text-slate-600'} border-transparent hover:border-current`
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Clear all */}
            {activeFilterCount > 0 && (
              <button onClick={clearAll} className="w-full btn-secondary text-sm justify-center gap-2 text-red-500 border-red-200 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20">
                <X size={14} /> Clear all filters ({activeFilterCount})
              </button>
            )}
          </aside>
        )}

        {/* Job list */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted">
              <span className="font-semibold text-heading">{filtered.length}</span> job{filtered.length !== 1 ? 's' : ''} found
            </p>
          </div>

          {filtered.length === 0 ? (
            <div className="card py-16 text-center">
              <p className="text-muted font-medium mb-2">No jobs match your filters.</p>
              <button className="btn-ghost text-sm text-brand-600" onClick={clearAll}>Clear all filters</button>
            </div>
          ) : (
            <div className="space-y-3 stagger">
              {filtered.map(job => (
                <JobCard
                  key={job.id}
                  job={job}
                  hasSkills={hasSkills}
                  onQuickApply={() => { setApplyJob(job); setCoverNote('') }}
                  alreadyApplied={state.applications.some(a => a.job_id === job.id && a.seeker_id === currentUser?.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick apply modal */}
      <Modal
        isOpen={!!applyJob}
        onClose={() => setApplyJob(null)}
        title={applyJob ? `Apply to ${applyJob.title}` : ''}
        size="sm"
      >
        {applyJob && (
          <div className="space-y-4">
            {/* Job preview */}
            <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
              <div className={`w-10 h-10 rounded-xl ${applyJob.company_color} flex items-center justify-center`}>
                <span className="text-white font-bold">{applyJob.company_logo}</span>
              </div>
              <div>
                <p className="font-semibold text-heading text-sm">{applyJob.title}</p>
                <p className="text-xs text-muted">{applyJob.company} · {applyJob.location}</p>
              </div>
              {hasSkills && <MatchBadge score={applyJob.score} />}
            </div>
            <div>
              <label className="label">Cover note <span className="text-muted font-normal">(optional)</span></label>
              <textarea
                className="input resize-none text-sm"
                rows={3}
                placeholder="Why are you a great fit? Keep it brief…"
                value={coverNote}
                onChange={e => setCoverNote(e.target.value)}
              />
            </div>
            <div className="flex gap-2 pt-1">
              <button className="btn-secondary flex-1 justify-center" onClick={() => setApplyJob(null)}>Cancel</button>
              <button className="btn-primary flex-1 justify-center" onClick={handleQuickApply} disabled={applying}>
                {applying ? 'Sending…' : <><Send size={14} /> Apply Now</>}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function JobCard({ job, hasSkills, onQuickApply, alreadyApplied }) {
  const { state } = useApp()
  const saved = state.savedJobs.includes(job.id)

  return (
    <div className="card p-5 flex flex-col sm:flex-row sm:items-start gap-4 hover:shadow-md hover:border-brand-200 dark:hover:border-brand-700 transition-all group relative">
      {/* Company logo */}
      <Link to={`/jobs/${job.id}`} className="flex-shrink-0">
        <div className={`w-12 h-12 rounded-xl ${job.company_color || 'bg-slate-700'} flex items-center justify-center`}>
          <span className="text-white font-bold text-lg">{job.company_logo}</span>
        </div>
      </Link>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-start gap-2 mb-1">
          <Link to={`/jobs/${job.id}`} className="font-semibold text-heading group-hover:text-brand-600 transition-colors">
            {job.title}
          </Link>
          {alreadyApplied && (
            <span className="badge bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 ring-1 ring-emerald-200 dark:ring-emerald-700">
              <CheckCircle size={10} className="mr-1" />Applied
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted mb-2">
          <span className="font-medium text-slate-700 dark:text-slate-300">{job.company}</span>
          <span className="flex items-center gap-1"><MapPin size={10} />{job.location}</span>
          <span className="flex items-center gap-1"><Clock size={10} />{job.type}</span>
          {job.salary && <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium"><IndianRupee size={10} />{job.salary}</span>}
          <span className="flex items-center gap-1"><Users size={10} />{job.applicant_count} applicants</span>
        </div>

        {/* Tags */}
        {job.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {job.tags.map(tag => (
              <span key={tag} className={`badge text-xs ${TAG_COLORS[tag] || 'bg-slate-100 text-slate-600'}`}>{tag}</span>
            ))}
          </div>
        )}

        {/* Skills */}
        <div className="flex flex-wrap gap-1">
          {job.required_skills.slice(0, 5).map(skill => {
            const isMatched = hasSkills && job.matched?.map(s => s.toLowerCase()).includes(skill.toLowerCase())
            return <SkillPill key={skill} skill={skill} variant={!hasSkills ? 'default' : isMatched ? 'matched' : 'missing'} size="sm" />
          })}
          {job.required_skills.length > 5 && (
            <span className="badge bg-slate-100 dark:bg-slate-700 text-muted text-xs">+{job.required_skills.length - 5}</span>
          )}
        </div>

        {hasSkills && (
          <div className="mt-3 max-w-xs">
            <MatchScoreBar score={job.score} showLabel={false} />
          </div>
        )}
      </div>

      {/* Right: score + actions */}
      <div className="flex sm:flex-col items-center gap-2 flex-shrink-0 self-start">
        {hasSkills && <MatchBadge score={job.score} />}
        <div className="flex gap-1">
          <SaveButton jobId={job.id} size="sm" />
          {alreadyApplied ? (
            <span className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-500">
              <CheckCircle size={14} />
            </span>
          ) : (
            <button
              onClick={onQuickApply}
              className="p-2 rounded-lg text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30 transition-colors"
              title="Quick apply"
            >
              <Send size={14} />
            </button>
          )}
          <Link to={`/jobs/${job.id}`} className="p-2 rounded-lg text-slate-400 hover:text-brand-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  )
}
