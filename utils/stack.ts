export type Tech = {
  name: string
  /** Exact Simple Icons slug: https://simpleicons.org */
  slug: string
}

export type MarqueeRowProps = {
  items: readonly Tech[]
  reverse?: boolean
}

// languages
export const STACK_ROW_ONE: readonly Tech[] = [
  { name: 'TypeScript', slug: 'typescript' },
  { name: 'React', slug: 'react' },
  { name: 'Next.js', slug: 'nextdotjs' },
  { name: 'Node.js', slug: 'nodedotjs' },
  { name: 'Tailwind CSS', slug: 'tailwindcss' },
  { name: 'GraphQL', slug: 'graphql' },
  { name: 'MongoDB', slug: 'mongodb' },
  { name: 'Rust', slug: 'rust' },
  { name: 'Bash', slug: 'gnubash' },
  { name: 'Kotlin', slug: 'kotlin' },
]

// techs
export const STACT_ROW_TWO: readonly Tech[] = [
  { name: 'Neovim', slug: 'neovim' },
  { name: 'Git', slug: 'git' },
  { name: 'Docker', slug: 'docker' },
  { name: 'Nginx', slug: 'nginx' },
  { name: 'Linux', slug: 'linux' },
  { name: 'GitHub Actions', slug: 'githubactions' },
  { name: 'Cloudflare', slug: 'cloudflare' },
  { name: 'PM2', slug: 'pm2' },
  { name: 'Jest', slug: 'jest' },
  { name: 'Uptime Kuma', slug: 'uptimekuma' },
  { name: 'npm', slug: 'npm' },
  { name: 'Postman', slug: 'postman' },
  { name: 'Google Tag Manager', slug: 'googletagmanager' },
  { name: 'Socket.io', slug: 'socketdotio' },
]
