import siteJson from '../../content/site.json'
import aboutJson from '../../content/about.json'
import skillsJson from '../../content/skills.json'
import experienceJson from '../../content/experience.json'
import projectsJson from '../../content/projects.json'
import type { About, ExperienceItem, Project, Site, SkillGroup } from '../types'

// Everything shown on the page comes from content/*.json. Edit those files, not the components.
export const site: Site = siteJson
export const about: About = aboutJson
export const skillGroups: SkillGroup[] = skillsJson.groups
export const experience: ExperienceItem[] = experienceJson.items
export const projects: Project[] = projectsJson.items

// Paths in content/ are relative to the site root; this adds the deploy base ('/' or '/<repo>/').
export const asset = (path: string): string => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
