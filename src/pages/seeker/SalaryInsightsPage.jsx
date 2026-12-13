import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { IndianRupee, TrendingUp, ArrowRight, ChevronDown } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch, scoreColor } from '../../lib/skillEngine'

function parseSalaryRange(str = '') {
  // ₹28 – ₹42 LPA → { min: 2800000, max: 4200000, mid: 3500000 }
  const lpa = str.match(/₹(\d+)\s*[–\-]\s*₹(\d+)\s*LPA/i)
  if (lpa) {
    const min = parseInt(lpa[1]) * 100000
    const max = parseInt(lpa[2]) * 100000
    return { min, max, mid: Math.round((min + max) / 2) }
  }
  // ₹80,000 – ₹1,20,000 / month → annualise
  const mon = str.match(/₹([\d,]+)\s*[–\-]\s*₹([\d,]+)\s*\/\s*month/i)
  if (mon) {
    const min = parseInt(mon[1].replace(/,/g,'')) * 12
    const max = parseInt(mon[2].replace(/,/g,'')) * 12
    return { min, max, mid: Math.round((min + max) / 2) }
  }
  return null
}

function fmt(n) {
  if (!n) return '—'
  if (n >= 10000000) return `₹${(n/10000000).toFixed(1)} Cr`
  if (n >= 100000)   return `₹${(n/100000).toFixed(0)} L`
  if (n >= 1000)     return `₹${(n/1000).toFixed(0)}k`
  return `₹${n}`
}

export function SalaryInsightsPage() {
  const { state } = useApp()
  const { jobs, currentUser } = state
  const skills = currentUser?.skills || []

  const [roleFilter, setRoleFilter] = useState('All')

  const jobsWithSalary = useMemo(() =>
    jobs
      .map(job => {
        const range = parseSalaryRange(job.salary)
        const { score } = computeMatch(skills, job.required_skills)
        return { ...job, range, score }
      })
      .filter(j => j.range),
  [jobs, skills])

  const categories = useMemo(() => {
    const cats = {}
    jobsWithSalary.forEach(j => {
      const cat = j.type || 'Full-time'
      if (!cats[cat]) cats[cat] = []
      cats[cat].push(j)
    })
    return cats
  }, [jobsWithSalary])

  const filtered = roleFilter === 'All' ? jobsWithSalary : jobsWithSalary.filter(j => j.type === roleFilter)

  const sorted = [...filtered].sort((a, b) => b.range.mid - a.range.mid)
  const maxMid = sorted[0]?.range.mid || 1

  const avgSalary = filtered.length
    ? Math.round(filtered.reduce((s, j) => s + j.range.mid, 0) / filtered.length)
    : 0

  const topPaying = sorted.slice(0, 3)

  // Salary by skill
  const skillSalaryMap = useMemo(() => {
    const map = {}
    jobsWithSalary.forEach(job => {
      job.required_skills.forEach(skill => {
        if (!map[skill]) map[skill] = []
        map[skill].push(job.range.mid)
      })
    })
    return Object.entries(map)
      .map(([skill, vals]) => ({ skill, avg: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) }))
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 10)
  }, [jobsWithSalary])

  const maxSkillSalary = skillSalaryMap[0]?.avg || 1

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-heading mb-1 flex items-center gap-2">
          <IndianRupee size={22} className="text-emerald-500" /> Salary Insights
        </h1>
        <p className="text-sm text-muted">Market salary data from all {jobsWithSalary.length} listed jobs with compensation details.</p>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Jobs with salary',  value: jobsWithSalary.length,                           color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/30' },
          { label: 'Avg mid salary',    value: fmt(avgSalary),                                   color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' },
          { label: 'Highest salary',    value: fmt(sorted[0]?.range.max || 0),                   color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/30' },
          { label: 'Lowest salary',     value: fmt(sorted[sorted.length - 1]?.range.min || 0),   color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30' },
        ].map(s => (
          <div key={s.label} className={`card p-4 border-0 ${s.color.split(' ').slice(1).join(' ')}`}>
            <div className={`text-2xl font-bold ${s.color.split(' ')[0]}`}>{s.value}</div>
            <div className="text-xs text-muted mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main chart */}
        <div className="lg:col-span-2 space-y-5">
          {/* Filter by job type */}
          <div className="flex gap-2 flex-wrap">
            {['All', ...Object.keys(categories)].map(f => (
              <button key={f} onClick={() => setRoleFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  roleFilter === f ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-muted hover:border-brand-300'
                }`}
              >{f === 'All' ? 'All types' : f}</button>
            ))}
          </div>

          <div className="card p-5">
            <h2 className="font-semibold text-heading mb-5 text-sm">All Jobs by Salary (mid-point)</h2>
            <div className="space-y-3">
              {sorted.map(job => {
                const c = scoreColor(job.score)
                const widthPct = (job.range.mid / maxMid) * 100
                return (
                  <div key={job.id} className="group">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`w-6 h-6 rounded ${job.company_color || 'bg-slate-700'} flex items-center justify-center flex-shrink-0`}>
                          <span className="text-white font-bold text-xs">{job.company_logo}</span>
                        </div>
                        <Link to={`/jobs/${job.id}`} className="text-sm font-medium text-heading hover:text-brand-600 truncate max-w-48">
                          {job.title}
                        </Link>
                        <span className="text-xs text-muted hidden sm:inline truncate">{job.company}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {skills.length > 0 && (
                          <span className={`text-xs font-bold ${c.text}`}>{job.score}%</span>
                        )}
                        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{job.salary}</span>
                      </div>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-700"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-5">
          {/* Top 3 paying */}
          <div className="card p-5">
            <h3 className="font-semibold text-heading text-sm mb-4 flex items-center gap-2">
              <TrendingUp size={15} className="text-emerald-500" /> Highest Paying
            </h3>
            {topPaying.map((job, i) => (
              <Link key={job.id} to={`/jobs/${job.id}`}
                className="flex items-center gap-3 py-2.5 border-b border-slate-100 dark:border-slate-700 last:border-0 hover:text-brand-600 transition-colors group"
              >
                <span className="text-lg">{['🥇','🥈','🥉'][i]}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-heading group-hover:text-brand-600 truncate">{job.title}</p>
                  <p className="text-xs text-muted">{job.company}</p>
                </div>
                <span className="text-xs font-bold text-emerald-600 flex-shrink-0">{fmt(job.range.max)}</span>
              </Link>
            ))}
          </div>

          {/* Skills vs salary */}
          <div className="card p-5">
            <h3 className="font-semibold text-heading text-sm mb-4">Skills by Avg Salary</h3>
            <div className="space-y-2.5">
              {skillSalaryMap.map(({ skill, avg }) => (
                <div key={skill}>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-heading truncate max-w-28">{skill}</span>
                    <span className="text-xs font-bold text-emerald-600">{fmt(avg)}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full transition-all duration-700"
                      style={{ width: `${(avg / maxSkillSalary) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
