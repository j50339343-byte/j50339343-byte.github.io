import { Arrow } from './Icons'
import { site } from '../lib/content'
import { Txt } from '../lib/text'

export function Hero() {
  return (
    <div id="top" className="hero-glow">
      <section aria-labelledby="hero-title" className="mx-auto w-full max-w-5xl px-5 pb-20 pt-20 sm:px-8 md:pb-32 md:pt-32">
        <p className="reveal font-mono text-sm uppercase tracking-[0.18em] text-accent">
          <Txt>{site.role}</Txt>
        </p>
        <h1 id="hero-title" className="reveal mt-5 text-5xl font-semibold sm:text-6xl md:text-7xl">
          <Txt>{site.name}</Txt>
        </h1>
        <p className="reveal mt-6 max-w-2xl text-xl text-fg sm:text-2xl">
          <Txt>{site.tagline}</Txt>
        </p>
        <p className="reveal mt-5 max-w-2xl text-lg text-muted">
          <Txt>{site.intro}</Txt>
        </p>
        <div className="reveal mt-10 flex flex-wrap gap-3">
          <a href="#projects" className="btn btn-primary">
            View projects <Arrow width={18} height={18} />
          </a>
          <a href="#contact" className="btn btn-ghost">
            Get in touch
          </a>
        </div>
      </section>
    </div>
  )
}
