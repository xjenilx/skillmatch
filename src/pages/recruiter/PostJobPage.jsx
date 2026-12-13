import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Plus, X, ArrowLeft, Sparkles } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { SKILL_CATEGORIES } from '../../data/skills'
import { SkillPill } from '../../components/ui/SkillPill'
import { SuggestInput } from '../../components/ui/SuggestInput'

const INDIA_LOCATIONS = [
  'Remote (India)', 'Remote (Global)', 'Hybrid – Bengaluru',
  'Bengaluru, Karnataka', 'Mumbai, Maharashtra', 'Hyderabad, Telangana',
  'Pune, Maharashtra', 'Chennai, Tamil Nadu', 'Gurugram, Haryana',
  'Noida, Uttar Pradesh', 'Delhi / NCR', 'Kolkata, West Bengal',
  'Ahmedabad, Gujarat', 'Kochi, Kerala', 'Jaipur, Rajasthan',
  'Coimbatore, Tamil Nadu', 'Mysuru, Karnataka', 'Chandigarh',
]

const AVATAR_COLORS = [
  { label: 'Blue',   value: 'bg-blue-600'   },
  { label: 'Purple', value: 'bg-purple-600' },
  { label: 'Green',  value: 'bg-emerald-600'},
  { label: 'Orange', value: 'bg-orange-600' },
  { label: 'Pink',   value: 'bg-pink-600'   },
  { label: 'Slate',  value: 'bg-slate-800'  },
  { label: 'Red',    value: 'bg-red-600'    },
  { label: 'Indigo', value: 'bg-indigo-600' },
]

const EMPTY_FORM = {
  title: '', company: '', company_logo: '', company_color: 'bg-blue-600',
  location: '', type: 'Full-time', salary: '', description: '',
  required_skills: [], nice_to_have: [],
  responsibilities: [''],
}

