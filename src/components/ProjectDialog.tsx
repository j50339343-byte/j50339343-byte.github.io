import { useEffect, useRef } from 'react'
import { Close, External } from './Icons'
import { asset } from '../lib/content'
import { Badge, isPlaceholder, Txt } from '../lib/text'
import type { MediaImage, Project } from '../types'

interface Props {
  project: Project | null
  onClose: () => void
}

function Figure({ img }: { img: MediaImage }) {
  return (
    <div>
      {img.title && <h3 className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-muted">{img.title}</h3>}
    <figure className="overflow-hidden rounded-xl border border-line bg-white">
      <a href={asset(img.src)} target="_blank" rel="noopener noreferrer" aria-label={`Open the full-size image in a new tab: ${img.alt}`} className="block">
      <img
        src={asset(img.src)}
        width={img.width}
        height={img.height}
        alt={img.alt}
        loading="lazy"
        decoding="async"
        className="mx-auto h-auto max-h-[70vh] w-auto max-w-full cursor-zoom-in object-contain"
      />
      </a>
      {img.caption && (
        <figcaption className="border-t border-line bg-surface px-4 py-2 text-sm text-muted">
          {img.caption} <span className="whitespace-nowrap">Click the image to open it full size.</span>
        </figcaption>
      )}
    </figure>
    </div>
  )
}

/** A native <dialog>: the browser provides the focus trap, Esc-to-close and returning focus to the card that opened it. */
export function ProjectDialog({ project, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (project && !d.open) d.showModal()
    if (!project && d.open) d.close()
  }, [project])

  // Mouse convenience: a click on the backdrop lands on the dialog element itself and closes it.
  // Keyboard and screen-reader users have Esc and the Close button.
  useEffect(() => {
    const d = ref.current
    if (!d) return
    const onClick = (e: MouseEvent) => {
      if (e.target === d) d.close()
    }
    d.addEventListener('click', onClick)
    return () => d.removeEventListener('click', onClick)
  }, [])

  return (
    <dialog
      ref={ref}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      onClose={onClose}
    >
      {project && (
        <div>
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-bg/90 px-6 py-5 backdrop-blur">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-mono text-xs text-muted">
                  <Txt>{project.status}</Txt>
                </p>
                {project.placeholder && <Badge>Draft</Badge>}
              </div>
              <h2 id="project-dialog-title" className="mt-2 text-2xl font-semibold">
                {project.title}
              </h2>
              {project.subtitle && <p className="mt-1 font-medium text-accent">{project.subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Close project details"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface hover:border-accent"
            >
              <Close />
            </button>
          </div>

          <div className="space-y-8 px-6 py-8">
            <p className="text-lg text-muted">
              <Txt>{project.summary}</Txt>
            </p>

            {project.architectureFirst && project.media.architecture && <Figure img={project.media.architecture} />}

            {project.highlights && (
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Highlights</h3>
              <ul className="mt-4 space-y-3">
                {project.highlights.map((h) => (
                  <li key={h} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>
                      <Txt>{h}</Txt>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            )}

            {project.sections?.map((s) => (
              <div key={s.heading}>
                <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">{s.heading}</h3>
                {s.paragraphs?.map((t) => (
                  <p key={t} className="mt-3">
                    <Txt>{t}</Txt>
                  </p>
                ))}
                {s.bullets && (
                  <ul className="mt-3 space-y-3">
                    {s.bullets.map((b) => (
                      <li key={b} className="flex gap-3">
                        <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span>
                          <Txt>{b}</Txt>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            {!project.architectureFirst && project.media.architecture && <Figure img={project.media.architecture} />}
            {project.media.screenshot && <Figure img={project.media.screenshot} />}

            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Technology stack</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.tags.map((t) => (
                  <li key={t} className="chip">
                    {t}
                  </li>
                ))}
              </ul>
            </div>


            {project.links.length > 0 && (
              <ul className="flex flex-wrap gap-3">
                {project.links.map((l) => (
                  <li key={l.label}>
                    {isPlaceholder(l.href) ? (
                      <span className="btn btn-ghost cursor-default text-muted">
                        {l.label}: <span className="ph">link to be added</span>
                      </span>
                    ) : (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                        {l.label} <External width={16} height={16} />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}
