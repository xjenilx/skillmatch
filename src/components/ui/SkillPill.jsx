import React from 'react'
import { X, Check } from 'lucide-react'

/**
 * variant: 'default' | 'matched' | 'missing' | 'bonus' | 'selectable' | 'selected'
 */
export function SkillPill({ skill, variant = 'default', onRemove, onClick, size = 'md' }) {
  const base = 'skill-pill inline-flex items-center gap-1 rounded-full font-medium cursor-default select-none'
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1'

  const variants = {
    default:    'bg-slate-100 text-slate-700',
    matched:    'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:ring-emerald-700',
    missing:    'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-900/30 dark:text-red-300 dark:ring-red-700',
    bonus:      'bg-blue-50 text-blue-700 ring-1 ring-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:ring-blue-700',
    required:   'bg-brand-50 text-brand-700 ring-1 ring-brand-200 dark:bg-brand-900/30 dark:text-brand-300 dark:ring-brand-700',
    selectable: 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-brand-900/30 dark:hover:text-brand-300 cursor-pointer',
    selected:   'bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 ring-1 ring-brand-300 dark:ring-brand-600 cursor-pointer',
  }

  return (
    <span
      className={`${base} ${sizeClass} ${variants[variant]}`}
      onClick={onClick}
    >
      {variant === 'matched' && <Check size={10} />}
      {skill}
      {onRemove && (
        <button
          onClick={e => { e.stopPropagation(); onRemove(skill) }}
          className="ml-0.5 hover:text-red-500 transition-colors"
        >
          <X size={10} />
        </button>
      )}
    </span>
  )
}

/** Grid of skill pills from a list */
export function SkillList({ skills, variant = 'default', onRemove, onClick, size = 'md' }) {
  if (!skills?.length) return <span className="text-sm text-slate-400">None added yet</span>
  return (
    <div className="flex flex-wrap gap-1.5">
      {skills.map(skill => (
        <SkillPill
          key={skill}
          skill={skill}
          variant={variant}
          onRemove={onRemove}
          onClick={onClick ? () => onClick(skill) : undefined}
          size={size}
        />
      ))}
    </div>
  )
}
