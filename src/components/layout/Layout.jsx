import React from 'react'
import { Navbar } from './Navbar'
import { Notification } from '../ui/Toast'

export function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <footer className="border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900 py-6 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-400 dark:text-slate-500">
          <div className="flex items-center gap-1.5 font-medium">
            <span className="text-brand-600 font-bold">SkillMatch</span>
            — Smart Job Portal
          </div>
          <div>AI-powered skill matching · Built with React &amp; Tailwind CSS</div>
        </div>
      </footer>
      <Notification />
    </div>
  )
}
