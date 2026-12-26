'use client'

import Link from 'next/link'
import type { Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { Picture, sectionTitle, textLink } from '@/services/app/_components'

/** 휴대폰용 사진이 있는 장면을 크게 보여 주고, 앞의 세 순서를 옆에 잇는다. 넓은 화면에서도 사진을 자르지 않는다. */
export function VisitPreview({ visit: { title, text, scenes } }: { visit: Clinic['visit'] }) {
  const main = scenes.find(({ mobileImage }) => mobileImage) ?? scenes[0]
  return (
    <section className="mt-24 border-border md:mt-40 md:border-y">
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[2fr_1fr]">
        <Picture image={main.image} mobileImage={main.mobileImage ?? main.image} alt={main.name} className={cn('w-full md:aspect-[3/2]', main.mobileImage ? 'aspect-[4/5]' : 'aspect-[3/2]')} />
        <div className="flex flex-col border-border px-5 pt-10 sm:px-10 lg:border-l lg:py-12">
          <h2 className={sectionTitle}>{title}</h2>
          {text ? <p className="mt-2 text-body text-pretty text-soft-foreground">{text}</p> : null}
          <ol className="mt-8 border-t border-border lg:mt-auto">
            {scenes.slice(1, 4).map(({ name, when }) => (
              <li key={name} className="flex items-baseline justify-between gap-4 border-b border-border py-4">
                <span className="font-serif text-title-md">{name}</span>
                <span className="text-label text-muted-foreground tabular-nums">{when}</span>
              </li>
            ))}
          </ol>
          <Link href="/first-visit" className={cn(textLink, 'mt-4 self-start md:mb-10 lg:mb-0')}>첫 방문 절차 보기</Link>
        </div>
      </div>
    </section>
  )
}
