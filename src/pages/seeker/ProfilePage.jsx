import React, { useState, useRef, useMemo } from 'react'
import {
  MapPin, Upload, Plus, Sparkles, Save, Edit3,
  FileText, Lightbulb, CheckCircle2, Circle, Briefcase,
  X, RefreshCw, ChevronRight, Clock
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { SKILL_CATEGORIES } from '../../data/skills'
import { parseResume } from '../../lib/resumeParser'
import { SkillPill } from '../../components/ui/SkillPill'
import { Modal } from '../../components/ui/Modal'
import { ResumePreview } from '../../components/ui/ResumePreview'
import { SuggestInput } from '../../components/ui/SuggestInput'

const TITLE_SUGGESTIONS = [
  'Software Engineer','Senior Software Engineer','Staff Software Engineer',
  'Frontend Engineer','Senior Frontend Engineer','Backend Engineer','Senior Backend Engineer',
  'Full-Stack Engineer','Full-Stack Developer','React Developer','Node.js Developer',
  'Python Developer','Go Engineer','iOS Developer','Android Developer','Mobile Developer',
  'React Native Engineer','DevOps Engineer','Site Reliability Engineer','Platform Engineer',
  'Cloud Engineer','Data Scientist','Data Analyst','Data Engineer',
  'Machine Learning Engineer','AI Engineer','Security Engineer',
  'UI/UX Engineer','Product Designer','Engineering Manager','Tech Lead',
  'Principal Engineer','Software Architect','QA Engineer','Technical Writer',
]
const LOCATION_SUGGESTIONS = [
  'Remote (India)', 'Remote (Global)',
  'Bengaluru, Karnataka', 'Mumbai, Maharashtra', 'Hyderabad, Telangana',
  'Pune, Maharashtra', 'Chennai, Tamil Nadu', 'Gurugram, Haryana',
  'Noida, Uttar Pradesh', 'Delhi / NCR', 'Kolkata, West Bengal',
  'Ahmedabad, Gujarat', 'Jaipur, Rajasthan', 'Kochi, Kerala',
  'Coimbatore, Tamil Nadu', 'Indore, Madhya Pradesh', 'Chandigarh',
  'Mysuru, Karnataka', 'Thiruvananthapuram, Kerala',
]
const EXPERIENCE_SUGGESTIONS = [
  'Less than 1 year','1 year','2 years','3 years','4 years','5 years',
  '6 years','7 years','8 years','9 years','10 years','10+ years','15+ years',
  '1–2 years','2–4 years','3–5 years','5–7 years','7–10 years',
  'Student / Intern','Fresh Graduate',
]

// ── Resume tips ───────────────────────────────────────────────────────────────
const SKILL_TIPS = {
  'React':           'List React projects with real user numbers — "10k daily users" beats "built React app".',
  'TypeScript':      'Mention strict mode and migration work — it signals you use TS properly, not just as a linter.',
  'Node.js':         'Highlight API throughput or uptime metrics. Backend engineers love concrete numbers.',
  'Python':          'Group by domain: web (Flask/Django), data (pandas), or ML (PyTorch/sklearn).',
  'Machine Learning':'Include dataset sizes and model metrics. "97% accuracy on 500k records" is memorable.',
  'AWS':             'List specific services used: EC2, Lambda, S3, RDS — not just "AWS".',
  'Docker':          'Mention multi-stage builds and production Dockerfiles specifically.',
  'PostgreSQL':      'Call out query optimisation work — EXPLAIN ANALYZE, indexing, schema design.',
  'GraphQL':         'Clarify whether you built the schema/resolvers or just consumed the API.',
  'Kubernetes':      'Distinguish cluster management from just deploying to a cluster — it matters.',
  'Figma':           'Link your Figma portfolio if you have one. A file beats a bullet point.',
  'LLMs':            'Name the use case: RAG, fine-tuning, function calling, evaluation. Be specific.',
  'Go':              'Highlight concurrency patterns and performance benchmarks if relevant.',
  'Rust':            'Mention unsafe code experience or systems-level work if applicable.',
}
const GENERIC_TIPS = [
  'Use active verbs: "Built", "Reduced", "Shipped", "Led" — not "Responsible for" or "Helped with".',
  'Add a one-line summary describing who you are and what you want next.',
  'Remove every job older than 10 years unless directly relevant.',
  'Tailor your skills section to match the job\'s required skills — exact wording matters for ATS.',
  'Quantify at least 3 achievements with real numbers — percentages, users, revenue, time saved.',
  'Keep it to 1 page if under 5 years experience, 2 pages maximum for everyone else.',
]

function buildTips(skills) {
  const tips = []
  for (const skill of skills) {
    if (SKILL_TIPS[skill] && tips.length < 4) tips.push(SKILL_TIPS[skill])
  }
  const generics = GENERIC_TIPS.slice(0, 6 - tips.length)
  return [...tips, ...generics]
}

// ── Profile Strength ──────────────────────────────────────────────────────────
function ProfileStrength({ user, skills }) {
  const checks = [
    { label: 'Full name',  done: !!user?.name?.trim()     },
    { label: 'Title',      done: !!user?.title?.trim()    },
    { label: 'Location',   done: !!user?.location?.trim() },
    { label: 'Bio',        done: !!user?.bio?.trim()      },
    { label: '10+ skills', done: skills.length >= 10      },
  ]
  const count = checks.filter(c => c.done).length
  const next  = checks.find(c => !c.done)

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-heading">Profile Strength</h3>
        <span className={`text-xs font-bold ${count === 5 ? 'text-emerald-600' : 'text-brand-600'}`}>{count}/{checks.length}</span>
      </div>
      <div className="flex gap-1 mb-3">
        {checks.map((c, i) => (
          <div key={i} title={c.label}
            className={`flex-1 h-2 rounded-full transition-all duration-500 ${c.done ? (count === 5 ? 'bg-emerald-500' : 'bg-brand-500') : 'bg-slate-200 dark:bg-slate-700'}`}
          />
        ))}
      </div>
      <div className="space-y-1.5">
        {checks.map((c, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            {c.done
              ? <CheckCircle2 size={13} className="text-emerald-500 flex-shrink-0" />
              : <Circle size={13} className="text-slate-300 dark:text-slate-600 flex-shrink-0" />}
            <span className={c.done ? 'text-muted line-through' : 'text-heading'}>{c.label}</span>
          </div>
        ))}
      </div>
      {next && (
        <p className="text-xs text-brand-600 dark:text-brand-400 mt-2.5 font-medium flex items-center gap-1">
          Next: {next.label} <ChevronRight size={11} />
        </p>
      )}
      {count === 5 && (
        <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2.5 font-semibold">✨ Profile complete!</p>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export function ProfilePage() {
  const { state, dispatch, notify } = useApp()
  const { currentUser } = state

  const [editing,   setEditing]   = useState(false)
  const [form,      setForm]      = useState({
    name:       currentUser?.name       || '',
    title:      currentUser?.title      || '',
    location:   currentUser?.location   || '',
    bio:        currentUser?.bio        || '',
    experience: currentUser?.experience || '',
  })
  const [skills,     setSkills]     = useState(currentUser?.skills || [])
  const [activeTab,  setTab]        = useState('select')
  const [searchSkill,setSearch]     = useState('')
  const [tipsOpen,   setTipsOpen]   = useState(false)

  // Resume upload states
  const [uploadState,  setUploadState]  = useState('idle')   // 'idle' | 'reading' | 'parsing' | 'done' | 'error'
  const [parsedResume, setParsedResume] = useState(null)
  const [resumeOpen,   setResumeOpen]   = useState(false)
  const [dragOver,     setDragOver]     = useState(false)
  const fileRef = useRef(null)

  const saveProfile = () => {
    dispatch({ type: 'UPDATE_PROFILE', updates: { ...form, skills } })
    notify('Profile saved! ✅')
    setEditing(false)
  }

  const toggleSkill = (skill) =>
    setSkills(prev => prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill])

  // ── Resume upload flow ──────────────────────────────────────────────────────
  const handleFile = async (file) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { notify('File too large — max 5 MB.', 'error'); return }

    setUploadState('reading')
    await new Promise(r => setTimeout(r, 300))   // let UI update
    setUploadState('parsing')

    try {
      const result = await parseResume(file)
      setParsedResume(result)
      setUploadState('done')
      setResumeOpen(true)
    } catch (err) {
      console.error(err)
      setUploadState('error')
      notify('Could not parse resume — try a plain .txt version.', 'error')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleInputChange = (e) => handleFile(e.target.files?.[0])

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files?.[0])
  }

  const handleAcceptResume = (extractedSkills) => {
    const merged = Array.from(new Set([...skills, ...extractedSkills]))
    setSkills(merged)
    setResumeOpen(false)
    dispatch({ type: 'UPDATE_PROFILE', updates: { skills: merged } })
    const newCount = extractedSkills.filter(s => !skills.includes(s)).length
    notify(newCount > 0 ? `Added ${newCount} new skill${newCount > 1 ? 's' : ''} from your resume! 🎉` : 'Skills already up to date.', 'success')
  }

  const tips = useMemo(() => buildTips(skills), [skills])

  const filteredCategories = SKILL_CATEGORIES.map(cat => ({
    ...cat,
    skills: cat.skills.filter(s => s.toLowerCase().includes(searchSkill.toLowerCase())),
  })).filter(cat => cat.skills.length > 0)

  const uploadStateLabel = {
    idle:    null,
    reading: { text: 'Reading file…',         color: 'text-brand-600',   pulse: true  },
    parsing: { text: 'Extracting skills…',    color: 'text-brand-600',   pulse: true  },
    done:    { text: 'Resume parsed!',         color: 'text-emerald-600', pulse: false },
    error:   { text: 'Parse failed.',          color: 'text-red-600',     pulse: false },
  }[uploadState]

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-heading mb-1">My Profile</h1>
          <p className="text-sm text-muted">Your skills power every match score across all job listings.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setTipsOpen(true)} className="btn-secondary text-xs gap-1.5 py-1.5">
            <Lightbulb size={14} className="text-amber-500" /> Resume Tips
          </button>
          {!editing ? (
            <button className="btn-secondary" onClick={() => setEditing(true)}>
              <Edit3 size={15} /> Edit Profile
            </button>
          ) : (
            <button className="btn-primary" onClick={saveProfile}>
              <Save size={15} /> Save Changes
            </button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* ── Left column ── */}
        <div className="space-y-5">
          {/* Avatar + info card */}
          <div className="card p-6 text-center">
            <div className={`w-20 h-20 rounded-full ${currentUser?.avatar_color || 'bg-brand-500'} flex items-center justify-center mx-auto mb-4 shadow-lg`}>
              <span className="text-3xl font-black text-white">{currentUser?.name?.charAt(0)}</span>
            </div>

            {editing ? (
              <div className="space-y-3 text-left">
                <div>
                  <label className="label">Full name</label>
                  <input className="input text-sm" placeholder="Jane Smith"
                    value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                </div>
                <SuggestInput
                  label="Job title"
                  placeholder="e.g. Senior Engineer"
                  value={form.title}
                  onChange={v => setForm(p => ({ ...p, title: v }))}
                  suggestions={TITLE_SUGGESTIONS}
                  icon={<Briefcase size={14} />}
                />
                <SuggestInput
                  label="Location"
                  placeholder="Remote, NYC, London"
                  value={form.location}
                  onChange={v => setForm(p => ({ ...p, location: v }))}
                  suggestions={LOCATION_SUGGESTIONS}
                  icon={<MapPin size={14} />}
                />
                <SuggestInput
                  label="Years of experience"
                  placeholder="e.g. 4 years"
                  value={form.experience}
                  onChange={v => setForm(p => ({ ...p, experience: v }))}
                  suggestions={EXPERIENCE_SUGGESTIONS}
                  icon={<Clock size={14} />}
                />
                <div>
                  <label className="label">Bio</label>
                  <textarea className="input resize-none text-sm" rows={3}
                    placeholder="One or two sentences about you and what you're looking for…"
                    value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} />
                </div>
                <button className="btn-primary w-full justify-center text-sm" onClick={saveProfile}>
                  <Save size={14} /> Save Changes
                </button>
              </div>
            ) : (
              <div>
                <h2 className="text-lg font-bold text-heading">{currentUser?.name}</h2>
                {currentUser?.title && (
                  <p className="text-sm text-brand-600 dark:text-brand-400 font-medium mt-0.5">{currentUser.title}</p>
                )}
                {currentUser?.experience && (
                  <p className="text-xs text-muted mt-1 flex items-center justify-center gap-1">
                    <Briefcase size={11} />{currentUser.experience} experience
                  </p>
                )}
                {currentUser?.location && (
                  <p className="text-xs text-muted flex items-center justify-center gap-1 mt-0.5">
                    <MapPin size={11} />{currentUser.location}
                  </p>
                )}
                {currentUser?.bio && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 leading-relaxed text-left">{currentUser.bio}</p>
                )}
                {!currentUser?.bio && (
                  <button onClick={() => setEditing(true)}
                    className="mt-3 text-xs text-brand-600 hover:underline">
                    + Add bio
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Profile strength */}
          <ProfileStrength user={editing ? { ...currentUser, ...form } : currentUser} skills={skills} />

          {/* Stats */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-heading mb-3">Quick Stats</h3>
            <dl className="space-y-2 text-sm">
              {[
                { label: 'Skills',       value: skills.length },
                { label: 'Applications', value: state.applications.filter(a => a.seeker_id === currentUser?.id).length },
                { label: 'Saved jobs',   value: state.savedJobs.length },
                { label: 'Jobs available', value: state.jobs.length },
              ].map(s => (
                <div key={s.label} className="flex justify-between">
                  <dt className="text-muted">{s.label}</dt>
                  <dd className="font-semibold text-brand-700 dark:text-brand-400">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* ── Right column ── */}
        <div className="lg:col-span-2 space-y-5">
          {/* Current skills */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-heading">Your Skills</h2>
              <div className="flex items-center gap-2">
                {skills.length > 0 && (
                  <span className="badge bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400 font-semibold">
                    {skills.length} skills
                  </span>
                )}
              </div>
            </div>
            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {skills.map(s => (
                  <SkillPill
                    key={s}
                    skill={s}
                    variant="selected"
                    onRemove={() => setSkills(prev => prev.filter(x => x !== s))}
                  />
                ))}
              </div>
            ) : (
              <div className="py-6 text-center">
                <Sparkles size={24} className="text-slate-200 dark:text-slate-700 mx-auto mb-2" />
                <p className="text-sm text-muted">No skills yet — upload your resume or pick from the list below.</p>
              </div>
            )}
          </div>

          {/* Add skills card */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-5">
              <Sparkles size={16} className="text-brand-500" />
              <h2 className="font-semibold text-heading">Add Skills</h2>
            </div>

            {/* Tab switcher */}
            <div className="flex gap-2 mb-5 p-1 bg-slate-100 dark:bg-slate-700/50 rounded-xl">
              {[
                { id: 'upload', label: '📄 Upload Resume' },
                { id: 'select', label: '🔍 Pick from list' },
              ].map(t => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === t.id
                      ? 'bg-white dark:bg-slate-800 text-heading shadow-sm'
                      : 'text-muted hover:text-heading'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* ── Upload tab ── */}
            {activeTab === 'upload' && (
              <div className="space-y-4">
                {/* Drop zone */}
                <div
                  onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => uploadState === 'idle' || uploadState === 'done' || uploadState === 'error' ? fileRef.current?.click() : null}
                  className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
                    dragOver
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 scale-[1.01]'
                      : uploadState === 'done'
                        ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
                        : uploadState === 'error'
                          ? 'border-red-300 bg-red-50 dark:bg-red-900/20'
                          : 'border-slate-200 dark:border-slate-600 hover:border-brand-300 hover:bg-brand-50 dark:hover:bg-brand-900/10'
                  }`}
                >
                  {uploadState === 'idle' || uploadState === 'error' ? (
                    <>
                      <Upload size={30} className="text-slate-300 dark:text-slate-500 mx-auto mb-3" />
                      <p className="text-sm font-semibold text-heading mb-1">
                        {dragOver ? 'Drop it here!' : 'Drop your resume or click to browse'}
                      </p>
                      <p className="text-xs text-muted">.pdf, .txt, .doc · Max 5 MB</p>
                      {uploadState === 'error' && (
                        <p className="text-xs text-red-600 mt-1 font-medium">Parse failed — try a .txt version</p>
                      )}
                    </>
                  ) : uploadState === 'reading' || uploadState === 'parsing' ? (
                    <div className="py-2">
                      <div className="flex justify-center mb-3">
                        <div className="flex gap-1">
                          {[0, 1, 2].map(i => (
                            <div key={i} className="w-2.5 h-2.5 rounded-full bg-brand-500 animate-bounce"
                              style={{ animationDelay: `${i * 0.15}s` }} />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-brand-600">{uploadStateLabel?.text}</p>
                      <p className="text-xs text-muted mt-1">
                        {uploadState === 'reading' ? 'Reading file contents…' : 'Detecting skills, experience, education…'}
                      </p>
                    </div>
                  ) : (
                    <div className="py-2">
                      <CheckCircle2 size={32} className="text-emerald-500 mx-auto mb-2" />
                      <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Resume parsed!</p>
                      <p className="text-xs text-muted mt-1">{parsedResume?.skills.length} skills · {parsedResume?.wordCount} words</p>
                    </div>
                  )}
                </div>

                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.txt,.doc,.docx"
                  className="hidden"
                  onChange={handleInputChange}
                />

                {/* View preview button */}
                {parsedResume && uploadState === 'done' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setResumeOpen(true)}
                      className="btn-primary flex-1 justify-center gap-2"
                    >
                      <FileText size={15} /> View Resume Analysis
                    </button>
                    <button
                      onClick={() => { setUploadState('idle'); setParsedResume(null) }}
                      className="btn-secondary px-3"
                      title="Upload a different file"
                    >
                      <RefreshCw size={15} />
                    </button>
                  </div>
                )}

                {/* Info callout */}
                <div className="flex items-start gap-2.5 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
                  <FileText size={14} className="text-blue-500 flex-shrink-0 mt-0.5" />
                  <div className="text-xs text-blue-700 dark:text-blue-300">
                    <p className="font-semibold mb-0.5">Best results with plain text</p>
                    <p className="text-blue-600 dark:text-blue-400">If you have a PDF, copy the text into a .txt file for more accurate skill extraction. Image-based PDFs won't parse.</p>
                  </div>
                </div>
              </div>
            )}

            {/* ── Select tab ── */}
            {activeTab === 'select' && (
              <div>
                <input
                  className="input mb-4 text-sm"
                  placeholder="Search 80+ skills…"
                  value={searchSkill}
                  onChange={e => setSearch(e.target.value)}
                />
                {searchSkill && filteredCategories.length === 0 && (
                  <p className="text-sm text-muted text-center py-4">No skills match "{searchSkill}"</p>
                )}
                <div className="space-y-5 max-h-96 overflow-y-auto pr-1">
                  {filteredCategories.map(cat => (
                    <div key={cat.name}>
                      <h3 className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">{cat.name}</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {cat.skills.map(skill => (
                          <SkillPill
                            key={skill}
                            skill={skill}
                            variant={skills.includes(skill) ? 'selected' : 'selectable'}
                            onClick={() => toggleSkill(skill)}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                  <span className="text-xs text-muted">{skills.length} selected</span>
                  <button className="btn-primary text-sm" onClick={saveProfile}>
                    <Save size={14} /> Save Skills
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Resume preview modal ── */}
      <Modal
        isOpen={resumeOpen}
        onClose={() => setResumeOpen(false)}
        title="Resume Analysis"
        size="lg"
      >
        {parsedResume && (
          <ResumePreview
            resume={parsedResume}
            existingSkills={skills}
            onAccept={handleAcceptResume}
            onDismiss={() => setResumeOpen(false)}
          />
        )}
      </Modal>

      {/* ── Resume Tips modal ── */}
      <Modal isOpen={tipsOpen} onClose={() => setTipsOpen(false)} title="Resume Tips for Your Skill Set" size="md">
        <div className="space-y-3">
          {tips.map((tip, i) => (
            <div key={i} className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-100 dark:border-amber-800">
              <Lightbulb size={15} className="text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{tip}</p>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  )
}
