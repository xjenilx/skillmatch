import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search, X, Plus, CheckCircle, XCircle, IndianRupee, MapPin, Users, Sparkles } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch, scoreColor } from '../../lib/skillEngine'
import { MatchScoreRing } from '../../components/ui/MatchScore'
import { SkillPill } from '../../components/ui/SkillPill'
import { SaveButton } from '../../components/ui/SaveButton'
import { EmptyState } from '../../components/ui/EmptyState'

export function CompareJobsPage() {
  const { state } = useApp()
  const { jobs, currentUser } = state
  const skills    = currentUser?.skills || []
  const hasSkills = skills.length > 0

  const [selected, setSelected] = useState([])   // up to 3 job ids
  const [search,   setSearch]   = useState('')
  const [showPicker, setShowPicker] = useState(false)

  const addJob = (jobId) => {
    if (selected.length >= 3 || selected.includes(jobId)) return
    setSelected(prev => [...prev, jobId])
    setShowPicker(false)
    setSearch('')
  }
  const removeJob = (jobId) => setSelected(prev => prev.filter(id => id !== jobId))

  const compareData = useMemo(() =>
    selected.map(jobId => {
      const job = jobs.find(j => j.id === jobId)
      if (!job) return null
      const { score, matched, missing, bonus } = computeMatch(skills, job.required_skills)
      return { ...job, score, matched, missing, bonus }
    }).filter(Boolean),
  [selected, jobs, skills])

  const searchResults = useMemo(() => {
    const q = search.toLowerCase()
    return jobs.filter(j =>
      !selected.includes(j.id) &&
      (j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q))
    ).slice(0, 8)
  }, [jobs, selected, search])

  // Collect all unique required skills across selected jobs
  const allSkills = [...new Set(compareData.flatMap(j => j.required_skills))]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-heading mb-1">Compare Jobs</h1>
        <p className="text-sm text-muted">Select up to 3 jobs to compare side by side — skills, salary, and your match score.</p>
      </div>

      {/* Add job slots */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[0, 1, 2].map(slot => {
          const job = compareData[slot]
          return (
            <div key={slot}>
              {job ? (
                <div className={`card p-4 border-2 ${scoreColor(job.score).ring.replace('ring-', 'border-')}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl ${job.company_color || 'bg-slate-700'} flex items-center justify-center`}>
                      <span className="text-white font-bold">{job.company_logo}</span>
                    </div>
                    <div className="flex gap-1">
                      <SaveButton jobId={job.id} size="sm" />
                      <button onClick={() => removeJob(job.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                  <h3 className="font-semibold text-heading text-sm mb-0.5 leading-snug">{job.title}</h3>
                  <p className="text-xs text-muted mb-3">{job.company}</p>
                  {hasSkills && <MatchScoreRing score={job.score} size="md" showLabel />}
                </div>
              ) : (
                <button
                  onClick={() => setShowPicker(true)}
                  className="card p-4 w-full h-full min-h-32 border-2 border-dashed border-slate-200 dark:border-slate-600 flex flex-col items-center justify-center gap-2 text-muted hover:border-brand-400 hover:text-brand-600 transition-colors"
                >
                  <Plus size={22} />
                  <span className="text-sm font-medium">Add job {slot + 1}</span>
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* Job picker */}
      {showPicker && (
        <div className="card p-4 mb-8 animate-slide-down">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-heading text-sm">Pick a job to compare</h3>
            <button onClick={() => setShowPicker(false)} className="text-muted hover:text-slate-700 dark:hover:text-slate-200"><X size={16} /></button>
          </div>
          <div className="relative mb-3">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input autoFocus className="input pl-9 text-sm" placeholder="Search jobs…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="space-y-1 max-h-56 overflow-y-auto">
            {searchResults.map(j => {
              const { score } = computeMatch(skills, j.required_skills)
              const c = scoreColor(score)
              return (
                <button key={j.id} onClick={() => addJob(j.id)}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left"
                >
                  <div className={`w-8 h-8 rounded-lg ${j.company_color || 'bg-slate-700'} flex items-center justify-center flex-shrink-0`}>
                    <span className="text-white font-bold text-xs">{j.company_logo}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-heading truncate">{j.title}</p>
                    <p className="text-xs text-muted">{j.company}</p>
                  </div>
                  {hasSkills && <span className={`text-xs font-bold ${c.text}`}>{score}%</span>}
                </button>
              )
            })}
            {searchResults.length === 0 && <p className="text-sm text-muted text-center py-4">No jobs found</p>}
          </div>
        </div>
      )}

      {compareData.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No jobs selected yet"
          description="Click 'Add job' above to start comparing. Pick up to 3 roles side by side."
        />
      ) : (
        <div className="space-y-6">
          {/* Overview row */}
          <div className="card overflow-hidden">
            <div className="grid" style={{ gridTemplateColumns: `200px repeat(${compareData.length}, 1fr)` }}>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 font-semibold text-xs text-muted uppercase tracking-wide flex items-end pb-3">Details</div>
              {compareData.map(job => (
                <div key={job.id} className="p-4 border-l border-slate-100 dark:border-slate-700">
                  <Link to={`/jobs/${job.id}`} className="text-sm font-bold text-heading hover:text-brand-600 transition-colors block mb-0.5">{job.title}</Link>
                  <p className="text-xs text-muted mb-2">{job.company}</p>
                  {hasSkills && (
                    <div className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${scoreColor(job.score).bg} ${scoreColor(job.score).text}`}>
                      {job.score}% match
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Comparison rows */}
            {[
              {
                label: 'Salary',
                render: job => job.salary ? (
                  <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><IndianRupee size={12} />{job.salary}</span>
                ) : <span className="text-sm text-muted">Not listed</span>
              },
              {
                label: 'Location',
                render: job => <span className="text-sm text-heading flex items-center gap-1"><MapPin size={11} className="text-muted" />{job.location}</span>
              },
              {
                label: 'Type',
                render: job => <span className="text-sm text-heading">{job.type}</span>
              },
              {
                label: 'Applicants',
                render: job => <span className="text-sm text-heading flex items-center gap-1"><Users size={11} className="text-muted" />{job.applicant_count}</span>
              },
              ...(hasSkills ? [
                {
                  label: 'Skills matched',
                  render: job => <span className="text-sm font-semibold text-emerald-600">{job.matched?.length} / {job.required_skills.length}</span>
                },
                {
                  label: 'Missing skills',
                  render: job => (
                    <div className="flex flex-wrap gap-1">
                      {job.missing?.length === 0
                        ? <span className="text-xs text-emerald-500 font-medium">None 🎉</span>
                        : job.missing?.slice(0, 3).map(s => <SkillPill key={s} skill={s} variant="missing" size="sm" />)
                      }
                      {(job.missing?.length || 0) > 3 && <span className="text-xs text-muted">+{job.missing.length - 3}</span>}
                    </div>
                  )
                }
              ] : []),
            ].map(row => (
              <div key={row.label} className="grid border-t border-slate-100 dark:border-slate-700" style={{ gridTemplateColumns: `200px repeat(${compareData.length}, 1fr)` }}>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 text-xs font-medium text-muted flex items-center">{row.label}</div>
                {compareData.map(job => (
                  <div key={job.id} className="p-3.5 border-l border-slate-100 dark:border-slate-700 flex items-center">
                    {row.render(job)}
                  </div>
                ))}
              </div>
            ))}

            {/* Skill grid */}
            <div className="border-t border-slate-100 dark:border-slate-700">
              <div className="grid" style={{ gridTemplateColumns: `200px repeat(${compareData.length}, 1fr)` }}>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-muted">Required Skills</div>
                {compareData.map(j => (
                  <div key={j.id} className="p-3.5 border-l border-slate-100 dark:border-slate-700 text-xs text-muted">{j.required_skills.length} skills</div>
                ))}
              </div>
              {allSkills.slice(0, 12).map(skill => (
                <div key={skill} className="grid border-t border-slate-50 dark:border-slate-700/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors" style={{ gridTemplateColumns: `200px repeat(${compareData.length}, 1fr)` }}>
                  <div className="px-3.5 py-2 text-xs text-heading flex items-center">{skill}</div>
                  {compareData.map(job => {
                    const has = hasSkills && job.matched?.map(s => s.toLowerCase()).includes(skill.toLowerCase())
                    const req = job.required_skills.map(s => s.toLowerCase()).includes(skill.toLowerCase())
                    return (
                      <div key={job.id} className="px-3.5 py-2 border-l border-slate-50 dark:border-slate-700/50 flex items-center">
                        {!req
                          ? <span className="text-slate-200 dark:text-slate-700 text-base">—</span>
                          : hasSkills
                            ? has
                              ? <CheckCircle size={16} className="text-emerald-500" />
                              : <XCircle size={16} className="text-red-400" />
                            : <div className="w-4 h-4 rounded-full bg-brand-200 dark:bg-brand-700" />
                        }
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Apply row */}
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${compareData.length}, 1fr)` }}>
            {compareData.map(job => (
              <Link key={job.id} to={`/jobs/${job.id}`} className="btn-primary justify-center py-2.5">
                View & Apply → {job.company}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
