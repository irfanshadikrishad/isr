/**
 * Available project link types
 */
export const PROJECT_LINK_TYPES = ['website', 'github', 'play-store'] as const
export type ProjectLinkType = (typeof PROJECT_LINK_TYPES)[number]

export interface ProjectLink {
  type: ProjectLinkType
  url: string
}

export interface ProjectTypes {
  _id: string
  title: string
  subTitle: string
  imageSrc: string
  imageAlt: string
  achivements: string[]
  links: ProjectLink[]
  createdAt: string
  updatedAt: string
  isActive: boolean
}

export type ProjectInput = {
  title: string
  subTitle: string
  imageSrc: string
  imageAlt: string
  achivements: string[]
  links: { type: ProjectLinkType; url: string }[]
  isActive: boolean
}

export type AdminProject = ProjectInput & { id: string }

export type ActionResult = { ok: true } | { ok: false; error: string }
