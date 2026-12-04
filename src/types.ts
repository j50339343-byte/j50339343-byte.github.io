// The shapes of the files in content/. scripts/validate-content.mjs checks the same rules at build time.

export interface Site {
  name: string
  role: string
  tagline: string
  intro: string
  seo: { title: string; description: string }
  links: { github: string; linkedin?: string; email?: string }
}

export interface About {
  paragraphs: string[]
  interests: string[]
}

export interface SkillGroup {
  title: string
  items: string[]
}

export interface ExperienceItem {
  employer: string
  title: string
  period: string
  summary: string
  bullets: string[]
  placeholder?: boolean
}

export interface MediaImage {
  src: string
  width: number
  height: number
  alt: string
  caption?: string
  /** An optional heading shown above the figure. */
  title?: string
}

export interface ProjectLink {
  label: string
  href: string
}

export interface ProjectSection {
  heading: string
  paragraphs?: string[]
  bullets?: string[]
}

export interface Project {
  id: string
  title: string
  summary: string
  status: string
  /** A line under the title. */
  subtitle?: string
  /** Show the architecture diagram straight after the summary (for a case study). */
  architectureFirst?: boolean
  tags: string[]
  /** A short bullet list. Use this or `sections` (or both). */
  highlights?: string[]
  /** Titled sections for a longer write-up: overview, problem and solution, contributions, and so on. */
  sections?: ProjectSection[]
  links: ProjectLink[]
  media: { architecture?: MediaImage; screenshot?: MediaImage }
  placeholder: boolean
}
