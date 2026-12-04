import { useState, type ReactNode } from 'react'
import { Check, Copy, Github, Linkedin, Mail } from './Icons'
import { Section } from './Section'
import { site } from '../lib/content'
import { isPlaceholder } from '../lib/text'

function Row({ icon, label, wide, children }: { icon: ReactNode; label: string; wide?: boolean; children: ReactNode }) {
  return (
    <li className={`flex items-center gap-4 ${wide ? "md:col-span-2" : ""} rounded-2xl border border-line bg-surface p-4 sm:p-5`}>
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">{label}</p>
        <div className="mt-0.5 min-w-0 break-words font-medium">{children}</div>
      </div>
    </li>
  )
}

export function Contact() {
  const { github, linkedin, email } = site.links
  const [copied, setCopied] = useState(false)

  async function copyEmail() {
    if (!email) return
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked: the visible address can still be selected by hand */
    }
  }

  const link = (href: string, text: string) =>
    isPlaceholder(href) ? (
      <span className="ph">{href}</span>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" className="underline decoration-line underline-offset-4 hover:decoration-accent">
        {text}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    )

  return (
    <Section id="contact" eyebrow="Contact" title="Let's talk">
      <ul className="grid gap-4 md:grid-cols-2">
        <Row icon={<Github />} label="GitHub" wide={!linkedin && !email}>
          {link(github, github.replace('https://', ''))}
        </Row>
        {linkedin && (
          <Row icon={<Linkedin />} label="LinkedIn">
            {link(linkedin, linkedin.replace('https://', ''))}
          </Row>
        )}
        {email && (
        <Row icon={<Mail />} label="Email" wide={!!linkedin}>
          {isPlaceholder(email) ? (
            <span className="ph">{email}</span>
          ) : (
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <a href={`mailto:${email}`} className="underline decoration-line underline-offset-4 hover:decoration-accent">
                {email}
              </a>
              <button type="button" onClick={copyEmail} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs font-semibold text-muted hover:border-accent hover:text-fg">
                {copied ? <Check width={14} height={14} /> : <Copy width={14} height={14} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <span role="status" className="sr-only">
                {copied ? 'Email address copied' : ''}
              </span>
            </span>
          )}
        </Row>
        )}
      </ul>
    </Section>
  )
}
