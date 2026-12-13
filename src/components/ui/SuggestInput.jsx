import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'

/**
 * Text input with an inline suggestion dropdown.
 *
 * Props:
 *   value          string
 *   onChange       (val: string) => void
 *   suggestions    string[]          — full list to filter from
 *   placeholder    string
 *   label          string            — optional label above
 *   icon           React node        — optional left icon
 *   freetype       boolean           — allow values not in list (default true)
 */
export function SuggestInput({
  value,
  onChange,
  suggestions = [],
  placeholder = '',
  label,
  icon,
  freetype = true,
}) {
  const [open,    setOpen]    = useState(false)
  const [cursor,  setCursor]  = useState(-1)
  const wrapRef  = useRef(null)
  const inputRef = useRef(null)
  const listRef  = useRef(null)

  // Filter suggestions
  const filtered = value.trim()
    ? suggestions.filter(s => s.toLowerCase().includes(value.toLowerCase()) && s.toLowerCase() !== value.toLowerCase())
    : suggestions.slice(0, 8)

  const visible = open && filtered.length > 0

  // Close on outside click
  useEffect(() => {
    function handler(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Scroll active item into view
  useEffect(() => {
    if (cursor >= 0 && listRef.current) {
      const item = listRef.current.children[cursor]
      item?.scrollIntoView({ block: 'nearest' })
    }
  }, [cursor])

  const select = (val) => {
    onChange(val)
    setOpen(false)
    setCursor(-1)
    inputRef.current?.focus()
  }

  const handleKey = (e) => {
    if (!visible) {
      if (e.key === 'ArrowDown') { setOpen(true); setCursor(0) }
      return
    }
    if (e.key === 'ArrowDown')  { e.preventDefault(); setCursor(c => Math.min(c + 1, filtered.length - 1)) }
    if (e.key === 'ArrowUp')    { e.preventDefault(); setCursor(c => Math.max(c - 1, 0)) }
    if (e.key === 'Enter' && cursor >= 0) { e.preventDefault(); select(filtered[cursor]) }
    if (e.key === 'Escape')     { setOpen(false); setCursor(-1) }
  }

  return (
    <div ref={wrapRef} className="relative">
      {label && <label className="label">{label}</label>}

      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            {icon}
          </div>
        )}
        <input
          ref={inputRef}
          type="text"
          className={`input pr-9 ${icon ? 'pl-9' : ''}`}
          placeholder={placeholder}
          value={value}
          onChange={e => { onChange(e.target.value); setOpen(true); setCursor(-1) }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKey}
          autoComplete="off"
        />
        {/* Chevron toggle */}
        <button
          type="button"
          tabIndex={-1}
          onClick={() => { setOpen(v => !v); inputRef.current?.focus() }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <ChevronDown size={14} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Dropdown */}
      {visible && (
        <div
          ref={listRef}
          className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden animate-slide-down"
          style={{ maxHeight: 220 }}
        >
          <div className="overflow-y-auto" style={{ maxHeight: 220 }}>
            {filtered.map((s, i) => {
              const matchStart = s.toLowerCase().indexOf(value.toLowerCase())
              const before = s.slice(0, matchStart)
              const match  = s.slice(matchStart, matchStart + value.length)
              const after  = s.slice(matchStart + value.length)

              return (
                <button
                  key={s}
                  type="button"
                  onMouseDown={() => select(s)}
                  onMouseEnter={() => setCursor(i)}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center gap-2 ${
                    i === cursor
                      ? 'bg-brand-50 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {value.trim() && matchStart >= 0 ? (
                    <span>
                      {before}
                      <span className="font-semibold text-brand-600 dark:text-brand-400">{match}</span>
                      {after}
                    </span>
                  ) : (
                    <span>{s}</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
