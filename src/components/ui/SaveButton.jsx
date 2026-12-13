import React from 'react'
import { Bookmark } from 'lucide-react'
import { useApp } from '../../context/AppContext'

export function SaveButton({ jobId, size = 'md' }) {
  const { state, dispatch, notify } = useApp()
  const saved = state.savedJobs.includes(jobId)

  const toggle = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (saved) {
      dispatch({ type: 'UNSAVE_JOB', jobId })
      notify('Removed from saved jobs', 'info')
    } else {
      dispatch({ type: 'SAVE_JOB', jobId })
      notify('Job saved! ✨', 'success')
    }
  }

  const sz = size === 'sm' ? 14 : 16

  return (
    <button
      onClick={toggle}
      title={saved ? 'Remove from saved' : 'Save job'}
      className={`p-2 rounded-lg transition-all ${
        saved
          ? 'text-amber-500 bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/30 dark:hover:bg-amber-900/50'
          : 'text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/30'
      }`}
    >
      <Bookmark size={sz} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
