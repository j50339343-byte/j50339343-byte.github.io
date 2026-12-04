// Validates content/*.json before every build.
//   errors       missing or malformed fields, missing images, bad URLs, a forbidden term     -> always fail
//   placeholders "[...]", "TODO" or "placeholder": true                                      -> warn; exit 2 with --strict
// Strict mode: `node scripts/validate-content.mjs --strict` or STRICT_CONTENT=1 (the deploy workflow uses it).
// Exit codes: 0 fine, 1 errors, 2 only placeholders remain (the workflow then publishes a holding page, see scripts/holding-page.mjs).
// Forbidden terms: put one term per line in .confidential-terms (git-ignored, so the list itself is never published).
import { existsSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const strict = process.argv.includes('--strict') || process.env.STRICT_CONTENT === '1'
const errors = []
const placeholders = []

const read = (name) => {
  try {
    return JSON.parse(readFileSync(join(root, 'content', name), 'utf-8'))
  } catch (e) {
    errors.push(`content/${name}: cannot be read as JSON (${e.message})`)
    return null
  }
}
const isPlaceholder = (s) => typeof s === 'string' && (/\[[^\]]+\]/.test(s) || /\bTODO\b/.test(s))
const isStr = (v) => typeof v === 'string' && v.trim() !== ''

function str(file, path, v, { optional = false } = {}) {
  if (v === undefined && optional) return
  if (!isStr(v)) return void errors.push(`${file}: ${path} must be a non-empty string`)
  if (isPlaceholder(v)) placeholders.push(`${file}: ${path}`)
}
function strList(file, path, v, { min = 1 } = {}) {
  if (!Array.isArray(v) || v.length < min) return void errors.push(`${file}: ${path} must be a list with at least ${min} item(s)`)
  v.forEach((x, i) => str(file, `${path}[${i}]`, x))
}
function url(file, path, v, kind = 'web') {
  if (!isStr(v)) return void errors.push(`${file}: ${path} must be a non-empty string`)
  if (isPlaceholder(v)) return void placeholders.push(`${file}: ${path}`)
  const ok = kind === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) : /^https:\/\/[^\s]+$/.test(v)
  if (!ok) errors.push(`${file}: ${path} is not a valid ${kind === 'email' ? 'email address' : 'https URL'}: ${v}`)
}
function image(file, path, m) {
  if (!m) return void errors.push(`${file}: ${path} is missing`)
  if (!isStr(m.src) || !existsSync(join(root, 'public', m.src))) errors.push(`${file}: ${path}.src does not exist in public/: ${m.src}`)
  for (const k of ['width', 'height']) if (!Number.isInteger(m[k]) || m[k] <= 0) errors.push(`${file}: ${path}.${k} must be a positive integer (it reserves space, so the layout does not jump)`)
  str(file, `${path}.alt`, m.alt)
  str(file, `${path}.caption`, m.caption, { optional: true })
  str(file, `${path}.title`, m.title, { optional: true })
}

const site = read('site.json')
if (site) {
  for (const k of ['name', 'role', 'tagline', 'intro']) str('site.json', k, site[k])
  str('site.json', 'seo.title', site.seo?.title)
  str('site.json', 'seo.description', site.seo?.description)
  url('site.json', 'links.github', site.links?.github)
  // LinkedIn and email are optional: leave them out and the Contact section simply does not show them
  if (site.links?.linkedin !== undefined) url('site.json', 'links.linkedin', site.links.linkedin)
  if (site.links?.email !== undefined) url('site.json', 'links.email', site.links.email, 'email')
}

const about = read('about.json')
if (about) {
  strList('about.json', 'paragraphs', about.paragraphs)
  strList('about.json', 'interests', about.interests)
}

const skills = read('skills.json')
if (skills) {
  if (!Array.isArray(skills.groups) || !skills.groups.length) errors.push('skills.json: groups must be a non-empty list')
  else skills.groups.forEach((g, i) => { str('skills.json', `groups[${i}].title`, g.title); strList('skills.json', `groups[${i}].items`, g.items) })
}

const experience = read('experience.json')
if (experience) {
  if (!Array.isArray(experience.items) || !experience.items.length) errors.push('experience.json: items must be a non-empty list')
  else experience.items.forEach((x, i) => {
    for (const k of ['employer', 'title', 'period', 'summary']) str('experience.json', `items[${i}].${k}`, x[k])
    strList('experience.json', `items[${i}].bullets`, x.bullets)
    if (x.placeholder === true) placeholders.push(`experience.json: items[${i}] is flagged "placeholder": true`)
  })
}

