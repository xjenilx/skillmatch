import React, { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, MapPin, Clock, IndianRupee, Users, CheckCircle, XCircle, Plus, Sparkles, CalendarDays, Building2, Share2, ChevronRight, Lightbulb } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch, scoreColor } from '../../lib/skillEngine'
import { MatchScoreRing } from '../../components/ui/MatchScore'
import { SkillPill } from '../../components/ui/SkillPill'
import { SaveButton } from '../../components/ui/SaveButton'
import { Modal } from '../../components/ui/Modal'

const TAG_COLORS = {
  'Remote':'bg-blue-50 text-blue-600','Hot 🔥':'bg-red-50 text-red-600','High Pay 💰':'bg-emerald-50 text-emerald-700',
  'Startup':'bg-amber-50 text-amber-700','Equity':'bg-lime-50 text-lime-700','Internship':'bg-sky-50 text-sky-700',
  'Hybrid':'bg-violet-50 text-violet-700','On-site':'bg-orange-50 text-orange-700','AI':'bg-fuchsia-50 text-fuchsia-700',
  'Staff Level':'bg-indigo-50 text-indigo-700','Open Source':'bg-teal-50 text-teal-700','Systems':'bg-zinc-100 text-zinc-700',
  'Design':'bg-pink-50 text-pink-700','Management':'bg-cyan-50 text-cyan-700','Relocation':'bg-rose-50 text-rose-700',
}

