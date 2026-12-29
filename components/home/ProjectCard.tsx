import LinkButton from '@/components/shared/LinkButton'
import { ProjectTypes } from '@/types/projects'
import { Check, Globe, Play } from 'lucide-react'
import Image from 'next/image'

export default function ProjectCard({ project }: { project: ProjectTypes }) {
  return (
    <article key={project._id} className='relative rounded-md'>
      <Image
        src={project.imageSrc}
        alt={project.imageAlt}
        width={1280}
        height={720}
        className='aspect-[1280/720] rotate-1 rounded-md'
        draggable='false'
        loading='eager'
        onError={(e) => {
          e.currentTarget.src = '/default-project.svg'
        }}
      />
      <div className='py-4'>
        <h2 className='gradient-txt line-clamp-2 text-lg font-semibold'>
          {project.title}
        </h2>
        <p className='text-foreground-lite line-clamp-2 text-sm'>
          {project.subTitle}
        </p>
        <ul className='mt-2 text-sm'>
          {project.achivements.length > 0 &&
            project.achivements.map((achievement: string, index: number) => (
              <li key={index} className='flex items-start gap-2'>
                <Check className='text-primary shrink-0' size={20} />
                <span className='text-foreground line-clamp-1'>
                  {achievement}
                </span>
              </li>
            ))}
        </ul>
        <div className='mt-4 flex items-center gap-1'>
          {project.links.length > 0 &&
            project.links.map(({ type, url }, idx: number) => {
              return (
                <LinkButton
                  key={idx}
                  title={type}
                  link={url}
                  icon={type === 'website' ? Globe : Play}
                  iconPosition='left'
                  v2
                />
              )
            })}
        </div>
      </div>
    </article>
  )
}