const projects = read('projects.json')
if (projects) {
  if (!Array.isArray(projects.items) || !projects.items.length) errors.push('projects.json: items must be a non-empty list')
  else {
    const ids = new Set()
    projects.items.forEach((p, i) => {
      const at = `items[${i}]`
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id ?? '')) errors.push(`projects.json: ${at}.id must be lower-case words joined by hyphens`)
      else if (ids.has(p.id)) errors.push(`projects.json: duplicate id ${p.id}`)
      else ids.add(p.id)
      for (const k of ['title', 'summary', 'status']) str('projects.json', `${at}.${k}`, p[k])
      str('projects.json', `${at}.subtitle`, p.subtitle, { optional: true })
      if (p.architectureFirst !== undefined && typeof p.architectureFirst !== 'boolean') errors.push(`projects.json: ${at}.architectureFirst must be true or false`)
      strList('projects.json', `${at}.tags`, p.tags)
      if (p.highlights === undefined && p.sections === undefined) errors.push(`projects.json: ${at} needs highlights or sections`)
      if (p.highlights !== undefined) strList('projects.json', `${at}.highlights`, p.highlights)
      if (p.sections !== undefined) {
        if (!Array.isArray(p.sections) || !p.sections.length) errors.push(`projects.json: ${at}.sections must be a non-empty list`)
        else p.sections.forEach((s, k) => {
          str('projects.json', `${at}.sections[${k}].heading`, s.heading)
          if (s.paragraphs === undefined && s.bullets === undefined) errors.push(`projects.json: ${at}.sections[${k}] needs paragraphs or bullets`)
          if (s.paragraphs !== undefined) strList('projects.json', `${at}.sections[${k}].paragraphs`, s.paragraphs)
          if (s.bullets !== undefined) strList('projects.json', `${at}.sections[${k}].bullets`, s.bullets)
        })
      }
      if (!Array.isArray(p.links)) errors.push(`projects.json: ${at}.links must be a list (it can be empty)`)
      else p.links.forEach((l, j) => { str('projects.json', `${at}.links[${j}].label`, l.label); url('projects.json', `${at}.links[${j}].href`, l.href) })
      if (!p.media || typeof p.media !== 'object') errors.push(`projects.json: ${at}.media must be an object (it can be empty)`)
      else {
        if (p.media.architecture) image('projects.json', `${at}.media.architecture`, p.media.architecture)
        if (p.media.screenshot) image('projects.json', `${at}.media.screenshot`, p.media.screenshot)
      }
      if (typeof p.placeholder !== 'boolean') errors.push(`projects.json: ${at}.placeholder must be true or false`)
      else if (p.placeholder) placeholders.push(`projects.json: ${at} (${p.id}) is flagged "placeholder": true, so review it before publishing`)
    })
  }
}

// Forbidden terms, from the optional local file
const termsFile = join(root, '.confidential-terms')
if (existsSync(termsFile)) {
  const terms = readFileSync(termsFile, 'utf-8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
  const targets = ['site', 'about', 'skills', 'experience', 'projects'].map((n) => [`content/${n}.json`, join(root, 'content', `${n}.json`)]).concat([['index.html', join(root, 'index.html')]])
  for (const [label, file] of targets) {
    if (!existsSync(file)) continue
    const text = readFileSync(file, 'utf-8').toLowerCase()
    for (const t of terms) if (text.includes(t.toLowerCase())) errors.push(`${label}: contains a forbidden term from .confidential-terms (line "${t.slice(0, 2)}...")`)
  }
  console.log(`confidential-terms check: ${terms.length} term(s) checked`)
} else {
  console.log('confidential-terms check: skipped (no .confidential-terms file; see README)')
}

for (const e of errors) console.error(`ERROR        ${e}`)
for (const p of placeholders) console.warn(`PLACEHOLDER  ${p}`)
console.log(`\ncontent: ${errors.length} error(s), ${placeholders.length} placeholder(s)${strict ? ' (strict mode)' : ''}`)
if (errors.length) process.exit(1)
if (strict && placeholders.length) {
  console.error('Strict mode: replace every placeholder (or set the ALLOW_PLACEHOLDERS repository variable to "true") before publishing.')
  process.exit(2)
}
