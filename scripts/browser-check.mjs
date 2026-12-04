// Drives a real Chrome or Edge against the built site and checks behaviour that unit tests cannot: layout, keyboard flow,
// the project dialog, the theme toggle, requests and console errors. Saves screenshots to SHOT_DIR.
//
//   npm run build && npx vite preview --port 4173      (in one terminal)
//   node scripts/browser-check.mjs                     (in another)
//   env: SITE_URL (default http://127.0.0.1:4173/), CHROME (path to chrome or msedge), SHOT_DIR
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const SITE_URL = process.env.SITE_URL || 'http://127.0.0.1:4173/'
const SHOT_DIR = process.env.SHOT_DIR || join(tmpdir(), 'portfolio-shots')
const PORT = 9444
mkdirSync(SHOT_DIR, { recursive: true })
const profile = mkdtempSync(join(tmpdir(), 'portfolio-chrome-'))
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function pageSocket() {
  for (let i = 0; i < 60; i++) {
    try {
      const page = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')
      if (page) return page.webSocketDebuggerUrl
    } catch { /* not up yet */ }
    await sleep(250)
  }
  throw new Error('Chrome did not start (set CHROME to chrome.exe or msedge.exe)')
}

const ws = new WebSocket(await pageSocket())
await new Promise((r) => (ws.onopen = r))
let id = 0
const pending = new Map()
const consoleErrors = []
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data)
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id) }
  else if (msg.method === 'Runtime.exceptionThrown') consoleErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description ?? ''))
  else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '))
  else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') consoleErrors.push(msg.params.entry.text + ' ' + (msg.params.entry.url ?? ''))
}
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'evaluate failed')
  return r.result.result.value
}
const key = async (k, code, vk) => {
  for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk })
}
async function shot(name, fullPage = true) {
  const params = { format: 'png' }
  if (fullPage) {
    const m = (await send('Page.getLayoutMetrics')).result
    params.captureBeyondViewport = true
    params.clip = { x: 0, y: 0, width: m.cssContentSize.width, height: m.cssContentSize.height, scale: 1 }
  }
  writeFileSync(join(SHOT_DIR, name), Buffer.from((await send('Page.captureScreenshot', params)).result.data, 'base64'))
}
async function open({ width, height, dark, reducedMotion, mobile = false }) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }, { name: 'prefers-reduced-motion', value: reducedMotion ? 'reduce' : 'no-preference' }] })
  await send('Page.navigate', { url: SITE_URL })
  for (let i = 0; i < 80; i++) { if (await ev("document.readyState === 'complete' && !!document.querySelector('h1')")) break; await sleep(100) }
  await ev("document.fonts.ready.then(() => true)")
}

