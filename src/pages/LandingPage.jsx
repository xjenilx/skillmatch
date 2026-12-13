import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Zap, Target, Users, TrendingUp, CheckCircle, ArrowRight, Briefcase, Sparkles, Shield, Clock, Star } from 'lucide-react'
import { useApp } from '../context/AppContext'

function useCountUp(target, duration = 1500, trigger) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!trigger) return
    let start = 0
    const step = Math.ceil(target / (duration / 16))
    const timer = setInterval(() => {
      start = Math.min(start + step, target)
      setCount(start)
      if (start >= target) clearInterval(timer)
    }, 16)
    return () => clearInterval(timer)
  }, [target, trigger])
  return count
}

function AnimatedStat({ value, label, suffix = '' }) {
  const ref  = useRef(null)
  const [visible, setVisible] = useState(false)
  const count = useCountUp(value, 1400, visible)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.3 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <div ref={ref} className="text-center">
      <div className={`text-3xl md:text-4xl font-extrabold text-brand-600 dark:text-brand-400 ${visible ? 'count-up' : 'opacity-0'}`}>
        {visible ? count : 0}{suffix}
      </div>
      <div className="text-sm text-muted mt-1">{label}</div>
    </div>
  )
}

export function LandingPage() {
  const { state } = useApp()

  const features = [
    { icon: Target,     title: 'AI Skill Matching',      desc: 'Get an instant % match score for every job based on your exact skill set.', color: 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' },
    { icon: CheckCircle,title: 'Matched vs Missing',     desc: 'See which skills you have and exactly what to learn to close the gap.',       color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' },
    { icon: TrendingUp, title: 'Ranked Applicants',      desc: 'Recruiters see applicants auto-ranked by skill-match score — no guesswork.',  color: 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' },
    { icon: Briefcase,  title: 'One-Click Apply',        desc: 'Apply instantly with an optional cover note. Track status in real time.',     color: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' },
    { icon: Sparkles,   title: 'Skill Gap Analyzer',     desc: 'See which skills to learn next to unlock the most job matches.',              color: 'bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-900/30 dark:text-fuchsia-400' },
    { icon: Shield,     title: 'Resume Tips',            desc: 'Get personalised resume tips based on the skills in your profile.',           color: 'bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400' },
    { icon: Clock,      title: 'Application Tracker',    desc: 'Visual pipeline — Applied → Reviewing → Interviewed → Offer.',                color: 'bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400' },
    { icon: Star,       title: 'Save & Compare Jobs',    desc: 'Bookmark jobs and compare match scores side by side before applying.',        color: 'bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' },
  ]

  const companies = [
    { name: 'Razorpay',   logo: 'R',   color: 'bg-blue-700'    },
    { name: 'PhonePe',    logo: 'PP',  color: 'bg-indigo-700'  },
    { name: 'Swiggy',     logo: 'S',   color: 'bg-orange-500'  },
    { name: 'Zomato',     logo: 'Zo',  color: 'bg-red-500'     },
    { name: 'CRED',       logo: 'C',   color: 'bg-slate-900'   },
    { name: 'Flipkart',   logo: 'F',   color: 'bg-yellow-400'  },
    { name: 'Meesho',     logo: 'M',   color: 'bg-pink-600'    },
    { name: 'Dream11',    logo: 'D11', color: 'bg-blue-800'    },
  ]

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-brand-900 via-brand-800 to-indigo-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-20 left-10 w-80 h-80 bg-blue-300 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-indigo-300 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-300 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24 md:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm mb-6">
              <Zap size={14} className="text-yellow-300" fill="currentColor" />
              <span>AI-Powered Skill Matching Engine</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
              Find jobs that{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-cyan-300">actually match</span>{' '}
              your skills
            </h1>
            <p className="text-lg md:text-xl text-blue-100 mb-8 max-w-2xl leading-relaxed">
              Upload your resume or pick your skills and instantly see a live percentage match on every job listing — with a full breakdown of what you have and what to learn next.
            </p>
            <div className="flex flex-wrap gap-3">
              {state.isAuthenticated ? (
                <Link to={state.currentUser?.role === 'recruiter' ? '/recruiter/jobs' : '/jobs'} className="btn-primary text-base px-6 py-3">
                  Go to Dashboard <ArrowRight size={16} />
                </Link>
              ) : (
                <>
                  <Link to="/register?role=seeker" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-base font-semibold bg-white text-brand-700 hover:bg-blue-50 transition-colors">
                    Find Jobs <ArrowRight size={16} />
                  </Link>
                  <Link to="/register?role=recruiter" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-base font-medium border border-white/30 hover:bg-white/10 transition-colors">
                    Post Jobs
                  </Link>
                </>
              )}
            </div>
            {/* Social proof */}
            <div className="flex items-center gap-3 mt-8">
              <div className="flex -space-x-2">
                {['bg-blue-400','bg-purple-400','bg-green-400','bg-orange-400','bg-pink-400'].map((c,i) => (
                  <div key={i} className={`w-8 h-8 rounded-full ${c} border-2 border-brand-800 flex items-center justify-center`}>
                    <span className="text-white text-xs font-bold">{String.fromCharCode(65+i)}</span>
                  </div>
                ))}
              </div>
              <div className="text-sm text-blue-200">
                <span className="font-semibold text-white">8 demo profiles</span> ready to explore
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white dark:bg-slate-900 border-b divider">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <AnimatedStat value={45}  suffix="+"  label="Live Job Listings"    />
            <AnimatedStat value={8}              label="Demo Profiles"          />
            <AnimatedStat value={25}             label="Top Companies"          />
            <AnimatedStat value={80}  suffix="+"  label="Skills Tracked"        />
          </div>
        </div>
      </section>

      {/* Companies */}
      <section className="bg-slate-50 dark:bg-slate-800/50 border-b divider py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-center text-xs font-semibold text-muted uppercase tracking-widest mb-6">Jobs from top companies</p>
          <div className="flex flex-wrap justify-center items-center gap-4">
            {companies.map(c => (
              <div key={c.name} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-xl border divider shadow-sm">
                <div className={`w-6 h-6 rounded ${c.color} flex items-center justify-center`}>
                  <span className="text-white font-bold text-xs">{c.logo}</span>
                </div>
                <span className="text-sm font-medium text-heading">{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-3">Everything you need to land the right job</h2>
          <p className="text-muted max-w-xl mx-auto">Our matching engine compares your exact skills against every job requirement and gives you an honest score.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger">
          {features.map(f => (
            <div key={f.title} className="card p-5 hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${f.color}`}>
                <f.icon size={20} />
              </div>
              <h3 className="font-semibold text-heading mb-1.5">{f.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gradient-to-br from-slate-800 to-slate-900 text-white py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center mb-14">How it works in 3 steps</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Add your skills',    desc: 'Upload your resume or manually select from 80+ skills across frontend, backend, AI, mobile, DevOps, and more.', color: 'bg-blue-500' },
              { step: '02', title: 'See your matches',   desc: 'Every job instantly shows your personal match %. Green skills = you have them. Red = gaps to close.',            color: 'bg-purple-500' },
              { step: '03', title: 'Apply with one click', desc: 'Hit Apply, add an optional cover note, and track your status through the full hiring pipeline.',                color: 'bg-emerald-500' },
            ].map(s => (
              <div key={s.step} className="text-center">
                <div className={`w-14 h-14 rounded-2xl ${s.color} flex items-center justify-center mx-auto mb-4 text-xl font-black`}>
                  {s.step}
                </div>
                <h3 className="font-bold text-lg mb-2">{s.title}</h3>
                <p className="text-slate-300 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-600 dark:bg-brand-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to find your perfect match?</h2>
          <p className="text-brand-100 mb-8 max-w-lg mx-auto">Join thousands of Indian tech professionals who use SkillMatch to find the right role and apply with confidence.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/register?role=seeker"    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-base font-semibold bg-white text-brand-700 hover:bg-blue-50 transition-colors">
              Start as Job Seeker
            </Link>
            <Link to="/register?role=recruiter" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-base font-medium border border-white/40 hover:bg-white/10 transition-colors">
              Post Your First Job
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
