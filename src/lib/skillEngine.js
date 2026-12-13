/**
 * Core skill-matching engine.
 * All logic is pure and synchronous — works fully in demo mode
 * without any network calls.
 */

/**
 * Compute match score and categorise skills for a seeker/job pair.
 * @param {string[]} seekerSkills  - normalised skill names the seeker has
 * @param {string[]} jobSkills     - normalised skill names the job requires
 * @returns {{ score: number, matched: string[], missing: string[], bonus: string[] }}
 */
export function computeMatch(seekerSkills, jobSkills) {
  const seekerSet = new Set(seekerSkills.map(normalise))
  const jobSet    = new Set(jobSkills.map(normalise))

  const matched = []
  const missing = []

  for (const skill of jobSet) {
    if (seekerSet.has(skill) || hasRelated(skill, seekerSkills)) {
      matched.push(skill)
    } else {
      missing.push(skill)
    }
  }

  // Bonus skills: seeker has them but job doesn't require
  const bonus = seekerSkills.filter(s => !jobSet.has(normalise(s)))

  const score = jobSet.size === 0 ? 0 : Math.round((matched.length / jobSet.size) * 100)

  return { score, matched, missing, bonus }
}

/** Lower-case + trim for consistent comparison */
export function normalise(skill) {
  return skill.toLowerCase().trim()
}

/**
 * Skill aliases / related-skill graph.
 * If the job asks for "react" and the seeker has "react.js", count it.
 */
const ALIASES = {
  'react':          ['react.js', 'reactjs', 'react js'],
  'node.js':        ['nodejs', 'node js', 'node'],
  'next.js':        ['nextjs', 'next js'],
  'vue.js':         ['vuejs', 'vue js', 'vue'],
  'javascript':     ['js', 'ecmascript', 'es6', 'es2015'],
  'typescript':     ['ts'],
  'postgresql':     ['postgres', 'psql'],
  'mongodb':        ['mongo'],
  'css':            ['css3'],
  'html':           ['html5'],
  'python':         ['py'],
  'machine learning':['ml', 'deep learning', 'neural networks'],
  'aws':            ['amazon web services', 'amazon aws'],
  'docker':         ['containerisation', 'containerization'],
  'kubernetes':     ['k8s'],
  'ci/cd':          ['github actions', 'gitlab ci', 'jenkins', 'continuous integration'],
  'graphql':        ['gql'],
  'rest api':       ['restful api', 'rest apis', 'rest'],
  'tailwind css':   ['tailwind', 'tailwindcss'],
}

function hasRelated(jobSkill, seekerSkills) {
  const seekerNorm = new Set(seekerSkills.map(normalise))
  const jobNorm    = normalise(jobSkill)
  // Check if any alias of the job skill is in seeker's set
  for (const [canonical, aliases] of Object.entries(ALIASES)) {
    const allForms = [canonical, ...aliases]
    if (allForms.includes(jobNorm)) {
      if (allForms.some(a => seekerNorm.has(a))) return true
    }
  }
  return false
}

/**
 * Sort an array of { job, score } objects descending by score.
 */
export function rankByScore(items) {
  return [...items].sort((a, b) => b.score - a.score)
}

/** Human-readable score label */
export function scoreLabel(score) {
  if (score >= 90) return 'Excellent match'
  if (score >= 70) return 'Strong match'
  if (score >= 50) return 'Good match'
  if (score >= 30) return 'Partial match'
  return 'Low match'
}

/** Tailwind colour classes for a given score */
export function scoreColor(score) {
  if (score >= 90) return { text: 'text-emerald-600', bg: 'bg-emerald-50', ring: 'ring-emerald-400', bar: 'bg-emerald-500' }
  if (score >= 70) return { text: 'text-blue-600',    bg: 'bg-blue-50',    ring: 'ring-blue-400',    bar: 'bg-blue-500'    }
  if (score >= 50) return { text: 'text-amber-600',   bg: 'bg-amber-50',   ring: 'ring-amber-400',   bar: 'bg-amber-500'   }
  if (score >= 30) return { text: 'text-orange-600',  bg: 'bg-orange-50',  ring: 'ring-orange-400',  bar: 'bg-orange-500'  }
  return               { text: 'text-red-600',      bg: 'bg-red-50',     ring: 'ring-red-400',     bar: 'bg-red-500'     }
}