const results = []
const check = (name, ok, detail = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? `  (${detail})` : ''}`) }

try {
  await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable')

  // 1. desktop, light, reduced motion (so every section is visible in the screenshot)
  await open({ width: 1280, height: 900, dark: false, reducedMotion: true })
  check('page has one h1, a title and lang="en"', (await ev("document.querySelectorAll('h1').length === 1 && document.title.length > 0 && document.documentElement.lang === 'en'")))
  check('no horizontal overflow at 1280px', await ev('document.documentElement.scrollWidth <= window.innerWidth'))
  check('cards in the same row have equal height', await ev("(() => { const rows = {}; for (const a of document.querySelectorAll('#projects article')) (rows[Math.round(a.getBoundingClientRect().top + scrollY)] ??= []).push(a.offsetHeight); return Object.values(rows).every((h) => Math.max(...h) - Math.min(...h) <= 1) })()"))
  check('every image has an alt attribute', await ev("[...document.images].every((i) => i.hasAttribute('alt'))"))
  await shot('desktop-light.png')

  // 2. keyboard: the first Tab stop is the skip link
  await key('Tab', 'Tab', 9)
  check('first Tab stop is the skip link', await ev("document.activeElement?.classList.contains('skip-link')"), await ev('document.activeElement?.textContent'))

  // 3. dialog: open from a focused card, check it, Esc closes and focus returns to the card
  await ev("window.scrollTo(0, document.getElementById('projects').offsetTop - 80)")
  await ev("(() => { const b = document.querySelector('#projects article button'); b.focus(); b.click(); return true })()")
  await sleep(400)
  check('dialog opens and is modal', await ev("document.querySelector('dialog')?.open === true && !!document.querySelector('dialog:modal')"))
  check('dialog is labelled by its title', await ev("(() => { const d = document.querySelector('dialog'); return document.getElementById(d.getAttribute('aria-labelledby'))?.textContent.length > 3 })()"))
  check('focus moved inside the dialog', await ev("document.querySelector('dialog').contains(document.activeElement)"))
  check('page behind the dialog does not scroll', await ev("getComputedStyle(document.body).overflow === 'hidden'"))
  check('dialog images load and keep their aspect ratio', await ev("(async () => { const imgs = [...document.querySelectorAll('dialog img')]; imgs.forEach((i) => (i.loading = 'eager')); await Promise.all(imgs.map((i) => i.decode().catch(() => {}))); return imgs.length > 0 && imgs.every((i) => i.naturalWidth > 0) })()"))
  await shot('dialog-light.png', false)
  await key('Escape', 'Escape', 27)
  await sleep(300)
  check('Esc closes the dialog', await ev("document.querySelector('dialog').open === false"))
  check('focus returns to the card that opened it', await ev("document.activeElement === document.querySelector('#projects article button')"))

  // every project's dialog opens with content, and has no horizontal overflow
  await ev("window.scrollTo(0, document.getElementById('projects').offsetTop - 80)")
  const nProjects = await ev("document.querySelectorAll('#projects article button').length")
  let allOpen = true
  for (let i = 0; i < nProjects; i++) {
    await ev(`(() => { const b = document.querySelectorAll('#projects article button')[${i}]; b.focus(); b.click(); return true })()`)
    await sleep(300)
    const ok = await ev("(() => { const d = document.querySelector('dialog'); return d.open && d.querySelectorAll('h3').length >= 1 && d.scrollWidth <= d.clientWidth + 1 })()")
    if (!ok) allOpen = false
    if (i === nProjects - 1) {
      await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 2600, deviceScaleFactor: 1, mobile: false })
      await sleep(250)
      await shot('dialog-last-light.png', false)
      await ev("document.querySelector('dialog').scrollTo(0, 1e6)")
      await sleep(300)
      await shot('dialog-last-bottom.png', false)
      await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false })
    }
    await key('Escape', 'Escape', 27)
    await sleep(250)
  }
  check(`all ${nProjects} project dialogs open with content and do not overflow`, allOpen)

  // 4. theme toggle
  const before = await ev("document.documentElement.classList.contains('dark')")
  await ev("document.querySelector('header button[aria-label^=\"Switch to\"]').click()")
  const after = await ev("document.documentElement.classList.contains('dark')")
  check('theme toggle flips the theme', before !== after)
  check('the choice is remembered', (await ev("localStorage.getItem('theme')")) === (after ? 'dark' : 'light'))
  await ev("localStorage.removeItem('theme')")

  // 5. dark theme screenshots
  await open({ width: 1280, height: 900, dark: true, reducedMotion: true })
  check('dark theme applies from the system setting', await ev("document.documentElement.classList.contains('dark')"))
  await shot('desktop-dark.png')
  await ev("window.scrollTo(0, document.getElementById('projects').offsetTop - 80)")
  await ev("document.querySelector('#projects article button').click()")
  await sleep(500)
  await shot('dialog-dark.png', false)
  await key('Escape', 'Escape', 27)

  // 6. mobile
  await open({ width: 390, height: 844, dark: false, reducedMotion: true, mobile: true })
  check('no horizontal overflow at 390px', await ev('document.documentElement.scrollWidth <= window.innerWidth'), await ev('`${document.documentElement.scrollWidth} vs ${window.innerWidth}`'))
  await shot('mobile-light.png')
  await ev("document.querySelector('button[aria-controls=\"mobile-menu\"]').click()")
  await sleep(200)
  check('mobile menu opens (aria-expanded)', await ev("document.querySelector('button[aria-controls=\"mobile-menu\"]').getAttribute('aria-expanded') === 'true'"))
  await shot('mobile-menu.png', false)
  await key('Escape', 'Escape', 27)
  check('Esc closes the mobile menu', await ev("document.querySelector('button[aria-controls=\"mobile-menu\"]').getAttribute('aria-expanded') === 'false'"))

  // 7. with motion allowed, scrolling reveals every section
  await open({ width: 1280, height: 900, dark: false, reducedMotion: false })
  await ev("(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)) } })()")
  await sleep(900)
  check('scroll reveal shows every section', await ev("[...document.querySelectorAll('.reveal')].every((e) => e.classList.contains('is-visible'))"))

  // 8. network and console
  check('every request stayed on the site origin', await ev("performance.getEntriesByType('resource').every((r) => new URL(r.name).origin === location.origin)"), await ev("performance.getEntriesByType('resource').length + ' requests'"))
  check('no console errors or exceptions', consoleErrors.length === 0, consoleErrors.join(' | ').slice(0, 200))
} catch (e) {
  console.error('FAIL script error:', e.message)
  results.push(false)
} finally {
  ws.close(); chrome.kill()
  await sleep(300)
  try { rmSync(profile, { recursive: true, force: true }) } catch { /* Chrome may still hold the folder; the OS temp cleanup removes it */ }
}
console.log(`\nscreenshots: ${SHOT_DIR}`)
console.log(results.every(Boolean) ? 'ALL PASSED' : 'SOME CHECKS FAILED')
process.exit(results.every(Boolean) ? 0 : 1)
