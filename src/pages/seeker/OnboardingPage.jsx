import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle, ChevronRight, ChevronLeft, Zap, Upload, Sparkles, Briefcase, MapPin, Clock } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { SKILL_CATEGORIES } from '../../data/skills'
import { parseResume } from '../../lib/resumeParser'
import { SkillPill } from '../../components/ui/SkillPill'
import { Modal } from '../../components/ui/Modal'
import { ResumePreview } from '../../components/ui/ResumePreview'
import { SuggestInput } from '../../components/ui/SuggestInput'

const STEPS = ['Welcome', 'Your Info', 'Add Skills', 'All Done!']

// ── Suggestion lists ──────────────────────────────────────────────────────────
const TITLE_SUGGESTIONS = [
  'Software Engineer', 'Senior Software Engineer', 'Staff Software Engineer',
  'Frontend Engineer', 'Senior Frontend Engineer',
  'Backend Engineer',  'Senior Backend Engineer',
  'Full-Stack Engineer', 'Full-Stack Developer',
  'React Developer', 'Vue.js Developer', 'Angular Developer',
  'Node.js Developer', 'Python Developer', 'Go Engineer',
  'iOS Developer', 'Android Developer', 'Mobile Developer',
  'React Native Engineer',
  'DevOps Engineer', 'Site Reliability Engineer', 'Platform Engineer',
  'Cloud Engineer', 'Infrastructure Engineer',
  'Data Scientist', 'Data Analyst', 'Data Engineer',
  'Machine Learning Engineer', 'AI Engineer', 'MLOps Engineer',
  'Security Engineer', 'Cybersecurity Analyst',
  'UI/UX Engineer', 'Product Designer', 'Design Engineer',
  'Engineering Manager', 'Tech Lead', 'Principal Engineer',
  'Software Architect', 'Solutions Architect',
  'QA Engineer', 'Test Engineer', 'SDET',
  'Blockchain Developer', 'Embedded Systems Engineer',
  'Technical Writer', 'Developer Advocate',
]

const LOCATION_SUGGESTIONS = [
  'Remote (India)', 'Remote (Global)',
  'Bengaluru, Karnataka', 'Mumbai, Maharashtra', 'Hyderabad, Telangana',
  'Pune, Maharashtra', 'Chennai, Tamil Nadu', 'Gurugram, Haryana',
  'Noida, Uttar Pradesh', 'Delhi / NCR', 'Kolkata, West Bengal',
  'Ahmedabad, Gujarat', 'Jaipur, Rajasthan', 'Kochi, Kerala',
  'Coimbatore, Tamil Nadu', 'Indore, Madhya Pradesh', 'Chandigarh',
  'Mysuru, Karnataka', 'Thiruvananthapuram, Kerala', 'Vadodara, Gujarat',
  'Bhubaneswar, Odisha', 'Nagpur, Maharashtra', 'Visakhapatnam, Andhra Pradesh',
]

const EXPERIENCE_SUGGESTIONS = [
  'Less than 1 year', '1 year', '2 years', '3 years',
  '4 years', '5 years', '6 years', '7 years', '8 years',
  '9 years', '10 years', '10+ years', '15+ years', '20+ years',
  '1–2 years', '2–4 years', '3–5 years', '5–7 years', '7–10 years',
  'Student / Intern', 'Fresh Graduate',
]
// ─────────────────────────────────────────────────────────────────────────────

const RECOMMENDED_BUNDLES = [
  { name: 'Frontend Dev',     skills: ['React', 'TypeScript', 'CSS', 'JavaScript', 'Next.js', 'Tailwind CSS'] },
  { name: 'Backend Dev',      skills: ['Node.js', 'Python', 'PostgreSQL', 'REST API', 'Docker', 'AWS'] },
  { name: 'Full-Stack Dev',   skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'REST API', 'Docker'] },
  { name: 'ML / AI Engineer', skills: ['Python', 'Machine Learning', 'PyTorch', 'AWS', 'SQL', 'NumPy'] },
  { name: 'DevOps Engineer',  skills: ['Kubernetes', 'Docker', 'Terraform', 'AWS', 'CI/CD', 'Linux'] },
  { name: 'Mobile Developer', skills: ['React Native', 'TypeScript', 'iOS Development', 'REST API', 'Expo'] },
]

