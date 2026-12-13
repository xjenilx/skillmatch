import React, { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Zap, LogOut, Menu, X, Sun, Moon, ChevronDown, Bookmark } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useTheme } from '../../context/ThemeContext'
import { NotificationBell } from '../ui/NotificationBell'
import { CommandPalette } from '../ui/CommandPalette'

export function Navbar() {
  const { state, dispatch } = useApp()
  const { dark, toggle }    = useTheme()
  const { currentUser, isAuthenticated } = state
  const navigate    = useNavigate()
  const location    = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [moreOpen,   setMoreOpen]   = useState(false)
  const moreRef = useRef(null)

  // Close dropdown on outside click — reliable, doesn't race with Link clicks
  useEffect(() => {
    function handler(e) {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false)
      }
    }
    if (moreOpen) document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [moreOpen])

  // Close dropdown whenever the route changes
  useEffect(() => { setMoreOpen(false) }, [location.pathname])

  const isSeeker    = currentUser?.role === 'seeker'
  const isRecruiter = currentUser?.role === 'recruiter'

  const seekerPrimary = [
    { to: '/jobs',         label: 'Jobs'         },
    { to: '/saved',        label: 'Saved', icon: Bookmark },
    { to: '/applications', label: 'Applications' },
  ]
  const seekerMore = [
    { to: '/skill-gap',   label: '🎯 Skill Gap'        },
    { to: '/compare',     label: '⚖️ Compare'          },
    { to: '/salary',      label: '💰 Salary Insights'  },
    { to: '/achievements',label: '🏆 Achievements'     },
    { to: '/activity',    label: '📋 Activity Feed'    },
    { to: '/profile',     label: '👤 Profile'          },
  ]
  const recruiterLinks = [
    { to: '/recruiter/jobs',     label: 'My Jobs'       },
    { to: '/recruiter/pipeline', label: '📋 Pipeline'   },
    { to: '/recruiter/post',     label: 'Post a Job'    },
    { to: '/recruiter/profile',  label: '👤 Profile'   },
  ]

  const isActive = (to) => location.pathname === to || location.pathname.startsWith(to + '/')

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' })
    navigate('/')
    setMobileOpen(false)
    setMoreOpen(false)
  }

  return (
    <nav className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-100 dark:border-slate-700 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-3 h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100 hover:text-brand-600 transition-colors flex-shrink-0 mr-2">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <Zap size={16} className="text-white" fill="white" />
            </div>
            <span className="text-lg hidden sm:inline">SkillMatch</span>
          </Link>

          {/* Command palette */}
          {isAuthenticated && <CommandPalette />}

          {/* Desktop nav */}
          {isAuthenticated && (
            <div className="hidden lg:flex items-center gap-0.5 ml-2">
              {(isSeeker ? seekerPrimary : recruiterLinks).map(link => (
                <Link key={link.to} to={link.to}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive(link.to)
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {link.icon && <link.icon size={13} />}
                  {link.label}
                </Link>
              ))}

              {isSeeker && (
                <div className="relative" ref={moreRef}>
                  <button
                    onClick={() => setMoreOpen(v => !v)}
                    className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      seekerMore.some(l => isActive(l.to))
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    More <ChevronDown size={13} className={`transition-transform duration-200 ${moreOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {moreOpen && (
                    <div className="absolute top-full left-0 mt-1 w-52 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 py-1.5 animate-slide-down z-50">
                      {seekerMore.map(link => (
                        <Link
                          key={link.to}
                          to={link.to}
                          onClick={() => setMoreOpen(false)}
                          className={`flex items-center px-4 py-2.5 text-sm transition-colors ${
                            isActive(link.to)
                              ? 'bg-brand-50 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* Right side controls */}
          <div className="flex items-center gap-1">
            <button onClick={toggle}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 transition-colors"
              title={dark ? 'Light mode' : 'Dark mode'}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {isAuthenticated ? (
              <>
                <NotificationBell />

                <Link
                  to={isSeeker ? '/profile' : '/recruiter/profile'}
                  className="hidden lg:flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors ml-1"
                >
                  <div className={`w-7 h-7 rounded-full ${currentUser.avatar_color || 'bg-brand-500'} flex items-center justify-center`}>
                    <span className="text-xs font-bold text-white">{currentUser.name?.charAt(0).toUpperCase()}</span>
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 leading-tight max-w-24 truncate">{currentUser.name}</div>
                    <div className="text-xs text-slate-400 capitalize">{currentUser.role}</div>
                  </div>
                </Link>

                <button onClick={handleLogout}
                  className="hidden lg:flex items-center gap-1.5 p-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  title="Sign out"
                >
                  <LogOut size={16} />
                </button>

                <button className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                  onClick={() => setMobileOpen(v => !v)}
                >
                  {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2 ml-1">
                <Link to="/login"    className="btn-ghost text-sm">Sign in</Link>
                <Link to="/register" className="btn-primary text-sm">Get started</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && isAuthenticated && (
        <div className="lg:hidden border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 space-y-1 animate-fade-in">
          {[...(isSeeker ? [...seekerPrimary, ...seekerMore] : recruiterLinks)].map(link => (
            <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium ${
                isActive(link.to)
                  ? 'bg-brand-50 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-2 px-3 py-2">
              <div className={`w-7 h-7 rounded-full ${currentUser.avatar_color || 'bg-brand-500'} flex items-center justify-center`}>
                <span className="text-xs font-bold text-white">{currentUser.name?.charAt(0)}</span>
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">{currentUser.name}</div>
                <div className="text-xs text-slate-400 capitalize">{currentUser.role}</div>
              </div>
            </div>
            <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
              Sign out
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
