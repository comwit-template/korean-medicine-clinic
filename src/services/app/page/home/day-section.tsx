'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import type { Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { container, DayMarker, pageTitle } from '@/services/app/_components'
import { useMarks } from '@/services/app/state/marks'

/** 표시한 하루는 예약의 하루 단계에 그대로 있다. */
export function DaySection({ day }: { day: Clinic['day'] }) {
  const count = useMarks((state) => ({ count: state.marks.length })).count
  return (
    <section id="day" className={cn(container, 'scroll-mt-16 pt-20 md:pt-32')}>
      <div className="grid gap-x-16 gap-y-4 lg:grid-cols-[2fr_1fr] lg:items-end">
        <h2 className={pageTitle}>{day.title}</h2>
        {day.text ? <p className="max-w-md text-body text-pretty text-soft-foreground lg:pb-3">{day.text}</p> : null}
      </div>
      <div className="mt-10 md:mt-16"><DayMarker day={day} /></div>
      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:gap-8">
        <Button asChild variant={count ? 'default' : 'outline'} className="h-13 px-7 text-body font-medium md:self-start">
          <Link href="/reserve">{count ? `표시 ${count}개 담아서 예약하기` : '표시하지 않고 예약하기'}</Link>
        </Button>
        <p className="text-label text-pretty text-muted-foreground">표시한 하루는 의료진만 봐요. 진료를 마치면 지워요.</p>
      </div>
    </section>
  )
}
