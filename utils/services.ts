export const MVP_SERVICES = [
  'Market ready MVP delivered in 30-60 days.',
  'Built to scale as your business grows.',
  '14 days post launch support.',
  'Full ownership of your product.',
  'No hidden fees. 100% ownership of your product.',
]

export const FSD_SERVICES = [
  'Launch-ready product delivered within 12 weeks.',
  'Enterprise-grade architecture and premium features.',
  '30 days of dedicated post-launch support.',
  'Complete technical handover for your team.',
  'No hidden fees. 100% ownership of your code.',
]

export const CUSTOM_SERVICES = [
  'Custom development based on your requirements.',
  'Bug fixing, feature implementation, and integrations.',
  'Web, mobile, backend, and full-stack solutions.',
  'Flexible pricing depending on project scope.',
]

export type ServiceType = {
  title: string
  subtitle: string
  price: string
  offers: string[]
}

export const SERVICES: ServiceType[] = [
  {
    title: 'MVP Development',
    subtitle: 'For First Time Founders',
    price: '500$+',
    offers: MVP_SERVICES,
  },
  {
    title: 'Full-Scale Development',
    subtitle: 'For Funded Startups',
    price: '1000$+',
    offers: FSD_SERVICES,
  },
  {
    title: 'Custom Services',
    subtitle: 'Tailored solutions for your unique needs',
    price: '100$+',
    offers: CUSTOM_SERVICES,
  },
]
