import { Section } from './Section'
import { about } from '../lib/content'
import { Txt } from '../lib/text'

export function About() {
  return (
    <Section id="about" eyebrow="About" title="Career journey and technical interests">
      <div className="grid gap-12 md:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5 text-lg text-muted">
          {about.paragraphs.map((p, i) => (
            <p key={i}>
              <Txt>{p}</Txt>
            </p>
          ))}
        </div>
        <div>
          <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Technical interests</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {about.interests.map((x) => (
              <li key={x} className="chip text-fg">
                {x}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}
