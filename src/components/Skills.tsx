import { Section } from './Section'
import { skillGroups } from '../lib/content'
import { Txt } from '../lib/text'

export function Skills() {
  return (
    <Section id="skills" eyebrow="Technical skills" title="What I work with">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((g) => (
          <div key={g.title} className="rounded-2xl border border-line bg-surface p-6">
            <h3 className="text-lg font-semibold">{g.title}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {g.items.map((s) => (
                <li key={s} className="chip">
                  <Txt>{s}</Txt>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}
