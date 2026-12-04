import type { ReactNode } from 'react'

/** A value that still needs your content: "[like this]" or containing TODO. */
export const isPlaceholder = (s: string): boolean => /\[[^\]]+\]/.test(s) || /\bTODO\b/.test(s)

/** Renders text; placeholders get a dashed underline so they are easy to find. */
export function Txt({ children }: { children: string }): ReactNode {
  return isPlaceholder(children) ? <span className="ph">{children}</span> : children
}

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-dashed border-line px-2 py-0.5 font-mono text-[0.7rem] uppercase tracking-wide text-muted">
      {children}
    </span>
  )
}
