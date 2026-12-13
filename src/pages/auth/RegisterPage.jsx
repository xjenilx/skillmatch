import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Zap, User, Mail, Lock, Briefcase,
  AlertCircle, X, CheckCircle
} from 'lucide-react'
import { useApp } from '../../context/AppContext'

// ─── Mock Google accounts ─────────────────────────────────────────────────────
const GOOGLE_ACCOUNTS = [
  { name: 'Aditya Kumar',  email: 'aditya.kumar@gmail.com',  initials: 'AK', color: 'bg-red-500'    },
  { name: 'Sneha Iyer',    email: 'sneha.iyer@gmail.com',    initials: 'SI', color: 'bg-blue-500'   },
  { name: 'Rahul Verma',   email: 'rahul.verma@gmail.com',   initials: 'RV', color: 'bg-green-600'  },
  { name: 'Priya Desai',   email: 'priya.desai@gmail.com',   initials: 'PD', color: 'bg-purple-500' },
  { name: 'Mohit Sharma',  email: 'mohit.sharma@gmail.com',  initials: 'MS', color: 'bg-orange-500' },
  { name: 'Anjali Singh',  email: 'anjali.singh@gmail.com',  initials: 'AS', color: 'bg-pink-500'   },
  { name: 'Vikram Nair',   email: 'vikram.nair@gmail.com',   initials: 'VN', color: 'bg-teal-500'   },
  { name: 'Deepika Reddy', email: 'deepika.reddy@gmail.com', initials: 'DR', color: 'bg-indigo-500' },
]

const AVATAR_COLORS = [
  'bg-blue-500','bg-purple-500','bg-green-500','bg-orange-500',
  'bg-pink-500','bg-cyan-500','bg-indigo-500','bg-red-500',
  'bg-teal-500','bg-rose-500','bg-yellow-500','bg-green-600',
]

