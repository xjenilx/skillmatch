import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { SAMPLE_JOBS, SAMPLE_SEEKERS, SAMPLE_APPLICATIONS } from '../data/sampleData'

const AppContext = createContext(null)

const initialState = {
  // Auth
  currentUser: null,
  isAuthenticated: false,

  // Data
  jobs: SAMPLE_JOBS,
  applications: SAMPLE_APPLICATIONS,
  seekers: SAMPLE_SEEKERS,

  // Saved jobs
  savedJobs: [],

  // UI
  notification: null,          // { type, message } — current toast
  notifications: [],           // { id, message, type, timestamp, read } — history
}

function reducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, currentUser: action.user, isAuthenticated: true }

    case 'LOGOUT':
      return { ...state, currentUser: null, isAuthenticated: false, savedJobs: [], notifications: [] }

    case 'UPDATE_PROFILE':
      return {
        ...state,
        currentUser: { ...state.currentUser, ...action.updates },
        seekers: state.seekers.map(s =>
          s.id === state.currentUser?.id ? { ...s, ...action.updates } : s
        ),
      }

    case 'POST_JOB': {
      const newJob = {
        ...action.job,
        id: `job-${Date.now()}`,
        applicant_count: 0,
        posted_at: new Date().toISOString().slice(0, 10),
      }
      return { ...state, jobs: [newJob, ...state.jobs] }
    }

    case 'UPDATE_JOB':
      return { ...state, jobs: state.jobs.map(j => j.id === action.job.id ? { ...j, ...action.job } : j) }

    case 'DELETE_JOB':
      return { ...state, jobs: state.jobs.filter(j => j.id !== action.id) }

    case 'APPLY': {
      const newApp = {
        id: `app-${Date.now()}`,
        job_id: action.jobId,
        seeker_id: state.currentUser.id,
        status: 'applied',
        applied_at: new Date().toISOString().slice(0, 10),
        cover_note: action.coverNote || '',
      }
      const updatedJobs = state.jobs.map(j =>
        j.id === action.jobId ? { ...j, applicant_count: (j.applicant_count || 0) + 1 } : j
      )
      return { ...state, applications: [...state.applications, newApp], jobs: updatedJobs }
    }

    case 'UPDATE_APPLICATION_STATUS':
      return {
        ...state,
        applications: state.applications.map(a =>
          a.id === action.id ? { ...a, status: action.status } : a
        ),
      }

    case 'WITHDRAW_APPLICATION':
      return { ...state, applications: state.applications.filter(a => a.id !== action.id) }

    case 'UPDATE_APPLICATION_NOTE':
      return {
        ...state,
        applications: state.applications.map(a =>
          a.id === action.id ? { ...a, personal_note: action.note } : a
        ),
      }

    // ── Saved jobs ───────────────────────────────────────────
    case 'SAVE_JOB':
      if (state.savedJobs.includes(action.jobId)) return state
      return { ...state, savedJobs: [...state.savedJobs, action.jobId] }

    case 'UNSAVE_JOB':
      return { ...state, savedJobs: state.savedJobs.filter(id => id !== action.jobId) }

    // ── Notifications ────────────────────────────────────────
    case 'NOTIFY': {
      const entry = {
        id: `notif-${Date.now()}-${Math.random()}`,
        message: action.payload.message,
        type: action.payload.type || 'info',
        timestamp: new Date().toISOString(),
        read: false,
      }
      return {
        ...state,
        notification: action.payload,
        notifications: [entry, ...state.notifications].slice(0, 20),
      }
    }

    case 'CLEAR_NOTIFY':
      return { ...state, notification: null }

    case 'MARK_ALL_READ':
      return {
        ...state,
        notifications: state.notifications.map(n => ({ ...n, read: true })),
      }

    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map(n =>
          n.id === action.id ? { ...n, read: true } : n
        ),
      }

    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => {
    try {
      const saved = localStorage.getItem('skillmatch_user')
      const savedJobs = JSON.parse(localStorage.getItem('skillmatch_saved') || '[]')
      if (saved) {
        const user = JSON.parse(saved)
        const freshProfile = SAMPLE_SEEKERS.find(s => s.id === user.id)
        const merged = freshProfile
          ? { ...user, skills: freshProfile.skills, bio: freshProfile.bio, title: freshProfile.title, location: freshProfile.location }
          : user
        return { ...init, currentUser: merged, isAuthenticated: true, savedJobs }
      }
      return { ...init, savedJobs }
    } catch {}
    return init
  })

  // Persist user
  useEffect(() => {
    if (state.currentUser) {
      localStorage.setItem('skillmatch_user', JSON.stringify(state.currentUser))
    } else {
      localStorage.removeItem('skillmatch_user')
    }
  }, [state.currentUser])

  // Persist saved jobs
  useEffect(() => {
    localStorage.setItem('skillmatch_saved', JSON.stringify(state.savedJobs))
  }, [state.savedJobs])

  // Auto-dismiss toast
  useEffect(() => {
    if (state.notification) {
      const t = setTimeout(() => dispatch({ type: 'CLEAR_NOTIFY' }), 4000)
      return () => clearTimeout(t)
    }
  }, [state.notification])

  const notify = (message, type = 'success') =>
    dispatch({ type: 'NOTIFY', payload: { message, type } })

  return (
    <AppContext.Provider value={{ state, dispatch, notify }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
