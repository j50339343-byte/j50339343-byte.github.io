import { site } from '../lib/content'
import { Txt } from '../lib/text'

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          &copy; {new Date().getFullYear()} <Txt>{site.name}</Txt>
        </p>
        <p>Built with React, Vite and Tailwind CSS.</p>
      </div>
    </footer>
  )
}
