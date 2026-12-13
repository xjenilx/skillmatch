/**
 * Client-side resume parser.
 * Reads .txt / .pdf (as text) / .doc files and extracts:
 *   - Contact info (name, email, phone, location, LinkedIn)
 *   - Work experience entries
 *   - Education entries
 *   - Skills (matched against our master list)
 *   - Raw text sections
 */

import { ALL_SKILLS } from '../data/skills'

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Full parse: returns a structured ResumeData object.
 * @param {File} file
 * @returns {Promise<ResumeData>}
 */
export async function parseResume(file) {
  const raw  = await readFileText(file)
  const text = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  return {
    fileName:   file.name,
    fileSize:   formatBytes(file.size),
    fileType:   file.type || 'text/plain',
    rawText:    text,
    contact:    extractContact(text),
    sections:   extractSections(text),
    experience: extractExperience(text),
    education:  extractEducation(text),
    skills:     extractSkills(text),
    wordCount:  text.split(/\s+/).filter(Boolean).length,
  }
}

/**
 * Quick skill-only extraction (used in Onboarding).
 */
export async function extractSkillsFromFile(file) {
  const text = await readFileText(file)
  return extractSkills(text)
}

export function extractSkillsFromText(text) {
  return extractSkills(text)
}

// ─── Contact extraction ──────────────────────────────────────────────────────

function extractContact(text) {
  const lines  = text.split('\n').map(l => l.trim()).filter(Boolean)
  const first5 = lines.slice(0, 10).join(' ')

  const email    = first5.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/)?.[0] || ''
  const phone    = first5.match(/(\+?\d[\d\s\-().]{7,16}\d)/)?.[0]?.trim() || ''
  const linkedin = text.match(/linkedin\.com\/in\/([a-zA-Z0-9\-]+)/i)?.[0] || ''
  const github   = text.match(/github\.com\/([a-zA-Z0-9\-]+)/i)?.[0] || ''

  // Name heuristic: first non-empty line that isn't an email/URL/phone
  const nameLine = lines.find(l =>
    l.length > 2 &&
    l.length < 60 &&
    !l.includes('@') &&
    !l.match(/^https?:/) &&
    !l.match(/^\+?\d/) &&
    !l.match(/resume|curriculum|vitae|cv/i)
  ) || ''

  // Location heuristic: line with city/state pattern
  const locationLine = lines.slice(0, 15).find(l =>
    l.match(/,\s*[A-Z]{2}(\s+\d{5})?$/) ||
    l.match(/(remote|san francisco|new york|london|berlin|toronto|sydney|bangalore|hyderabad)/i)
  ) || ''

  return { name: nameLine, email, phone, linkedin, github, location: locationLine }
}

// ─── Section splitter ────────────────────────────────────────────────────────

const SECTION_HEADERS = [
  'experience', 'work experience', 'professional experience', 'employment history',
  'education', 'academic background', 'skills', 'technical skills', 'core skills',
  'projects', 'side projects', 'open source', 'certifications', 'awards',
  'summary', 'objective', 'profile', 'about', 'languages', 'interests',
]

function extractSections(text) {
  const lines    = text.split('\n')
  const sections = []
  let current    = null

  for (const line of lines) {
    const trimmed = line.trim()
    const lower   = trimmed.toLowerCase().replace(/[:–\-|]/g, '').trim()
    const isHeader = SECTION_HEADERS.some(h => lower === h || lower.startsWith(h)) &&
                     trimmed.length < 50 &&
                     trimmed === trimmed.replace(/[a-z]/g, (c) => c) === false  // not all-lowercase prose

    if (isHeader && trimmed.length > 2) {
      if (current) sections.push(current)
      current = { title: trimmed, lines: [] }
    } else if (current && trimmed) {
      current.lines.push(trimmed)
    }
  }
  if (current) sections.push(current)
  return sections
}

// ─── Experience extractor ────────────────────────────────────────────────────

const DATE_PATTERN = /((jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\.?\s+\d{4}|\d{4}\s*[-–]\s*(\d{4}|present|current)|\d{4})/i

function extractExperience(text) {
  const expSection = findSection(text, ['experience', 'work experience', 'professional experience', 'employment'])
  if (!expSection) return []

  const entries = []
  const blocks  = expSection.split(/\n{2,}/)

  for (const block of blocks) {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean)
    if (lines.length < 2) continue

    const dateLine  = lines.find(l => DATE_PATTERN.test(l)) || ''
    const titleLine = lines[0] || ''
    const compLine  = lines[1] || ''

    if (!titleLine || titleLine.length < 3) continue

    const bullets = lines
      .filter(l => l.match(/^[•\-*▪◦→>]/) || l.match(/^[A-Z]/))
      .filter(l => !DATE_PATTERN.test(l))
      .slice(0, 4)

    entries.push({
      title:    titleLine.replace(/[•\-*|]/g, '').trim(),
      company:  compLine.replace(/[•\-*|]/g, '').trim(),
      dates:    dateLine,
      bullets,
    })
    if (entries.length >= 5) break
  }

  return entries
}

// ─── Education extractor ─────────────────────────────────────────────────────

function extractEducation(text) {
  const eduSection = findSection(text, ['education', 'academic', 'qualification'])
  if (!eduSection) return []

  const entries = []
  const blocks  = eduSection.split(/\n{2,}/)

  for (const block of blocks) {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean)
    if (lines.length < 1) continue

    const degree   = lines[0] || ''
    const school   = lines[1] || ''
    const dateLine = lines.find(l => DATE_PATTERN.test(l)) || ''

    if (degree.length > 3) {
      entries.push({ degree: degree.trim(), school: school.trim(), dates: dateLine })
    }
    if (entries.length >= 3) break
  }

  return entries
}

// ─── Skills extraction ───────────────────────────────────────────────────────

function extractSkills(text) {
  const lower = text.toLowerCase()
  const found = new Set()

  for (const skill of ALL_SKILLS) {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const pattern = new RegExp(`(?<![a-z])${escaped}(?![a-z])`, 'i')
    if (pattern.test(lower)) found.add(skill)
  }

  return Array.from(found)
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function findSection(text, keywords) {
  const lines   = text.split('\n')
  let start     = -1
  let end       = lines.length

  for (let i = 0; i < lines.length; i++) {
    const lower = lines[i].toLowerCase().replace(/[:–\-]/g, '').trim()
    if (start === -1 && keywords.some(k => lower.startsWith(k))) {
      start = i + 1
      continue
    }
    if (start !== -1 && SECTION_HEADERS.some(h => lower === h || lower.startsWith(h)) && lines[i].trim().length < 50) {
      end = i
      break
    }
  }

  if (start === -1) return null
  return lines.slice(start, end).join('\n')
}

async function readFileText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload  = e => resolve(e.target.result || '')
    reader.onerror = reject
    reader.readAsText(file)
  })
}

function formatBytes(bytes) {
  if (bytes < 1024)        return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
