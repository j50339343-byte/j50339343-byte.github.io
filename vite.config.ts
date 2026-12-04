import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The page title and description come from content/site.json, so there is one place to edit them.
const site = JSON.parse(readFileSync(new URL('./content/site.json', import.meta.url), 'utf-8')) as {
  name: string
  seo: { title: string; description: string }
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function siteMeta(): Plugin {
  return {
    name: 'site-meta',
    // 'pre' so Vite's own %ENV% replacement does not warn about these names
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html
          .replaceAll('%SITE_TITLE%', esc(site.seo.title))
          .replaceAll('%SITE_DESCRIPTION%', esc(site.seo.description))
          .replaceAll('%SITE_NAME%', esc(site.name)),
    },
  }
}

// VITE_BASE is '/' for a user site (<username>.github.io). For a project site it must be '/<repo-name>/'.
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), tailwindcss(), siteMeta()],
  build: { target: 'es2022' },
})
