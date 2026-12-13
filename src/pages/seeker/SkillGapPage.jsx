import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, Target, Zap, ChevronRight, AlertCircle, BookOpen } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch, scoreColor } from '../../lib/skillEngine'
import { MatchScoreRing } from '../../components/ui/MatchScore'
import { SkillPill } from '../../components/ui/SkillPill'

export function SkillGapPage() {
  const { state } = useApp()
  const { jobs, currentUser } = state
  const skills = currentUser?.skills || []
  const hasSkills = skills.length > 0

  const jobsRanked = useMemo(() => {
    return jobs
      .map(job => {
        const { score, matched, missing } = computeMatch(skills, job.required_skills)
        return { ...job, score, matched, missing }
      })
      .sort((a, b) => b.score - a.score)
  }, [jobs, skills])

  const strong   = jobsRanked.filter(j => j.score >= 70)
  const upskill  = jobsRanked.filter(j => j.score >= 40 && j.score < 70)
  const longterm = jobsRanked.filter(j => j.score < 40)

  // Top missing skills across all jobs — frequency count
  const missingFreq = useMemo(() => {
    const freq = {}
    jobsRanked.forEach(j => {
      j.missing.forEach(s => { freq[s] = (freq[s] || 0) + 1 })
    })
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
  }, [jobsRanked])

  const maxFreq = missingFreq[0]?.[1] || 1

  if (!hasSkills) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center mx-auto mb-4">
          <Target size={28} className="text-brand-500" />
        </div>
        <h1 className="text-2xl font-bold text-heading mb-2">Skill Gap Analyzer</h1>
        <p className="text-muted mb-6 max-w-md mx-auto">Add your skills to your profile first — then we'll show you exactly which skills to learn to unlock more jobs.</p>
        <Link to="/profile" className="btn-primary px-6">Add My Skills</Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Target size={22} className="text-brand-500" />
          <h1 className="text-2xl font-bold text-heading">Skill Gap Analyzer</h1>
        </div>
        <p className="text-muted text-sm">
          Based on your <span className="font-semibold text-brand-600">{skills.length} skills</span>, here's how you rank across all {jobs.length} jobs — and what to learn next.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: job groups */}
        <div className="lg:col-span-2 space-y-6">
          <JobGroup title="Strong Matches" subtitle="You're already a great fit" color="emerald" count={strong.length} jobs={strong} icon="🟢" />
          <JobGroup title="Worth Upskilling For" subtitle="A few more skills could unlock these" color="amber" count={upskill.length} jobs={upskill} icon="🟡" />
          <JobGroup title="Long-Term Goals" subtitle="Bigger skill gaps — good targets for growth" color="red" count={longterm.length} jobs={longterm} icon="🔴" />
        </div>

        {/* Right: top missing skills */}
        <div className="space-y-5">
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={16} className="text-brand-500" />
              <h2 className="font-semibold text-heading text-sm">Most In-Demand Skills You're Missing</h2>
            </div>
            {missingFreq.length === 0 ? (
              <p className="text-xs text-muted">You have all the skills! 🎉</p>
            ) : (
              <div className="space-y-3">
                {missingFreq.map(([skill, count]) => (
                  <div key={skill}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-heading truncate">{skill}</span>
                      <span className="text-xs text-muted ml-2 flex-shrink-0">{count} job{count > 1 ? 's' : ''}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-500 rounded-full transition-all duration-700"
                        style={{ width: `${(count / maxFreq) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Summary card */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <Zap size={15} className="text-amber-500" fill="currentColor" />
              <h2 className="font-semibold text-heading text-sm">Your Coverage</h2>
            </div>
            <div className="space-y-2.5">
              {[
                { label: 'Strong (70%+)',   count: strong.length,   color: 'bg-emerald-500' },
                { label: 'Good (40–69%)',   count: upskill.length,  color: 'bg-amber-500'   },
                { label: 'Low (<40%)',      count: longterm.length, color: 'bg-red-400'      },
              ].map(s => (
                <div key={s.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted">{s.label}</span>
                    <span className="font-semibold text-heading">{s.count}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${s.color}`}
                      style={{ width: `${jobs.length ? (s.count / jobs.length) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5 bg-brand-50 dark:bg-brand-900/20 border-brand-100 dark:border-brand-800">
            <BookOpen size={16} className="text-brand-500 mb-2" />
            <p className="text-xs text-brand-700 dark:text-brand-300 font-medium leading-relaxed">
              Focus on the top missing skills above — adding just 2–3 of them can unlock dozens of additional job matches.
            </p>
            <Link to="/profile" className="mt-3 btn-primary text-xs py-1.5 w-full justify-center">
              Update My Skills
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function JobGroup({ title, subtitle, color, count, jobs, icon }) {
  const colorMap = {
    emerald: { border: 'border-emerald-200 dark:border-emerald-800', bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-700 dark:text-emerald-400', dot: 'bg-emerald-500' },
    amber:   { border: 'border-amber-200 dark:border-amber-800',   bg: 'bg-amber-50 dark:bg-amber-900/20',   text: 'text-amber-700 dark:text-amber-400',   dot: 'bg-amber-500'   },
    red:     { border: 'border-red-200 dark:border-red-800',       bg: 'bg-red-50 dark:bg-red-900/20',       text: 'text-red-700 dark:text-red-400',       dot: 'bg-red-400'     },
  }
  const c = colorMap[color]

  return (
    <div className={`card border-l-4 ${c.border} overflow-hidden`}>
      <div className={`px-5 py-3 ${c.bg} flex items-center justify-between`}>
        <div>
          <span className="mr-2">{icon}</span>
          <span className={`font-semibold text-sm ${c.text}`}>{title}</span>
          <span className="text-xs text-muted ml-2">{subtitle}</span>
        </div>
        <span className={`badge ${c.bg} ${c.text} font-bold`}>{count} jobs</span>
      </div>
      {jobs.length === 0 ? (
        <div className="px-5 py-4 text-sm text-muted">No jobs in this range.</div>
      ) : (
        <div className="divide-y divider">
          {jobs.slice(0, 4).map(job => (
            <Link key={job.id} to={`/jobs/${job.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors group">
              <div className={`w-8 h-8 rounded-lg ${job.company_color || 'bg-slate-600'} flex items-center justify-center flex-shrink-0`}>
                <span className="text-white font-bold text-xs">{job.company_logo}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-heading truncate group-hover:text-brand-600">{job.title}</p>
                <p className="text-xs text-muted">{job.company}</p>
              </div>
              <MatchScoreRing score={job.score} size="sm" />
              <ChevronRight size={14} className="text-slate-300 group-hover:text-brand-500" />
            </Link>
          ))}
          {jobs.length > 4 && (
            <div className="px-5 py-2 text-xs text-muted">+{jobs.length - 4} more in this range</div>
          )}
        </div>
      )}
    </div>
  )
}