export function PostJobPage() {
  const { state, dispatch, notify } = useApp()
  const navigate = useNavigate()
  const { id } = useParams()  // present when editing
  const isEdit = Boolean(id)

  const [form, setForm]       = useState(EMPTY_FORM)
  const [skillSearch, setSkillSearch] = useState('')
  const [saving, setSaving]   = useState(false)

  // Populate form when editing
  useEffect(() => {
    if (isEdit) {
      const job = state.jobs.find(j => j.id === id)
      if (job) {
        setForm({
          ...EMPTY_FORM,
          ...job,
          responsibilities: job.responsibilities?.length ? job.responsibilities : [''],
        })
      }
    }
  }, [id])

  const setField = (key, value) => setForm(f => ({ ...f, [key]: value }))

  const addResponsibility = () => setForm(f => ({ ...f, responsibilities: [...f.responsibilities, ''] }))
  const setResponsibility = (i, v) => {
    const r = [...form.responsibilities]
    r[i] = v
    setForm(f => ({ ...f, responsibilities: r }))
  }
  const removeResponsibility = (i) => {
    setForm(f => ({ ...f, responsibilities: f.responsibilities.filter((_, j) => j !== i) }))
  }

  const toggleRequired = (skill) => {
    setForm(f => ({
      ...f,
      required_skills: f.required_skills.includes(skill)
        ? f.required_skills.filter(s => s !== skill)
        : [...f.required_skills, skill],
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.company) return
    if (form.required_skills.length === 0) {
      notify('Add at least one required skill.', 'error')
      return
    }
    setSaving(true)
    await new Promise(r => setTimeout(r, 400))

    const jobData = {
      ...form,
      recruiter_id:   state.currentUser?.id,
      recruiter_name: state.currentUser?.name,
      responsibilities: form.responsibilities.filter(Boolean),
    }

    if (isEdit) {
      dispatch({ type: 'UPDATE_JOB', job: { ...jobData, id } })
      notify('Job updated!')
    } else {
      dispatch({ type: 'POST_JOB', job: jobData })
      notify('Job posted! Applicants will be ranked by skill match.')
    }

    navigate('/recruiter/jobs')
    setSaving(false)
  }

  const filteredCategories = SKILL_CATEGORIES.map(cat => ({
    ...cat,
    skills: cat.skills.filter(s => s.toLowerCase().includes(skillSearch.toLowerCase())),
  })).filter(c => c.skills.length > 0)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <button onClick={() => navigate(-1)} className="btn-ghost text-slate-500 mb-6">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-heading mb-1">{isEdit ? 'Edit Job Post' : 'Post a New Job'}</h1>
        <p className="text-sm text-muted">Required skills feed directly into the AI match engine.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic info */}
        <div className="card p-6">
          <h2 className="font-semibold text-heading mb-4">Basic Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Job Title *</label>
              <input className="input" placeholder="e.g. Senior React Engineer" required
                value={form.title} onChange={e => setField('title', e.target.value)} />
            </div>
            <div>
              <label className="label">Company Name *</label>
              <input className="input" placeholder="Acme Corp" required
                value={form.company} onChange={e => setField('company', e.target.value)} />
            </div>
            <div>
              <label className="label">Company Logo Letter</label>
              <input className="input" placeholder="A" maxLength={2}
                value={form.company_logo} onChange={e => setField('company_logo', e.target.value.toUpperCase())} />
            </div>
            <div>
              <label className="label">Brand Colour</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {AVATAR_COLORS.map(c => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setField('company_color', c.value)}
                    className={`w-7 h-7 rounded-lg ${c.value} ring-2 ring-offset-1 transition-all ${form.company_color === c.value ? 'ring-brand-500 scale-110' : 'ring-transparent'}`}
                    title={c.label}
                  />
                ))}
              </div>
            </div>
            <div>
              <label className="label">Location</label>
              <SuggestInput
                value={form.location}
                onChange={v => setField('location', v)}
                suggestions={INDIA_LOCATIONS}
                placeholder="e.g. Remote (India), Bengaluru, Mumbai"
              />
            </div>
            <div>
              <label className="label">Job Type</label>
              <select className="input" value={form.type} onChange={e => setField('type', e.target.value)}>
                {['Full-time', 'Part-time', 'Contract', 'Internship'].map(t => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Salary Range</label>
              <input className="input" placeholder="e.g. ₹25 – ₹40 LPA"
                value={form.salary} onChange={e => setField('salary', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="card p-6">
          <h2 className="font-semibold text-heading mb-4">Job Description</h2>
          <div className="space-y-4">
            <div>
              <label className="label">Description</label>
              <textarea className="input resize-none" rows={4}
                placeholder="Describe the role, team, and impact…"
                value={form.description} onChange={e => setField('description', e.target.value)} />
            </div>
            <div>
              <label className="label">Responsibilities</label>
              <div className="space-y-2">
                {form.responsibilities.map((r, i) => (
                  <div key={i} className="flex gap-2">
                    <input className="input flex-1" placeholder={`Responsibility ${i + 1}…`}
                      value={r} onChange={e => setResponsibility(i, e.target.value)} />
                    <button type="button" onClick={() => removeResponsibility(i)}
                      className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                      <X size={14} />
                    </button>
                  </div>
                ))}
                <button type="button" onClick={addResponsibility} className="btn-ghost text-sm text-brand-600">
                  <Plus size={14} /> Add responsibility
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Required skills */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={16} className="text-brand-500" />
            <h2 className="font-semibold text-heading">Required Skills</h2>
            <span className="badge bg-brand-50 text-brand-700">{form.required_skills.length} selected</span>
          </div>
          <p className="text-xs text-muted mb-4">These skills are matched against applicant profiles to compute scores.</p>

          {form.required_skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4 p-3 bg-brand-50 rounded-xl">
              {form.required_skills.map(s => (
                <SkillPill key={s} skill={s} variant="selected" onRemove={() => toggleRequired(s)} />
              ))}
            </div>
          )}

          <input
            className="input mb-4"
            placeholder="Search skills to add…"
            value={skillSearch}
            onChange={e => setSkillSearch(e.target.value)}
          />

          <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
            {filteredCategories.map(cat => (
              <div key={cat.name}>
                <h3 className="text-xs font-semibold text-muted uppercase tracking-wide mb-2">{cat.name}</h3>
                <div className="flex flex-wrap gap-1.5">
                  {cat.skills.map(skill => (
                    <SkillPill
                      key={skill}
                      skill={skill}
                      variant={form.required_skills.includes(skill) ? 'selected' : 'selectable'}
                      onClick={() => toggleRequired(skill)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 justify-end">
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
          <button type="submit" className="btn-primary px-8" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Update Job' : 'Post Job'}
          </button>
        </div>
      </form>
    </div>
  )
}
