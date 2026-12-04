// Writes a plain "coming soon" page to dist/. The deploy workflow publishes this instead of the site while content still has
// placeholders (validate-content.mjs exits 2), so a half-written portfolio is never shown and the workflow does not fail.
// It carries no personal details, and robots.txt asks search engines not to index it.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist')
rmSync(dist, { recursive: true, force: true })
mkdirSync(dist, { recursive: true })

writeFileSync(
  join(dist, 'index.html'),
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>Coming soon</title>
    <style>
      :root { color-scheme: light dark; --bg: #fbfbfa; --fg: #0f172a; --muted: #475569; --accent: #0f766e; }
      @media (prefers-color-scheme: dark) { :root { --bg: #0a0f1a; --fg: #e5e7eb; --muted: #9ca3af; --accent: #2dd4bf; } }
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 1.5rem; background: var(--bg); color: var(--fg); font: 1.125rem/1.6 system-ui, -apple-system, 'Segoe UI', sans-serif; }
      main { max-width: 32rem; }
      h1 { margin: 0 0 0.5rem; font-size: clamp(2rem, 6vw, 3rem); letter-spacing: -0.02em; line-height: 1.1; }
      p { margin: 0.5rem 0; color: var(--muted); }
      a { color: var(--accent); }
    </style>
  </head>
  <body>
    <main>
      <h1>Coming soon</h1>
      <p>This portfolio is being prepared.</p>
      <p><a href="https://github.com/j50339343-byte">GitHub</a></p>
    </main>
  </body>
</html>
`,
)
writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
console.log('holding page written to dist/ (content still has placeholders)')
