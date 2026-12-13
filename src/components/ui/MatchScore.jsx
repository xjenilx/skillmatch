import React from 'react'
import { scoreColor, scoreLabel } from '../../lib/skillEngine'

/**
 * Circular SVG ring showing match percentage.
 * size: 'sm' | 'md' | 'lg'
 */
export function MatchScoreRing({ score, size = 'md', showLabel = false }) {
  const sizes = { sm: 48, md: 64, lg: 96 }
  const strokes = { sm: 4, md: 5, lg: 7 }
  const dim = sizes[size]
  const stroke = strokes[size]
  const r = (dim - stroke * 2) / 2
  const circumference = 2 * Math.PI * r
  const offset = circumference - (score / 100) * circumference
  const colors = scoreColor(score)

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: dim, height: dim }}>
        <svg width={dim} height={dim} className="-rotate-90">
          <circle
            cx={dim / 2} cy={dim / 2} r={r}
            fill="none" stroke="#e2e8f0" strokeWidth={stroke}
          />
          <circle
            cx={dim / 2} cy={dim / 2} r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={`match-ring ${colors.text}`}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold ${colors.text} ${size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-2xl' : 'text-sm'}`}>
            {score}%
          </span>
        </div>
      </div>
      {showLabel && (
        <span className={`text-xs font-medium ${colors.text}`}>{scoreLabel(score)}</span>
      )}
    </div>
  )
}

/**
 * Horizontal progress bar variant.
 */
export function MatchScoreBar({ score, showLabel = true }) {
  const colors = scoreColor(score)
  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center justify-between mb-1.5">
          <span className={`text-xs font-semibold ${colors.text}`}>{scoreLabel(score)}</span>
          <span className={`text-xs font-bold ${colors.text}`}>{score}% match</span>
        </div>
      )}
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${colors.bar}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  )
}

/**
 * Compact badge for use on job cards.
 */
export function MatchBadge({ score }) {
  const colors = scoreColor(score)
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${colors.bg} ${colors.text}`}>
      <span className="text-base leading-none">◎</span>
      {score}% match
    </span>
  )
}
