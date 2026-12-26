'use client'

import Link from 'next/link'
import type { Doctor } from '@/lib/clinic'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, Photo, sectionTitle } from '@/services/app/_components'

/** 휴대폰에서는 옆으로 넘기고 넓은 화면에서는 나란히 세운다. */
export function DoctorRow({ doctors }: { doctors: Doctor[] }) {
  if (!doctors.length) return null
  return (
    <section className="pt-24 md:pt-40">
      <h2 className={cn(container, sectionTitle)}>의료진</h2>
      <ul className={cn(container, 'no-scrollbar mt-8 flex snap-x scroll-px-5 gap-4 overflow-x-auto md:mt-12 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible')}>
        {doctors.map(({ id, slug, name, role, line, photo }) => (
          <li key={id} className="w-[74vw] shrink-0 snap-start md:w-auto">
            <Link href={`/doctors#${slug}`} className={cn('block', focusRing)}>
              {photo ? <Photo image={photo} alt={`${name} ${role}`} sizes="(min-width: 768px) 32vw, 74vw" className="aspect-[4/5] w-full" /> : null}
              <p className="mt-4 flex items-baseline gap-2.5"><span className="font-serif text-[1.625rem]">{name}</span><span className="text-label text-muted-foreground">{role}</span></p>
              <p className="mt-1 text-body text-pretty text-soft-foreground">{line}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
