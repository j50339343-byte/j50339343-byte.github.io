import { Section } from './Section'
import { experience } from '../lib/content'
import { Badge, Txt } from '../lib/text'

export function Experience() {
  return (
    <Section id="experience" eyebrow="Experience" title="Where I have worked">
      <ol className="relative ml-2 border-l border-line">
        {experience.map((x, i) => (
          <li key={i} className="relative pb-12 pl-8 last:pb-0">
            <span aria-hidden="true" className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-bg" />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="font-mono text-xs text-muted">
                <Txt>{x.period}</Txt>
              </p>
              {x.placeholder && <Badge>Placeholder</Badge>}
            </div>
            <h3 className="mt-2 text-xl font-semibold">
              <Txt>{x.title}</Txt>
            </h3>
            <p className="text-muted">
              <Txt>{x.employer}</Txt>
            </p>
            <p className="mt-3 max-w-2xl">
              <Txt>{x.summary}</Txt>
            </p>
            <ul className="mt-3 max-w-2xl space-y-2 text-muted">
              {x.bullets.map((b, j) => (
                <li key={j} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-muted" />
                  <span>
                    <Txt>{b}</Txt>
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Section>
  )
}
