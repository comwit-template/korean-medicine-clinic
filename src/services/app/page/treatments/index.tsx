'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import type { Doctor, Treatment } from '@/lib/clinic'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, nameplate, pageTitle, Photo } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

export default function Treatments() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { clinic: info, doctors } = clinic.view.data
  return (
    <div className="pb-24 md:pb-40">
      <div className={cn(container, 'pt-10 md:pt-20')}>
        <h1 className={pageTitle}>진료</h1>
        <p className="mt-4 max-w-md text-body text-pretty text-soft-foreground">첫 방문이거나 어떤 진료를 받을지 고민이라면 {info.treatments[0].name}({info.treatments[0].minutes}분)을 선택해 주세요.</p>
      </div>
      <nav aria-label="진료 고르기" className="mt-8 border-y border-border md:mt-14">
        <ul className={cn(container, 'no-scrollbar flex gap-3 overflow-x-auto py-4 md:py-6')}>
          {info.treatments.map(({ id, name }) => (
            <li key={id} className="shrink-0"><Link href={`#${id}`} className={cn(nameplate, 'flex h-12 items-center px-5 text-body', focusRing)}>{name}</Link></li>
          ))}
        </ul>
      </nav>
      {info.treatments.map((treatment) => (
        <Drawer key={treatment.id} treatment={treatment} doctors={doctors.filter(({ treatmentIds }) => treatmentIds.includes(treatment.id))} />
      ))}
      <div className={cn(container, 'pt-12')}>
        <Button asChild variant="outline" className="h-13 px-7 text-body"><Link href="/fees">진료비 안내</Link></Button>
      </div>
    </div>
  )
}

/** 서랍 하나. 왼쪽은 위에서 본 서랍 속, 오른쪽은 진료의 순서와 주의할 점. */
function Drawer({ treatment, doctors }: { treatment: Treatment; doctors: Doctor[] }) {
  const { id, name, summary, minutes, herb, inside, image, when, steps, caution } = treatment
  return (
    <section id={id} className="scroll-mt-13 border-b border-border md:scroll-mt-25 lg:scroll-mt-18">
      <div className="mx-auto grid max-w-[1440px] md:grid-cols-2">
        <figure className="md:border-r md:border-border">
          <Photo image={image} alt={`서랍에 든 ${herb}`} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-square w-full" />
          <figcaption className="px-5 py-4 text-label text-pretty text-muted-foreground sm:px-10 lg:pl-14"><span className="font-medium text-foreground">{herb}</span> {inside}</figcaption>
        </figure>
        <div className="flex flex-col px-5 pt-6 pb-12 sm:px-10 md:py-14 lg:px-16 lg:py-20">
          <h2 className="font-serif text-[2.25rem] leading-tight tracking-[-0.02em] lg:text-[3.25rem]">{name} <span className="text-title-md tabular-nums">{minutes}분</span></h2>
          <p className="mt-3 text-title-md font-normal text-pretty">{summary}</p>
          <p className="mt-3 max-w-md text-body text-pretty text-soft-foreground">{when}</p>
          <ol className="mt-8 border-t border-border">
            {steps.map((step) => <li key={step} className="border-b border-border py-3.5 text-body">{step}</li>)}
          </ol>
          <h3 className="mt-8 text-label font-medium">주의사항과 부작용</h3>
          <p className="mt-2 text-body-sm text-pretty text-soft-foreground">{caution}</p>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 md:mt-auto md:pt-10">
            <Button asChild className="h-13 px-8 text-body font-medium"><Link href={`/reserve?treatment=${id}`}>예약 가능 시간 보기</Link></Button>
            <p className="text-label text-muted-foreground">{doctors.length ? `${doctors.map((doctor) => doctor.name).join(' · ')}` : ''}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