export function JobDetailPage() {
  const { id } = useParams()
  const { state, dispatch, notify } = useApp()
  const navigate = useNavigate()

  const job         = state.jobs.find(j => j.id === id)
  const seekerSkills = state.currentUser?.skills || []
  const existingApp  = state.applications.find(a => a.job_id === id && a.seeker_id === state.currentUser?.id)

  const [applyOpen, setApplyOpen] = useState(false)
  const [coverNote, setCoverNote] = useState('')
  const [applying,  setApplying]  = useState(false)

  if (!job) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-muted mb-4">Job not found.</p>
        <Link to="/jobs" className="btn-primary">Back to Jobs</Link>
      </div>
    )
  }

  const { score, matched, missing, bonus } = computeMatch(seekerSkills, job.required_skills)
  const hasSkills = seekerSkills.length > 0
  const colors    = scoreColor(score)

  const handleApply = async () => {
    setApplying(true)
    await new Promise(r => setTimeout(r, 500))
    dispatch({ type: 'APPLY', jobId: job.id, coverNote })
    notify(`Application submitted to ${job.company}! 🎉`)
    setApplyOpen(false)
    setApplying(false)
  }

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href)
    notify('Link copied to clipboard!', 'info')
  }

  // Similar jobs: share ≥2 required skills
  const similar = state.jobs
    .filter(j => j.id !== job.id)
    .map(j => {
      const shared = j.required_skills.filter(s =>
        job.required_skills.map(x => x.toLowerCase()).includes(s.toLowerCase())
      ).length
      const { score: s } = computeMatch(seekerSkills, j.required_skills)
      return { ...j, sharedCount: shared, score: s }
    })
    .filter(j => j.sharedCount >= 2)
    .sort((a, b) => b.sharedCount - a.sharedCount || b.score - a.score)
    .slice(0, 3)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Back row */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => navigate(-1)} className="btn-ghost text-muted">
          <ArrowLeft size={16} /> Back to jobs
        </button>
        <div className="flex items-center gap-2">
          <SaveButton jobId={job.id} />
          <button onClick={handleShare} className="btn-secondary text-xs gap-1.5 py-1.5">
            <Share2 size={13} /> Share
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-5">
          {/* Header */}
          <div className="card p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className={`w-16 h-16 rounded-2xl ${job.company_color || 'bg-slate-700'} flex items-center justify-center flex-shrink-0`}>
                <span className="text-white font-bold text-2xl">{job.company_logo}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold text-heading mb-1">{job.title}</h1>
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
                  <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300"><Building2 size={14} />{job.company}</span>
                  <span className="flex items-center gap-1"><MapPin size={13} />{job.location}</span>
                  <span className="flex items-center gap-1"><Clock size={13} />{job.type}</span>
                  {job.salary && <span className="flex items-center gap-1 font-semibold text-emerald-600"><IndianRupee size={13} />{job.salary}</span>}
                </div>
                {job.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {job.tags.map(t => <span key={t} className={`badge text-xs ${TAG_COLORS[t] || 'bg-slate-100 text-slate-600'}`}>{t}</span>)}
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted pt-4 border-t divider">
              <span className="flex items-center gap-1"><CalendarDays size={11} />Posted {new Date(job.posted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              <span className="flex items-center gap-1"><Users size={11} />{job.applicant_count} applicants</span>
              <span>Posted by {job.recruiter_name}</span>
            </div>
          </div>

          {/* Description */}
          <div className="card p-6">
            <h2 className="font-semibold text-heading mb-3">About this role</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-5">{job.description}</p>
            <h2 className="font-semibold text-heading mb-3">Responsibilities</h2>
            <ul className="space-y-2">
              {job.responsibilities?.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <CheckCircle size={14} className="text-brand-500 mt-0.5 flex-shrink-0" />{r}
                </li>
              ))}
            </ul>
          </div>

          {/* Skills analysis */}
          <div className="card p-6">
            <h2 className="font-semibold text-heading mb-4">Required Skills</h2>
            <div className="flex flex-wrap gap-2 mb-4">
              {job.required_skills.map(skill => {
                const norm    = skill.toLowerCase()
                const isMatch = hasSkills && matched.includes(norm)
                return <SkillPill key={skill} skill={skill} variant={!hasSkills ? 'required' : isMatch ? 'matched' : 'missing'} />
              })}
            </div>

            {job.nice_to_have?.length > 0 && (
              <>
                <h3 className="text-sm font-medium text-muted mb-2 mt-4">Nice to have</h3>
                <div className="flex flex-wrap gap-2">
                  {job.nice_to_have.map(s => <SkillPill key={s} skill={s} variant="default" />)}
                </div>
              </>
            )}

            {hasSkills && (
              <div className="mt-5 pt-5 border-t divider space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle size={14} className="text-emerald-500" />
                      <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">You have ({matched.length})</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {matched.length > 0 ? matched.map(s => <SkillPill key={s} skill={s} variant="matched" size="sm" />) : <span className="text-xs text-muted">None yet</span>}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <XCircle size={14} className="text-red-400" />
                      <span className="text-sm font-medium text-red-600 dark:text-red-400">Missing ({missing.length})</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {missing.length > 0 ? missing.map(s => <SkillPill key={s} skill={s} variant="missing" size="sm" />) : <span className="text-xs text-muted">All covered! 🎉</span>}
                    </div>
                  </div>
                </div>
                {bonus.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Plus size={14} className="text-blue-500" />
                      <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Your bonus skills ({bonus.length})</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {bonus.map(s => <SkillPill key={s} skill={s} variant="bonus" size="sm" />)}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Match score */}
          {hasSkills && (
            <div className={`card p-6 text-center border-0 ${colors.bg}`}>
              <div className="flex items-center justify-center gap-2 mb-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                <Sparkles size={12} className={colors.text} /> AI Skill Match
              </div>
              <MatchScoreRing score={score} size="lg" showLabel />
              <div className="mt-4 text-xs text-muted">
                <span className="font-bold text-heading">{matched.length}</span> of <span className="font-bold">{job.required_skills.length}</span> required skills matched
              </div>
              {missing.length > 0 && (
                <Link to="/profile" className="mt-3 block text-xs text-brand-600 hover:underline">
                  Add {missing.length} missing skill{missing.length > 1 ? 's' : ''} →
                </Link>
              )}
            </div>
          )}

          {/* Apply */}
          <div className="card p-5">
            {existingApp ? (
              <div className="text-center">
                <CheckCircle size={32} className="text-emerald-500 mx-auto mb-2" />
                <p className="font-semibold text-heading mb-1">Application Submitted</p>
                <p className="text-xs text-muted mb-4">Applied {new Date(existingApp.applied_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                <Link to="/applications" className="btn-secondary w-full justify-center text-sm">View Application</Link>
              </div>
            ) : (
              <div className="space-y-2">
                <button onClick={() => setApplyOpen(true)} className="btn-primary w-full justify-center py-2.5 text-base">
                  Apply Now
                </button>
                {!hasSkills && (
                  <p className="text-xs text-muted text-center">
                    <Link to="/profile" className="text-brand-600 hover:underline">Add skills</Link> to see your match score first
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-heading mb-3">Job details</h3>
            <dl className="space-y-2.5 text-sm">
              {[
                { label: 'Type',       value: job.type },
                { label: 'Location',   value: job.location },
                { label: 'Salary',     value: job.salary || 'Not specified' },
                { label: 'Applicants', value: `${job.applicant_count} applied` },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-2">
                  <dt className="text-muted flex-shrink-0">{label}</dt>
                  <dd className="font-medium text-heading text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Tip card */}
          {hasSkills && missing.length > 0 && (
            <div className="card p-4 bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-800">
              <div className="flex items-start gap-2">
                <Lightbulb size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                  Learning <strong>{missing[0]}</strong>{missing.length > 1 ? ` and ${missing.length - 1} other skill${missing.length > 2 ? 's' : ''}` : ''} would boost your match score significantly.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Similar jobs */}
      {similar.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-bold text-heading mb-4">Similar roles you might like</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {similar.map(j => (
              <Link key={j.id} to={`/jobs/${j.id}`} className="card p-4 flex items-start gap-3 hover:shadow-md hover:border-brand-200 dark:hover:border-brand-700 transition-all group">
                <div className={`w-10 h-10 rounded-xl ${j.company_color || 'bg-slate-700'} flex items-center justify-center flex-shrink-0`}>
                  <span className="text-white font-bold text-sm">{j.company_logo}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-heading group-hover:text-brand-600 truncate">{j.title}</p>
                  <p className="text-xs text-muted">{j.company}</p>
                  {hasSkills && <p className="text-xs text-brand-600 font-medium mt-1">{j.score}% match</p>}
                </div>
                <ChevronRight size={14} className="text-slate-300 group-hover:text-brand-500 flex-shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Apply modal */}
      <Modal isOpen={applyOpen} onClose={() => setApplyOpen(false)} title={`Apply to ${job.title} at ${job.company}`}>
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-brand-50 dark:bg-brand-900/20 rounded-xl">
            <div className={`w-10 h-10 rounded-xl ${job.company_color} flex items-center justify-center`}>
              <span className="text-white font-bold">{job.company_logo}</span>
            </div>
            <div>
              <p className="font-semibold text-heading text-sm">{job.title}</p>
              <p className="text-xs text-muted">{job.company} · {job.location}</p>
            </div>
            {hasSkills && <MatchScoreRing score={score} size="sm" />}
          </div>
          <div>
            <label className="label">Cover note <span className="text-muted font-normal">(optional)</span></label>
            <textarea
              className="input resize-none"
              rows={4}
              placeholder="Briefly explain why you're a great fit…"
              value={coverNote}
              onChange={e => setCoverNote(e.target.value)}
            />
          </div>
          <div className="flex gap-3 pt-1">
            <button className="btn-secondary flex-1 justify-center" onClick={() => setApplyOpen(false)}>Cancel</button>
            <button className="btn-primary flex-1 justify-center" onClick={handleApply} disabled={applying}>
              {applying ? 'Submitting…' : 'Submit Application'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
