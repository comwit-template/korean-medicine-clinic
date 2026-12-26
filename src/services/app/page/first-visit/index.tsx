'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import type { Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { bleed, container, pageTitle, Photo, Picture, sectionTitle } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

type Scene = Clinic['visit']['scenes'][number]

/** 문 앞에서 나갈 때까지. 넓은 화면에서는 글이 왼쪽에 멈춰 있고 사진이 지나간다. */
export default function FirstVisit() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { visit, guides, treatments } = clinic.view.data.clinic
  const [first] = treatments
  return (
    <div className="pt-10 pb-24 md:pt-20 md:pb-40">
      <div className={container}>
        <h1 className={pageTitle}>{visit.title}</h1>
        {visit.text ? <p className="mt-4 max-w-md text-body text-pretty text-soft-foreground">{visit.text}</p> : null}
      </div>
      <ol className="mt-10 border-t border-border md:mt-16">
        {visit.scenes.map((scene, index) => <Moment key={scene.name} scene={scene} eager={index === 0} />)}
      </ol>
      {guides.length ? (
        <section className={cn(container, 'mt-20 grid gap-8 md:mt-36 lg:grid-cols-[1fr_2fr] lg:gap-16')}>
          <h2 className={sectionTitle}>오시기 전에</h2>
          <dl className="border-t border-border">
            {guides.map(({ title, text }) => (
              <div key={title} className="grid gap-x-8 gap-y-2 border-b border-border py-6 md:grid-cols-[2fr_3fr] md:py-7">
                <dt className="font-serif text-title-md">{title}</dt>
                <dd className="text-body text-pretty text-soft-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
      <div className={cn(container, 'mt-14 md:mt-20')}>
        <Button asChild className="h-13 px-8 text-body font-medium"><Link href={`/reserve?treatment=${first.id}`}>초진 예약 가능 시간 보기</Link></Button>
      </div>
    </div>
  )
}

function Moment({ scene: { name, when, text, image, mobileImage }, eager }: { scene: Scene; eager: boolean }) {
  return (
    <li className="border-b border-border">
      <div className={cn(container, 'grid gap-x-16 md:grid-cols-[1fr_2fr] md:py-10')}>
        <div className="order-last py-6 md:order-first md:py-0 lg:sticky lg:top-28 lg:self-start">
          <p className="text-label text-muted-foreground tabular-nums">{when}</p>
          <h2 className="mt-2 font-serif text-[1.75rem] leading-tight md:text-[2.25rem]">{name}</h2>
          <p className="mt-3 max-w-sm text-body text-pretty text-soft-foreground">{text}</p>
        </div>
        {mobileImage ? (
          <Picture image={image} mobileImage={mobileImage} alt={name} eager={eager} className={cn(bleed, 'aspect-[4/5] md:aspect-[3/2]')} />
        ) : (
          <Photo image={image} alt={name} eager={eager} sizes="(min-width: 768px) 64vw, 100vw" className={cn(bleed, 'aspect-[3/2]')} />
        )}
      </div>
    </li>
  )
}
