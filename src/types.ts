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
}

export interface ProjectLink {
  label: string
  href: string
}

export interface Project {
  id: string
  title: string
  summary: string
  status: string
  tags: string[]
  highlights: string[]
  links: ProjectLink[]
  media: { architecture?: MediaImage; screenshot?: MediaImage }
  placeholder: boolean
}
