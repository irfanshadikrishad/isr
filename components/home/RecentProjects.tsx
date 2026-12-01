import SectionTitle from '@/components/shared/SectionHeader'
import { connect_database } from '@/lib/database'
import Project from '@/models/Project'
import Image from 'next/image'
import { connection } from 'next/server'

export default async function RecentProjects() {
  await connection()
  await connect_database()
  const projects = await Project.find({})
    .sort({ createdAt: -1 })
    .limit(6)
    .lean()

  return (
    <section className='mx-auto w-full max-w-3xl px-4 py-15 md:px-0'>
      <SectionTitle
        title='Check out my recent works'
        subtitle='Building sustainable solutions'
      />
      <section className='grid grid-cols-3 gap-4 pt-4'>
        {projects.length > 0 &&
          projects.map((p) => {
            return (
              <article key={p.id} className='bg-secondary rounded-md'>
                <Image
                  src={p.imageSrc}
                  alt={p.imageAlt}
                  width={250}
                  height={250}
                />
                <div className='p-4'>
                  <h2 className='line-clamp-2'>{p.title}</h2>
                  <p className='text-foreground-lite line-clamp-2 text-sm'>
                    {p.subTitle}
                  </p>
                </div>
              </article>
            )
          })}
      </section>
    </section>
  )
}
