'use client'

import Link from 'next/link'
import type { Doctor } from '@/lib/clinic'
import { focusRing } from '@/lib/interaction'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, DoctorPhoto, sectionTitle } from '@/services/app/_components'

/** 견본에서는 작은 화면에도 세 진료실을 한 줄에 놓는다. */
export function DoctorRow({ doctors }: { doctors: Doctor[] }) {
  if (!doctors.length) return null
  return (
    <section className="pt-24 md:pt-40">
      <h2 className={cn(container, sectionTitle)}>의료진</h2>
      <ul className={cn(container, 'no-scrollbar mt-8 flex snap-x scroll-px-5 gap-4 overflow-x-auto md:mt-12 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible')}>
        {doctors.map((doctor) => (
          <li key={doctor.id} className={cn('shrink-0 snap-start md:w-auto', sampleSite ? 'w-[min(calc((100%-2rem)/3),10rem)]' : 'w-[min(40vw,10rem)]')}>
            <Link href={`/doctors#${doctor.slug}`} className={cn('block', focusRing)}>
              <DoctorPhoto doctor={doctor} sizes="(min-width: 768px) 32vw, 160px" className="aspect-[4/5] w-full" />
              <p className="mt-4 flex flex-wrap items-baseline gap-2.5"><span className="font-serif text-[1.625rem]">{doctor.name}</span>{doctor.role ? <span className="text-label text-muted-foreground">{doctor.role}</span> : null}</p>
              {doctor.line ? <p className="mt-1 text-body text-pretty text-soft-foreground">{doctor.line}</p> : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