// ─── Google "G" Logo SVG ──────────────────────────────────────────────────────
function GoogleLogo({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="flex-shrink-0">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}

// ─── Google Button ────────────────────────────────────────────────────────────
function GoogleButton({ onClick, label = 'Sign up with Google' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm font-medium text-sm text-slate-700 dark:text-slate-200 transition-all active:scale-[0.98]"
    >
      <GoogleLogo size={20} />
      {label}
    </button>
  )
}

// ─── Google Sign-Up Modal ─────────────────────────────────────────────────────
function GoogleModal({ isOpen, onClose, onSignUp }) {
  const [step, setStep]     = useState('pick')
  const [chosen, setChosen] = useState(null)

  React.useEffect(() => {
    if (isOpen) { setStep('pick'); setChosen(null) }
  }, [isOpen])

  if (!isOpen) return null

  const selectAccount = (acc) => { setChosen(acc); setStep('role') }

  const selectRole = (role) => {
    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]
    const user = {
      id:           `google-${Date.now()}`,
      name:         chosen.name,
      email:        chosen.email,
      role,
      avatar_color: chosen.color || color,
      skills:       [],
      title:        role === 'recruiter' ? 'Recruiter' : 'Job Seeker',
      bio:          '',
      location:     '',
      provider:     'google',
    }
    onSignUp(user)   // parent handles dispatch + navigate + close
  }

  const useAnotherAccount = () => {
    selectAccount({
      name:     'Google User',
      email:    `user.${Date.now()}@gmail.com`,
      initials: 'G',
      color:    AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    })
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div
        className="relative z-10 w-full max-w-[400px] bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative px-8 pt-8 pb-5 text-center border-b border-slate-100 dark:border-slate-700">
          <div className="flex justify-center mb-4">
            <svg width="40" height="40" viewBox="0 0 48 48">
              <path fill="#4285F4" d="M44.5 20H24v8.5h11.7C34.6 33.1 29.8 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.9-5.9C34.5 6.5 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.2-4z"/>
              <path fill="#34A853" d="M6.3 14.7l6.6 4.8C14.5 16 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.9-5.9C34.5 6.5 29.5 4 24 4c-7.7 0-14.4 4.3-17.7 10.7z"/>
              <path fill="#FBBC05" d="M24 44c5.4 0 10.4-1.9 14.2-5.1l-6.6-5.4C29.7 35.3 27 36 24 36c-5.7 0-10.5-2.9-11.6-7.4l-6.6 5C8.9 40.5 16 44 24 44z"/>
              <path fill="#EA4335" d="M44.5 20H24v8.5h11.7c-1.1 3.1-3.9 5.5-7.4 6.4l6.6 5.4C38.5 37.1 44 31.1 44 24c0-1.3-.1-2.7-.2-4z"/>
            </svg>
          </div>

          {step === 'pick' ? (
            <>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Sign up with Google</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Choose an account to continue to <strong>SkillMatch</strong>
              </p>
            </>
          ) : (
            <>
              <div className={`w-14 h-14 rounded-full ${chosen?.color} flex items-center justify-center mx-auto mb-2`}>
                <span className="text-white font-bold text-lg">{chosen?.initials}</span>
              </div>
              <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">{chosen?.name}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{chosen?.email}</p>
            </>
          )}

          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-2 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] overflow-y-auto">
          {step === 'pick' ? (
            <div className="py-2">
              {GOOGLE_ACCOUNTS.map(acc => (
                <button
                  key={acc.email}
                  onClick={() => selectAccount(acc)}
                  className="w-full flex items-center gap-3 px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left"
                >
                  <div className={`w-10 h-10 rounded-full ${acc.color} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                    <span className="text-white font-semibold text-sm">{acc.initials}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-tight">{acc.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{acc.email}</p>
                  </div>
                  <svg className="w-4 h-4 text-slate-300 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
              <button
                onClick={useAnotherAccount}
                className="w-full flex items-center gap-3 px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left border-t border-slate-100 dark:border-slate-700 mt-1"
              >
                <div className="w-10 h-10 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-slate-400 text-xl leading-none">+</span>
                </div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Use another account</p>
              </button>
            </div>
          ) : (
            <div className="p-6">
              <p className="text-sm text-slate-600 dark:text-slate-300 text-center mb-5">
                How would you like to use SkillMatch?
              </p>
              <div className="space-y-3">
                <button
                  onClick={() => selectRole('seeker')}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-600 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                    <User size={22} className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-slate-800 dark:text-slate-100 text-sm">Job Seeker</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Find jobs matched to your skills</p>
                  </div>
                </button>

                <button
                  onClick={() => selectRole('recruiter')}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-600 hover:border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                    <Briefcase size={22} className="text-purple-600 dark:text-purple-400" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-slate-800 dark:text-slate-100 text-sm">Recruiter</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Post jobs and find top talent</p>
                  </div>
                </button>
              </div>

              <button
                onClick={() => setStep('pick')}
                className="w-full text-center text-xs text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 mt-5 py-2 transition-colors"
              >
                ← Back to account list
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700 text-center">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            By continuing, you agree to SkillMatch's{' '}
            <span className="text-blue-500 hover:underline cursor-pointer">Terms</span>
            {' '}and{' '}
            <span className="text-blue-500 hover:underline cursor-pointer">Privacy Policy</span>
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Main RegisterPage ────────────────────────────────────────────────────────
export function RegisterPage() {
  const { dispatch, notify } = useApp()
  const navigate = useNavigate()
  const [params]  = useSearchParams()
  const defaultRole = params.get('role') || 'seeker'

  const [role, setRole]     = useState(defaultRole)
  const [form, setForm]     = useState({ name: '', email: '', password: '', company: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const [googleOpen, setGoogle] = useState(false)

  // ── Email sign-up ─────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    setLoading(true)
    await new Promise(r => setTimeout(r, 500))

    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]
    const user = {
      id:           `user-${Date.now()}`,
      name:         form.name.trim(),
      email:        form.email.trim().toLowerCase(),
      role,
      avatar_color: color,
      skills:       [],
      title:        role === 'recruiter' ? 'Recruiter' : 'Job Seeker',
      company:      form.company.trim(),
      bio:          '',
      location:     '',
    }

    dispatch({ type: 'LOGIN', user })
    notify(`Account created! Welcome, ${user.name} 🎉`)
    navigate(role === 'recruiter' ? '/recruiter/jobs' : '/onboarding')
  }

  // ── Google sign-up — user object already built by modal ──────────────────
  const handleGoogleSignUp = (user) => {
    setGoogle(false)                               // close modal first
    dispatch({ type: 'LOGIN', user })              // sync dispatch
    notify(`Welcome, ${user.name}! Signed up with Google ✓`)
    navigate(user.role === 'recruiter' ? '/recruiter/jobs' : '/onboarding')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 font-bold text-xl text-slate-800 dark:text-slate-100">
            <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center">
              <Zap size={20} className="text-white" fill="white" />
            </div>
            SkillMatch
          </Link>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-4 mb-1">Create your account</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Start matching in seconds</p>
        </div>

        <div className="card p-8">

          {/* Google button */}
          <GoogleButton onClick={() => setGoogle(true)} />

          {/* OR divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">or sign up with email</span>
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
          </div>

          {/* Role toggle */}
          <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-700/50 rounded-xl mb-6">
            {[
              { value: 'seeker',    label: 'Job Seeker', Icon: User      },
              { value: 'recruiter', label: 'Recruiter',  Icon: Briefcase },
            ].map(({ value, label, Icon }) => (
              <button key={value} onClick={() => setRole(value)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                  role === value
                    ? 'bg-white dark:bg-slate-800 text-brand-700 dark:text-brand-300 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-lg mb-4 text-sm text-red-700 dark:text-red-400">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="text" className="input pl-9" placeholder="Jane Smith" required
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
            </div>
            {role === 'recruiter' && (
              <div>
                <label className="label">Company name</label>
                <div className="relative">
                  <Briefcase size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" className="input pl-9" placeholder="Acme Corp" required
                    value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} />
                </div>
              </div>
            )}
            <div>
              <label className="label">Email address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" className="input pl-9" placeholder="you@example.com" required
                  value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="password" className="input pl-9" placeholder="At least 6 characters" required minLength={6}
                  value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
              </div>
            </div>
            <button type="submit" className="btn-primary w-full justify-center py-2.5" disabled={loading}>
              {loading ? 'Creating account…' : `Create ${role === 'recruiter' ? 'Recruiter' : 'Job Seeker'} Account`}
            </button>
          </form>

          {/* Benefits */}
          <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-700">
            <p className="text-xs text-slate-400 dark:text-slate-500 text-center mb-3">What you get for free</p>
            <div className="space-y-2">
              {[
                'Live match % on every job listing',
                'Skill gap analyzer & upskilling roadmap',
                'Application tracker with status updates',
              ].map(b => (
                <div key={b} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <CheckCircle size={13} className="text-emerald-500 flex-shrink-0" />
                  {b}
                </div>
              ))}
            </div>
          </div>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>

      {/* Google Modal */}
      <GoogleModal
        isOpen={googleOpen}
        onClose={() => setGoogle(false)}
        onSignUp={handleGoogleSignUp}
      />
    </div>
  )
}
