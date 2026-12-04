import { Arrow } from './Icons'
import { asset } from '../lib/content'
import { Badge, Txt } from '../lib/text'
import type { Project } from '../types'

interface Props {
  project: Project
  onOpen: (p: Project, trigger: HTMLElement) => void
  /** A wide card (image beside the text) with the full summary, for the lead project. */
  featured?: boolean
}

/**
 * The whole card is clickable, but the real control is the button inside the heading (an overlay via ::after),
 * so the heading stays a heading, the accessible name is the title, and keyboard users get one tab stop per card.
 */
export function ProjectCard({ project, onOpen, featured = false }: Props) {
  const thumb = project.media.screenshot ?? project.media.architecture
  const isShot = thumb === project.media.screenshot
  const shownTags = featured ? 6 : 4
  return (
    <article className={`group relative flex w-full flex-col ${featured ? 'md:flex-row' : ''} overflow-hidden rounded-2xl border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-xl hover:shadow-accent/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent motion-reduce:transform-none`}>
      {!thumb && (
        <div aria-hidden="true" className="flex aspect-[16/9] items-center justify-center overflow-hidden border-b border-line bg-accent-soft px-6">
          <span className="truncate font-mono text-2xl font-semibold tracking-tight text-accent">{project.tags[0]}</span>
        </div>
      )}
      {thumb && (
        <div className={`aspect-[16/9] overflow-hidden border-b border-line ${isShot ? 'bg-bg' : 'bg-white'} ${featured ? 'md:aspect-auto md:w-[44%] md:shrink-0 md:border-b-0 md:border-r' : ''}`}>
          <img
            src={asset(thumb.src)}
            width={thumb.width}
            height={thumb.height}
            alt=""
            loading="lazy"
            decoding="async"
            className={`h-full w-full transition duration-500 group-hover:scale-[1.02] motion-reduce:transform-none ${isShot ? 'object-cover object-top' : 'object-contain p-3'}`}
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-mono text-xs text-muted">
            <Txt>{project.status}</Txt>
          </p>
          {project.placeholder && <Badge>Draft</Badge>}
        </div>
        <h3 className="mt-3 text-xl font-semibold">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={(e) => onOpen(project, e.currentTarget)}
            className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {project.title}
          </button>
        </h3>
        {project.subtitle && <p className="mt-1 text-sm font-medium text-accent">{project.subtitle}</p>}
        <p className={`mt-3 text-muted ${featured ? '' : 'line-clamp-4'}`}>
          <Txt>{project.summary}</Txt>
        </p>
        <ul aria-label="Technologies" className="mt-5 flex flex-wrap gap-2">
          {project.tags.slice(0, shownTags).map((t) => (
            <li key={t} className="chip">
              {t}
            </li>
          ))}
          {project.tags.length > shownTags && <li className="chip">+{project.tags.length - shownTags}</li>}
        </ul>
        <span aria-hidden="true" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent">
          View details <Arrow width={16} height={16} className="transition group-hover:translate-x-1 motion-reduce:transform-none" />
        </span>
      </div>
    </article>
  )
}
