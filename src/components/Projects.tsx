import { useRef, useState } from 'react'
import { ProjectCard } from './ProjectCard'
import { ProjectDialog } from './ProjectDialog'
import { Section } from './Section'
import { projects } from '../lib/content'
import type { Project } from '../types'

export function Projects() {
  const [open, setOpen] = useState<Project | null>(null)
  const trigger = useRef<HTMLElement | null>(null)

  return (
    <Section id="projects" eyebrow="Featured projects" title="Things I have built">
      <ul className="grid gap-6 md:grid-cols-2">
        {projects.map((p, i) => (
          <li key={p.id} className={`flex ${i === 0 ? 'md:col-span-2' : ''}`}>
            <div className="flex flex-1">
              <ProjectCard
                project={p}
                featured={i === 0}
                onOpen={(proj, el) => {
                  trigger.current = el
                  setOpen(proj)
                }}
              />
            </div>
          </li>
        ))}
      </ul>
      <ProjectDialog
        project={open}
        onClose={() => {
          setOpen(null)
          // the browser restores focus itself; this is a fallback for browsers that do not
          trigger.current?.focus({ preventScroll: true })
        }}
      />
    </Section>
  )
}
