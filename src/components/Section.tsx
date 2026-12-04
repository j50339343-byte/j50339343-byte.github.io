import type { ReactNode } from 'react'

interface Props {
  id: string
  eyebrow: string
  title: string
  children: ReactNode
}

/** A page section: a labelled landmark with an eyebrow, a heading and a reveal-on-scroll body. */
export function Section({ id, eyebrow, title, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto w-full max-w-5xl px-5 py-20 sm:px-8 md:py-28">
      <div className="reveal">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{eyebrow}</p>
        <h2 id={`${id}-title`} className="mt-3 text-3xl font-semibold sm:text-4xl">
          {title}
        </h2>
      </div>
      <div className="reveal mt-10 md:mt-12">{children}</div>
    </section>
  )
}
