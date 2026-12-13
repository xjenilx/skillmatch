import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Trophy, Lock, Star, Zap, Target, TrendingUp, Bookmark, Users, CheckCircle, Award } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeMatch } from '../../lib/skillEngine'

function Badge({ badge, earned }) {
  return (
    <div className={`card p-5 flex flex-col items-center text-center transition-all ${
      earned ? 'ring-2 ring-offset-2 ring-amber-400 dark:ring-amber-500 shadow-lg shadow-amber-50 dark:shadow-amber-900/20' : 'opacity-50 grayscale'
    }`}>
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-3 ${
        earned ? badge.bg : 'bg-slate-100 dark:bg-slate-700'
      }`}>
        {earned ? badge.emoji : <Lock size={22} className="text-slate-400" />}
      </div>
      <h3 className="font-bold text-heading text-sm mb-1">{badge.name}</h3>
      <p className="text-xs text-muted leading-relaxed">{badge.desc}</p>
      {earned && <span className="mt-2 badge bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs">Earned ✓</span>}
    </div>
  )
}

export function AchievementsPage() {
  const { state } = useApp()
  const { currentUser, applications, savedJobs, jobs } = state
  const skills    = currentUser?.skills || []
  const myApps    = applications.filter(a => a.seeker_id === currentUser?.id)

  const topMatchScore = useMemo(() => {
    if (!skills.length) return 0
    return Math.max(...jobs.map(j => computeMatch(skills, j.required_skills).score), 0)
  }, [jobs, skills])

  const BADGES = [
    {
      id: 'first_skill',    emoji: '🌱', name: 'First Skill',       bg: 'bg-green-100 dark:bg-green-900/40',
      desc: 'Added your first skill to your profile.',
      earned: skills.length >= 1,
    },
    {
      id: 'skill_set_5',    emoji: '⭐', name: 'Rising Star',        bg: 'bg-yellow-100 dark:bg-yellow-900/40',
      desc: 'Added 5 or more skills to your profile.',
      earned: skills.length >= 5,
    },
    {
      id: 'skill_set_10',   emoji: '🔥', name: 'Skill Master',       bg: 'bg-orange-100 dark:bg-orange-900/40',
      desc: 'Built a skill set of 10+ skills.',
      earned: skills.length >= 10,
    },
    {
      id: 'skill_set_20',   emoji: '💎', name: 'Skill Expert',       bg: 'bg-blue-100 dark:bg-blue-900/40',
      desc: 'Impressive — 20+ skills on your profile.',
      earned: skills.length >= 20,
    },
    {
      id: 'first_apply',    emoji: '🚀', name: 'First Application',  bg: 'bg-brand-100 dark:bg-brand-900/40',
      desc: 'Submitted your first job application.',
      earned: myApps.length >= 1,
    },
    {
      id: 'apply_5',        emoji: '📨', name: 'Job Hunter',          bg: 'bg-purple-100 dark:bg-purple-900/40',
      desc: 'Applied to 5 or more jobs.',
      earned: myApps.length >= 5,
    },
    {
      id: 'interview',      emoji: '🤝', name: 'Interview Ready',    bg: 'bg-indigo-100 dark:bg-indigo-900/40',
      desc: 'Got invited to at least one interview.',
      earned: myApps.some(a => a.status === 'interviewed'),
    },
    {
      id: 'offer',          emoji: '🎉', name: 'Offer Received',     bg: 'bg-emerald-100 dark:bg-emerald-900/40',
      desc: 'Received a job offer. Congratulations!',
      earned: myApps.some(a => a.status === 'offer'),
    },
    {
      id: 'match_50',       emoji: '🎯', name: 'Half Way There',     bg: 'bg-cyan-100 dark:bg-cyan-900/40',
      desc: 'Achieved a 50%+ match score on any job.',
      earned: topMatchScore >= 50,
    },
    {
      id: 'match_80',       emoji: '🏆', name: 'Top Match',          bg: 'bg-amber-100 dark:bg-amber-900/40',
      desc: 'Achieved an 80%+ match score on any job.',
      earned: topMatchScore >= 80,
    },
    {
      id: 'match_100',      emoji: '👑', name: 'Perfect Match',      bg: 'bg-gradient-to-br from-amber-100 to-yellow-50 dark:from-amber-900/40 dark:to-yellow-900/40',
      desc: 'Hit a 100% match score. The rarest badge.',
      earned: topMatchScore >= 100,
    },
    {
      id: 'saved_3',        emoji: '🔖', name: 'Curator',            bg: 'bg-rose-100 dark:bg-rose-900/40',
      desc: 'Saved 3 or more jobs for later.',
      earned: savedJobs.length >= 3,
    },
    {
      id: 'profile_complete', emoji: '✅', name: 'Complete Profile', bg: 'bg-teal-100 dark:bg-teal-900/40',
      desc: 'Filled in name, title, location, bio, and 10+ skills.',
      earned: !!(currentUser?.name && currentUser?.title && currentUser?.location && currentUser?.bio && skills.length >= 10),
    },
    {
      id: 'explorer',       emoji: '🌍', name: 'Explorer',           bg: 'bg-sky-100 dark:bg-sky-900/40',
      desc: 'Browsed through 10 or more different job listings.',
      earned: jobs.length >= 10,   // proxy — always true with our sample data
    },
  ]

  const earned     = BADGES.filter(b => b.earned)
  const notEarned  = BADGES.filter(b => !b.earned)
  const totalScore = earned.length * 100

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-heading mb-1 flex items-center gap-2">
          <Trophy size={22} className="text-amber-500" /> Achievements
        </h1>
        <p className="text-sm text-muted">Earn badges by building your profile, applying to jobs, and landing interviews.</p>
      </div>

      {/* Score banner */}
      <div className="card p-6 mb-8 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-amber-100 dark:border-amber-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-3xl">🏅</div>
            <div>
              <h2 className="text-xl font-bold text-heading">{earned.length} / {BADGES.length} badges earned</h2>
              <div className="flex items-center gap-2 mt-1">
                <div className="h-2 w-48 bg-amber-100 dark:bg-amber-900/60 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full transition-all duration-700" style={{ width: `${(earned.length / BADGES.length) * 100}%` }} />
                </div>
                <span className="text-xs font-bold text-amber-700 dark:text-amber-400">{Math.round((earned.length / BADGES.length) * 100)}%</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-black text-amber-600">{totalScore} pts</div>
            <div className="text-xs text-muted">Achievement Score</div>
          </div>
        </div>
      </div>

      {/* Earned */}
      {earned.length > 0 && (
        <div className="mb-8">
          <h2 className="font-semibold text-heading mb-4 flex items-center gap-2"><Star size={16} className="text-amber-500" /> Earned ({earned.length})</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {earned.map(b => <Badge key={b.id} badge={b} earned />)}
          </div>
        </div>
      )}

      {/* Locked */}
      {notEarned.length > 0 && (
        <div>
          <h2 className="font-semibold text-muted mb-4 flex items-center gap-2"><Lock size={16} /> Still locked ({notEarned.length})</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {notEarned.map(b => <Badge key={b.id} badge={b} earned={false} />)}
          </div>
        </div>
      )}

      {earned.length === 0 && (
        <div className="text-center py-12">
          <div className="text-5xl mb-3">🌱</div>
          <p className="font-semibold text-heading mb-1">No badges yet</p>
          <p className="text-sm text-muted mb-4">Start by adding skills to your profile.</p>
          <Link to="/profile" className="btn-primary">Build My Profile</Link>
        </div>
      )}
    </div>
  )
}