export function OnboardingPage() {
  const { state, dispatch, notify } = useApp()
  const navigate = useNavigate()

  const [step,     setStep]     = useState(0)
  const [form,     setForm]     = useState({ name: state.currentUser?.name || '', title: '', location: '', experience: '' })
  const [skills,   setSkills]   = useState([])
  const [parsing,  setParsing]  = useState(false)
  const [bundle,   setBundle]   = useState(null)
  const [parsedResume, setParsedResume] = useState(null)
  const [previewOpen, setPreviewOpen]   = useState(false)
  const [uploadState, setUploadState]   = useState('idle')
  const fileRef = React.useRef(null)

  const toggleSkill = s => setSkills(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])

  const applyBundle = (b) => {
    setBundle(b.name)
    setSkills(prev => Array.from(new Set([...prev, ...b.skills])))
  }

  const handleResume = async (e) => {
    const file = e.target.files?.[0]; if (!file) return
    setUploadState('parsing')
    try {
      const result = await parseResume(file)
      setParsedResume(result)
      setUploadState('done')
      setPreviewOpen(true)
    } catch {
      setUploadState('error')
      notify('Could not parse — pick skills manually.', 'error')
    } finally { e.target.value = '' }
  }

  const handleAcceptResume = (extractedSkills) => {
    setSkills(prev => Array.from(new Set([...prev, ...extractedSkills])))
    setPreviewOpen(false)
    notify(`Added ${extractedSkills.length} skills from your resume!`)
  }

  const finish = () => {
    dispatch({ type: 'UPDATE_PROFILE', updates: { ...form, skills, onboarded: true } })
    notify(`Welcome to SkillMatch, ${form.name || state.currentUser?.name}! 🎉`)
    navigate('/jobs')
  }

  const pct = ((step) / (STEPS.length - 1)) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 font-bold text-xl text-heading mb-2">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center">
              <Zap size={18} className="text-white" fill="white" />
            </div>
            SkillMatch
          </div>
          <p className="text-muted text-sm">Let's set up your profile in {STEPS.length - 1} quick steps</p>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            {STEPS.map((s, i) => (
              <div key={s} className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                  i < step  ? 'bg-brand-600 border-brand-600 text-white' :
                  i === step ? 'bg-white dark:bg-slate-800 border-brand-600 text-brand-600 scale-110 shadow-md shadow-brand-100' :
                               'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-muted'
                }`}>
                  {i < step ? <CheckCircle size={14} /> : i + 1}
                </div>
                <span className={`text-xs mt-1 font-medium hidden sm:block ${i <= step ? 'text-brand-600' : 'text-muted'}`}>{s}</span>
              </div>
            ))}
          </div>
          <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-1">
            <div className="h-full bg-brand-600 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* Card */}
        <div className="card p-8 animate-slide-up">
          {/* Step 0 — Welcome */}
          {step === 0 && (
            <div className="text-center">
              <div className="text-6xl mb-4">👋</div>
              <h2 className="text-2xl font-bold text-heading mb-3">Welcome, {state.currentUser?.name?.split(' ')[0]}!</h2>
              <p className="text-muted leading-relaxed mb-6">We'll set up your skill profile so you get personalised match scores on every job. It takes about 2 minutes.</p>
              <div className="grid sm:grid-cols-3 gap-4 mb-8 text-left">
                {[
                  { icon: '🎯', title: 'Instant Match Scores', desc: 'See % match for every job the moment you log in.' },
                  { icon: '📊', title: 'Gap Analysis',          desc: 'Know exactly which skills to learn next.' },
                  { icon: '⚡', title: 'One-Click Apply',       desc: 'Apply to matched jobs in seconds.' },
                ].map(f => (
                  <div key={f.title} className="card p-4 border-brand-100 dark:border-brand-800 bg-brand-50/50 dark:bg-brand-900/20">
                    <span className="text-2xl block mb-2">{f.icon}</span>
                    <p className="font-semibold text-heading text-sm mb-1">{f.title}</p>
                    <p className="text-xs text-muted">{f.desc}</p>
                  </div>
                ))}
              </div>
              <button className="btn-primary px-8 py-3 text-base" onClick={() => setStep(1)}>
                Get Started <ChevronRight size={16} />
              </button>
            </div>
          )}

          {/* Step 1 — Info */}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-bold text-heading mb-1">Tell us about yourself</h2>
              <p className="text-muted text-sm mb-6">This shows on your profile and helps recruiters understand your background.</p>
              <div className="space-y-5">

                {/* Title */}
                <SuggestInput
                  label="Your current title"
                  placeholder="e.g. Senior React Developer"
                  value={form.title}
                  onChange={v => setForm(p => ({ ...p, title: v }))}
                  suggestions={TITLE_SUGGESTIONS}
                  icon={<Briefcase size={15} />}
                />

                {/* Location */}
                <SuggestInput
                  label="Location"
                  placeholder="e.g. Remote (India), Bengaluru"
                  value={form.location}
                  onChange={v => setForm(p => ({ ...p, location: v }))}
                  suggestions={LOCATION_SUGGESTIONS}
                  icon={<MapPin size={15} />}
                />

                {/* Experience */}
                <SuggestInput
                  label="Years of experience"
                  placeholder="e.g. 3 years, 5+ years"
                  value={form.experience}
                  onChange={v => setForm(p => ({ ...p, experience: v }))}
                  suggestions={EXPERIENCE_SUGGESTIONS}
                  icon={<Clock size={15} />}
                />

              </div>
            </div>
          )}

          {/* Step 2 — Skills */}
          {step === 2 && (
            <div>
              <h2 className="text-xl font-bold text-heading mb-1">Add your skills</h2>
              <p className="text-muted text-sm mb-5">These power the matching engine. The more you add, the better your scores.</p>

              {/* Upload resume */}
              <div
                onClick={() => fileRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                  uploadState === 'done' ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20' :
                  uploadState === 'parsing' ? 'border-brand-300 bg-brand-50 dark:bg-brand-900/20' :
                  'border-brand-200 dark:border-brand-700 hover:border-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20'
                } mb-5`}
              >
                {uploadState === 'parsing' ? (
                  <div className="flex justify-center gap-1 py-1">
                    {[0,1,2].map(i => (
                      <div key={i} className="w-2 h-2 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />
                    ))}
                    <span className="ml-2 text-sm text-brand-600 font-medium">Parsing resume…</span>
                  </div>
                ) : uploadState === 'done' ? (
                  <div>
                    <CheckCircle size={22} className="text-emerald-500 mx-auto mb-1" />
                    <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Parsed! {parsedResume?.skills.length} skills found</p>
                    <button onClick={e => { e.stopPropagation(); setPreviewOpen(true) }} className="text-xs text-brand-600 hover:underline mt-1">View full analysis →</button>
                  </div>
                ) : (
                  <>
                    <Upload size={22} className="text-brand-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-heading">Upload your resume to auto-detect skills</p>
                    <p className="text-xs text-muted mt-0.5">.pdf, .txt, .doc</p>
                  </>
                )}
              </div>
              <input ref={fileRef} type="file" accept=".pdf,.txt,.doc,.docx" className="hidden" onChange={handleResume} />

              {/* Quick bundles */}
              <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">Or pick a role bundle</p>
              <div className="flex flex-wrap gap-2 mb-5">
                {RECOMMENDED_BUNDLES.map(b => (
                  <button key={b.name} onClick={() => applyBundle(b)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      bundle === b.name
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-muted hover:border-brand-300 hover:text-brand-600'
                    }`}
                  >
                    {b.name}
                  </button>
                ))}
              </div>

              {/* Selected skills */}
              {skills.length > 0 && (
                <div className="mb-5">
                  <p className="text-xs font-semibold text-muted mb-2">Selected ({skills.length})</p>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                    {skills.map(s => <SkillPill key={s} skill={s} variant="selected" onRemove={() => toggleSkill(s)} />)}
                  </div>
                </div>
              )}

              {/* Category picker */}
              <div className="max-h-52 overflow-y-auto space-y-4 pr-1">
                {SKILL_CATEGORIES.map(cat => (
                  <div key={cat.name}>
                    <p className="text-xs font-semibold text-muted uppercase tracking-wide mb-1.5">{cat.name}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.skills.map(s => (
                        <SkillPill key={s} skill={s} variant={skills.includes(s) ? 'selected' : 'selectable'} onClick={() => toggleSkill(s)} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3 — Done */}
          {step === 3 && (
            <div className="text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold text-heading mb-3">You're all set!</h2>
              <div className="grid grid-cols-3 gap-4 my-6">
                {[
                  { label: 'Skills added', value: skills.length,          color: 'text-brand-600' },
                  { label: 'Jobs waiting', value: state.jobs.length,       color: 'text-emerald-600' },
                  { label: 'Profile %',   value: skills.length >= 10 ? '100%' : `${Math.round((skills.length/10)*100)}%`, color: 'text-purple-600' },
                ].map(s => (
                  <div key={s.label} className="card p-4 text-center">
                    <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                    <div className="text-xs text-muted mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
              <p className="text-muted text-sm mb-6">Head to the jobs board — every listing now shows your personal match score.</p>
              <button className="btn-primary px-8 py-3 text-base" onClick={finish}>
                <Sparkles size={16} /> Start Exploring Jobs
              </button>
            </div>
          )}

          {/* Nav buttons */}
          {step > 0 && step < 3 && (
            <div className="flex justify-between mt-8">
              <button className="btn-secondary" onClick={() => setStep(s => s - 1)}>
                <ChevronLeft size={16} /> Back
              </button>
              <button className="btn-primary" onClick={() => step === 2 ? setStep(3) : setStep(s => s + 1)}>
                {step === 2 ? 'Finish Setup' : 'Continue'} <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Resume preview modal */}
      <Modal isOpen={previewOpen} onClose={() => setPreviewOpen(false)} title="Resume Analysis" size="lg">
        {parsedResume && (
          <ResumePreview
            resume={parsedResume}
            existingSkills={skills}
            onAccept={handleAcceptResume}
            onDismiss={() => setPreviewOpen(false)}
          />
        )}
      </Modal>
    </div>
  )
}
