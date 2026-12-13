import React, { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Briefcase, User, Bookmark, Target, BarChart2, ChevronRight, ArrowRight, Command } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch } from '../../lib/skillEngine'

export function CommandPalette() {
  const { state } = useApp()
  const navigate  = useNavigate()
  const [open,  setOpen]  = useState(false)
  const [query, setQuery] = useState('')
  const [cursor,setCursor]= useState(0)
  const inputRef = useRef(null)
  const listRef  = useRef(null)

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(v => !v)
        setQuery('')
        setCursor(0)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50)
  }, [open])

  const skills = state.currentUser?.skills || []

  const results = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()

    const jobMatches = state.jobs
      .filter(j => j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q))
      .slice(0, 5)
      .map(j => {
        const { score } = computeMatch(skills, j.required_skills)
        return { type: 'job', id: j.id, label: j.title, sub: j.company, score, path: `/jobs/${j.id}`, icon: Briefcase, color: j.company_color }
      })

    const pageMatches = [
      { label: 'Browse Jobs',       sub: 'All job listings',         path: '/jobs',      icon: Briefcase  },
      { label: 'My Applications',   sub: 'Track your applications',   path: '/applications', icon: Briefcase },
      { label: 'My Profile',        sub: 'Edit skills & info',        path: '/profile',   icon: User       },
      { label: 'Saved Jobs',        sub: 'Your bookmarked jobs',      path: '/saved',     icon: Bookmark   },
      { label: 'Skill Gap',         sub: 'Analyze skill gaps',        path: '/skill-gap', icon: Target     },
      { label: 'Compare Jobs',      sub: 'Side-by-side comparison',   path: '/compare',   icon: BarChart2  },
      { label: 'Salary Insights',   sub: 'Market salary data',        path: '/salary',    icon: BarChart2  },
      { label: 'Achievements',      sub: 'Badges & progress',         path: '/achievements',icon: Target   },
      { label: 'Activity Feed',     sub: 'Your job search timeline',  path: '/activity',  icon: Target     },
    ].filter(p => p.label.toLowerCase().includes(q) || p.sub.toLowerCase().includes(q))
      .slice(0, 4)
      .map(p => ({ ...p, type: 'page', id: p.path }))

    return [...jobMatches, ...pageMatches]
  }, [query, state.jobs, skills])

  const go = (path) => { navigate(path); setOpen(false); setQuery('') }

  // Keyboard navigation
  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (e.key === 'ArrowDown')  { e.preventDefault(); setCursor(c => Math.min(c + 1, results.length - 1)) }
      if (e.key === 'ArrowUp')    { e.preventDefault(); setCursor(c => Math.max(c - 1, 0)) }
      if (e.key === 'Enter' && results[cursor]) go(results[cursor].path)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, cursor, results])

  if (!open) return (
    <button
      onClick={() => { setOpen(true); setQuery(''); setCursor(0) }}
      className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-muted text-sm hover:border-brand-300 hover:text-brand-600 transition-colors"
      title="Search (Ctrl+K)"
    >
      <Search size={14} />
      <span>Search…</span>
      <kbd className="ml-auto text-xs bg-slate-200 dark:bg-slate-700 text-muted px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
    </button>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4" onClick={() => setOpen(false)}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="relative w-full max-w-xl animate-slide-down" onClick={e => e.stopPropagation()}>
        {/* Input */}
        <div className="card shadow-2xl overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-700">
            <Search size={18} className="text-slate-400 flex-shrink-0" />
            <input
              ref={inputRef}
              className="flex-1 bg-transparent text-heading text-base outline-none placeholder:text-slate-400"
              placeholder="Search jobs, pages, companies…"
              value={query}
              onChange={e => { setQuery(e.target.value); setCursor(0) }}
            />
            <kbd className="text-xs bg-slate-100 dark:bg-slate-700 text-muted px-1.5 py-1 rounded font-mono">ESC</kbd>
          </div>

          {/* Results */}
          {results.length > 0 ? (
            <div ref={listRef} className="max-h-80 overflow-y-auto py-2">
              {results.map((r, i) => (
                <button
                  key={r.id}
                  onClick={() => go(r.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                    i === cursor ? 'bg-brand-50 dark:bg-brand-900/30' : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    r.type === 'job' ? (r.color || 'bg-slate-700') : 'bg-slate-100 dark:bg-slate-700'
                  }`}>
                    {r.type === 'job'
                      ? <span className="text-white font-bold text-xs">{r.label.charAt(0)}</span>
                      : <r.icon size={14} className="text-muted" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-heading truncate">{r.label}</p>
                    <p className="text-xs text-muted truncate">{r.sub}</p>
                  </div>
                  {r.score > 0 && (
                    <span className={`text-xs font-bold flex-shrink-0 ${r.score >= 70 ? 'text-emerald-600' : r.score >= 50 ? 'text-amber-600' : 'text-muted'}`}>
                      {r.score}%
                    </span>
                  )}
                  <ChevronRight size={14} className="text-slate-300 flex-shrink-0" />
                </button>
              ))}
            </div>
          ) : query ? (
            <div className="px-4 py-8 text-center text-muted text-sm">No results for "{query}"</div>
          ) : (
            <div className="px-4 py-4 text-center text-muted text-xs">Type to search jobs or navigate pages</div>
          )}

          <div className="border-t border-slate-100 dark:border-slate-700 px-4 py-2 flex items-center gap-4 text-xs text-muted">
            <span>↑↓ navigate</span>
            <span>↵ select</span>
            <span>ESC close</span>
          </div>
        </div>
      </div>
    </div>
  )
}
