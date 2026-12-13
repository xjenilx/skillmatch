import React, { useState } from 'react'
import {
  FileText, Mail, Phone, MapPin, Linkedin, Github,
  Briefcase, GraduationCap, Code2, CheckCircle, XCircle,
  ChevronDown, ChevronUp, Download, Sparkles, AlertCircle,
  User, Hash, Eye
} from 'lucide-react'
import { SkillPill } from './SkillPill'
import { scoreColor } from '../../lib/skillEngine'

/**
 * Full resume preview shown after parsing.
 * Props:
 *   resume      — ResumeData from parseResume()
 *   onAccept    — called with skills[] when user clicks "Use These Skills"
 *   onDismiss   — close the preview
 *   existingSkills — string[] already on profile
 */
export function ResumePreview({ resume, onAccept, onDismiss, existingSkills = [] }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [expanded,  setExpanded]  = useState({})

  const toggle = (key) => setExpanded(p => ({ ...p, [key]: !p[key] }))

  const newSkills      = resume.skills.filter(s => !existingSkills.includes(s))
  const alreadyHave    = resume.skills.filter(s =>  existingSkills.includes(s))
  const totalExtracted = resume.skills.length

  const TABS = [
    { id: 'overview',    label: 'Overview'    },
    { id: 'experience',  label: 'Experience'  },
    { id: 'education',   label: 'Education'   },
    { id: 'skills',      label: `Skills (${totalExtracted})` },
    { id: 'raw',         label: 'Raw Text'    },
  ]

  return (
    <div className="flex flex-col h-full max-h-[80vh]">
      {/* File header */}
      <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-brand-50 to-indigo-50 dark:from-brand-900/20 dark:to-indigo-900/20 rounded-xl mb-4 border border-brand-100 dark:border-brand-800">
        <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 border border-brand-100 dark:border-brand-800 flex items-center justify-center flex-shrink-0 shadow-sm">
          <FileText size={22} className="text-brand-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-heading truncate">{resume.fileName}</p>
          <div className="flex items-center gap-3 text-xs text-muted mt-0.5">
            <span>{resume.fileSize}</span>
            <span>·</span>
            <span>{resume.wordCount} words</span>
            <span>·</span>
            <span className="text-emerald-600 font-medium flex items-center gap-1">
              <CheckCircle size={11} /> Parsed successfully
            </span>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {[
          { label: 'Skills found',  value: totalExtracted, color: 'text-brand-600 bg-brand-50 dark:bg-brand-900/30'    },
          { label: 'New for you',   value: newSkills.length, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' },
          { label: 'Already have',  value: alreadyHave.length, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl p-3 text-center ${s.color.split(' ').slice(1).join(' ')}`}>
            <div className={`text-2xl font-black ${s.color.split(' ')[0]}`}>{s.value}</div>
            <div className="text-xs text-muted mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 overflow-x-auto pb-0.5 flex-shrink-0">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
              activeTab === t.id ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-muted hover:bg-slate-200 dark:hover:bg-slate-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content — scrollable */}
      <div className="flex-1 overflow-y-auto min-h-0 pr-1">

        {/* Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-4 animate-fade-in">
            {/* Contact info */}
            <div className="card p-4">
              <h3 className="text-xs font-semibold text-muted uppercase tracking-wide mb-3 flex items-center gap-1.5">
                <User size={12} /> Contact
              </h3>
              <div className="space-y-2">
                {resume.contact.name && (
                  <div className="flex items-center gap-2">
                    <User size={13} className="text-muted flex-shrink-0" />
                    <span className="text-sm font-semibold text-heading">{resume.contact.name}</span>
                  </div>
                )}
                {resume.contact.email && (
                  <div className="flex items-center gap-2">
                    <Mail size={13} className="text-muted flex-shrink-0" />
                    <span className="text-sm text-heading">{resume.contact.email}</span>
                  </div>
                )}
                {resume.contact.phone && (
                  <div className="flex items-center gap-2">
                    <Phone size={13} className="text-muted flex-shrink-0" />
                    <span className="text-sm text-heading">{resume.contact.phone}</span>
                  </div>
                )}
                {resume.contact.location && (
                  <div className="flex items-center gap-2">
                    <MapPin size={13} className="text-muted flex-shrink-0" />
                    <span className="text-sm text-heading">{resume.contact.location}</span>
                  </div>
                )}
                {resume.contact.linkedin && (
                  <div className="flex items-center gap-2">
                    <Linkedin size={13} className="text-muted flex-shrink-0" />
                    <span className="text-xs text-brand-600 truncate">{resume.contact.linkedin}</span>
                  </div>
                )}
                {resume.contact.github && (
                  <div className="flex items-center gap-2">
                    <Github size={13} className="text-muted flex-shrink-0" />
                    <span className="text-xs text-brand-600 truncate">{resume.contact.github}</span>
                  </div>
                )}
                {!resume.contact.name && !resume.contact.email && (
                  <p className="text-xs text-muted italic">No contact info detected in the first section.</p>
                )}
              </div>
            </div>

            {/* Top skills preview */}
            <div className="card p-4">
              <h3 className="text-xs font-semibold text-muted uppercase tracking-wide mb-3 flex items-center gap-1.5">
                <Sparkles size={12} className="text-brand-500" /> Skills Detected
              </h3>
              {resume.skills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {resume.skills.map(s => (
                    <SkillPill
                      key={s}
                      skill={s}
                      variant={existingSkills.includes(s) ? 'matched' : 'selected'}
                      size="sm"
                    />
                  ))}
                </div>
              ) : (
                <div className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 p-3 rounded-lg">
                  <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                  <span>No skills from our list were found. Try a plain-text .txt version of your resume for better extraction.</span>
                </div>
              )}
            </div>

            {/* Sections found */}
            {resume.sections.length > 0 && (
              <div className="card p-4">
                <h3 className="text-xs font-semibold text-muted uppercase tracking-wide mb-2 flex items-center gap-1.5">
                  <Hash size={12} /> Sections Detected
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {resume.sections.map(s => (
                    <span key={s.title} className="badge bg-slate-100 dark:bg-slate-700 text-muted text-xs">{s.title}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Experience */}
        {activeTab === 'experience' && (
          <div className="space-y-3 animate-fade-in">
            {resume.experience.length === 0 ? (
              <EmptyTabState icon={Briefcase} message="No experience entries detected. This works best with plain-text resumes." />
            ) : (
              resume.experience.map((exp, i) => (
                <div key={i} className="card p-4">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div>
                      <p className="font-semibold text-heading text-sm">{exp.title}</p>
                      {exp.company && <p className="text-xs text-brand-600 dark:text-brand-400 font-medium">{exp.company}</p>}
                    </div>
                    {exp.dates && <span className="text-xs text-muted flex-shrink-0 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">{exp.dates}</span>}
                  </div>
                  {exp.bullets.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {exp.bullets.map((b, j) => (
                        <li key={j} className="text-xs text-muted flex items-start gap-1.5">
                          <span className="text-brand-400 mt-0.5 flex-shrink-0">•</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Education */}
        {activeTab === 'education' && (
          <div className="space-y-3 animate-fade-in">
            {resume.education.length === 0 ? (
              <EmptyTabState icon={GraduationCap} message="No education entries detected." />
            ) : (
              resume.education.map((edu, i) => (
                <div key={i} className="card p-4 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                      <GraduationCap size={16} className="text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-heading text-sm">{edu.degree}</p>
                      {edu.school && <p className="text-xs text-muted mt-0.5">{edu.school}</p>}
                    </div>
                  </div>
                  {edu.dates && <span className="text-xs text-muted flex-shrink-0 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">{edu.dates}</span>}
                </div>
              ))
            )}
          </div>
        )}

        {/* Skills detail */}
        {activeTab === 'skills' && (
          <div className="space-y-4 animate-fade-in">
            {newSkills.length > 0 && (
              <div className="card p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                    <CheckCircle size={12} className="text-white" />
                  </div>
                  <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">New skills to add ({newSkills.length})</h3>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {newSkills.map(s => <SkillPill key={s} skill={s} variant="matched" size="sm" />)}
                </div>
              </div>
            )}
            {alreadyHave.length > 0 && (
              <div className="card p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center flex-shrink-0">
                    <CheckCircle size={12} className="text-white" />
                  </div>
                  <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-400">Already on your profile ({alreadyHave.length})</h3>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {alreadyHave.map(s => <SkillPill key={s} skill={s} variant="default" size="sm" />)}
                </div>
              </div>
            )}
            {totalExtracted === 0 && (
              <EmptyTabState icon={Code2} message="No matching skills found. Make sure your resume lists technologies explicitly (e.g. 'React', 'Python', 'AWS')." />
            )}
          </div>
        )}

        {/* Raw text */}
        {activeTab === 'raw' && (
          <div className="animate-fade-in">
            <div className="flex items-center gap-2 mb-2">
              <Eye size={13} className="text-muted" />
              <span className="text-xs text-muted">Raw extracted text from your file</span>
            </div>
            <pre className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto font-mono border border-slate-100 dark:border-slate-700">
              {resume.rawText || 'No text extracted. The file may be image-based or encrypted.'}
            </pre>
          </div>
        )}
      </div>

      {/* Action bar */}
      <div className="flex gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex-shrink-0">
        <button onClick={onDismiss} className="btn-secondary flex-1 justify-center text-sm">
          Cancel
        </button>
        <button
          onClick={() => onAccept(resume.skills)}
          className="btn-primary flex-1 justify-center text-sm"
          disabled={totalExtracted === 0}
        >
          <Sparkles size={14} />
          {newSkills.length > 0
            ? `Add ${newSkills.length} new skill${newSkills.length > 1 ? 's' : ''}`
            : 'Skills already up to date'}
        </button>
      </div>
    </div>
  )
}

function EmptyTabState({ icon: Icon, message }) {
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-3">
        <Icon size={22} className="text-slate-400" />
      </div>
      <p className="text-sm text-muted max-w-xs leading-relaxed">{message}</p>
    </div>
  )
}
