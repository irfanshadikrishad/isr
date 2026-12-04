export type ProcessStepTypes = {
  number: number
  title: string
  description: string
}

export const PROCESS_STEPS: ProcessStepTypes[] = [
  {
    number: 1,
    title: 'Discovery Call',
    description:
      "We start with a free discovery call to understand your goals, challenges, and vision. This ensures we're aligned from day one.",
  },
  {
    number: 2,
    title: 'Wireframe & Design',
    description:
      "I'll create wireframes and design mockups, so you can visualize your app before a single line of code is written. Your feedback shapes the final design.",
  },
  {
    number: 3,
    title: 'Build',
    description:
      "I handle all development, keeping you updated with weekly check-ins. You'll see progress every step of the way.",
  },
  {
    number: 4,
    title: 'QA & Launch',
    description:
      'Rigorous testing ensures your app is reliable and ready for users. Once approved, I handle the launch—getting your app live on the App Store and Google Play or Hosting it on VPS server.',
  },
  {
    number: 5,
    title: 'Ongoing Support',
    description:
      "Post-launch, I'm here for you. Enjoy included support, updates, and peace of mind. You own 100% of your code.",
  },
]
