import React, { useState, useMemo } from 'react'
import { Building2, Edit3, Save, MapPin, Users, Briefcase, TrendingUp, Award } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch } from '../../lib/skillEngine'

export function RecruiterProfilePage() {
  const { state, dispatch, notify } = useApp()
  const { currentUser, jobs, applications, seekers } = state

  const myJobs = jobs.filter(j => j.recruiter_id === currentUser?.id)
  const myApps = applications.filter(a => myJobs.some(j => j.id === a.job_id))

  const [editing, setEditing] = useState(false)
  const [form, setForm]       = useState({
    name:    currentUser?.name    || '',
    company: currentUser?.company || '',
    location:currentUser?.location|| '',
    bio:     currentUser?.bio     || '',
    website: currentUser?.website || '',
  })

  const save = () => {
    dispatch({ type: 'UPDATE_PROFILE', updates: form })
    notify('Profile saved!')
    setEditing(false)
  }

  const topJob = [...myJobs].sort((a, b) => b.applicant_count - a.applicant_count)[0]

  // Compute match scores once — reused by avgMatchScore and pool health
  const enrichedApps = useMemo(() => myApps.map(app => {
    const job    = myJobs.find(j => j.id === app.job_id)
    const seeker = seekers.find(s => s.id === app.seeker_id)
    const score  = job && seeker ? computeMatch(seeker.skills || [], job.required_skills).score : 0
    return { ...app, score }
  }), [myApps, myJobs, seekers])

  const avgMatchScore = useMemo(() => {
    if (!enrichedApps.length) return 0
    return Math.round(enrichedApps.reduce((s, a) => s + a.score, 0) / enrichedApps.length)
  }, [enrichedApps])

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading mb-1">Recruiter Profile</h1>
          <p className="text-sm text-muted">Your company info shown to applicants when they view your jobs.</p>
        </div>
        {!editing ? (
          <button className="btn-secondary" onClick={() => setEditing(true)}><Edit3 size={15} /> Edit</button>
        ) : (
          <button className="btn-primary" onClick={save}><Save size={15} /> Save</button>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-5">
          {/* Avatar */}
          <div className="card p-6 text-center">
            <div className={`w-20 h-20 rounded-2xl ${currentUser?.avatar_color || 'bg-brand-500'} flex items-center justify-center mx-auto mb-4`}>
              <span className="text-3xl font-bold text-white">{currentUser?.name?.charAt(0)}</span>
            </div>
            {editing ? (
              <div className="space-y-3 text-left">
                {[
                  { key: 'name',    label: 'Your name',     ph: 'Priya Sharma'     },
                  { key: 'company', label: 'Company',       ph: 'Razorpay / Zepto' },
                  { key: 'location',label: 'Location',      ph: 'Bengaluru, Remote (India)' },
                  { key: 'website', label: 'Company URL',   ph: 'https://acme.com'},
                ].map(f => (
                  <div key={f.key}>
                    <label className="label">{f.label}</label>
                    <input className="input text-sm" placeholder={f.ph}
                      value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} />
                  </div>
                ))}
                <div>
                  <label className="label">About you</label>
                  <textarea className="input resize-none text-sm" rows={3}
                    placeholder="Brief bio shown to candidates…"
                    value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} />
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-lg font-bold text-heading">{currentUser?.name}</h2>
                {currentUser?.company && (
                  <p className="text-sm text-brand-600 dark:text-brand-400 font-medium mt-0.5 flex items-center justify-center gap-1">
                    <Building2 size={13} />{currentUser.company}
                  </p>
                )}
                {currentUser?.location && (
                  <p className="text-xs text-muted flex items-center justify-center gap-1 mt-1"><MapPin size={11} />{currentUser.location}</p>
                )}
                {currentUser?.bio && <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 leading-relaxed text-left">{currentUser.bio}</p>}
                {currentUser?.website && (
                  <a href={currentUser.website} target="_blank" rel="noopener noreferrer"
                    className="text-xs text-brand-600 hover:underline mt-2 block">{currentUser.website}</a>
                )}
              </div>
            )}
          </div>

          {/* Quick stats */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-heading mb-3">Your Stats</h3>
            <dl className="space-y-2.5 text-sm">
              {[
                { label: 'Jobs posted',     value: myJobs.length    },
                { label: 'Total applicants',value: myApps.length    },
                { label: 'Avg match score', value: `${avgMatchScore}%` },
                { label: 'Offers extended', value: myApps.filter(a => a.status === 'offer').length },
              ].map(s => (
                <div key={s.label} className="flex justify-between">
                  <dt className="text-muted">{s.label}</dt>
                  <dd className="font-semibold text-brand-700 dark:text-brand-400">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Right */}
        <div className="lg:col-span-2 space-y-5">
          {/* Posting history */}
          <div className="card p-5">
            <h2 className="font-semibold text-heading mb-4 flex items-center gap-2"><Briefcase size={16} className="text-brand-500" /> Your Job Posts</h2>
            {myJobs.length === 0 ? (
              <p className="text-sm text-muted">No jobs posted yet.</p>
            ) : (
              <div className="space-y-3">
                {myJobs.map(job => {
                  const appCount = applications.filter(a => a.job_id === job.id).length
                  return (
                    <div key={job.id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                      <div className={`w-9 h-9 rounded-lg ${job.company_color || 'bg-slate-700'} flex items-center justify-center flex-shrink-0`}>
                        <span className="text-white font-bold text-sm">{job.company_logo}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-heading truncate">{job.title}</p>
                        <p className="text-xs text-muted">{job.location} · {job.type}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-sm font-bold text-brand-600">{appCount}</div>
                        <div className="text-xs text-muted">applicants</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Top applicant pool insight */}
          {myApps.length > 0 && (
            <div className="card p-5">
              <h2 className="font-semibold text-heading mb-4 flex items-center gap-2"><TrendingUp size={16} className="text-brand-500" /> Applicant Pool Health</h2>
              <div className="space-y-3">
                {[
                  { label: 'Strong matches (70%+)', count: enrichedApps.filter(a => a.score >= 70).length,                        color: 'bg-emerald-500' },
                  { label: 'Medium (40–69%)',        count: enrichedApps.filter(a => a.score >= 40 && a.score < 70).length,       color: 'bg-amber-500'   },
                  { label: 'Low (<40%)',             count: enrichedApps.filter(a => a.score < 40).length,                        color: 'bg-red-400'     },
                ].map(s => (
                  <div key={s.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-heading">{s.label}</span>
                      <span className="font-bold text-heading">{s.count}</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className={`h-full ${s.color} rounded-full transition-all duration-700`}
                        style={{ width: enrichedApps.length ? `${(s.count / enrichedApps.length) * 100}%` : '0' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
