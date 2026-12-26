'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import type { Clinic } from '@/lib/clinic'
import { sampleSite } from '@/lib/site-mode'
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
          <Link href="/reserve">{count ? `표시 ${count}개 유지하고 진료 선택` : '문진 없이 진료 선택'}</Link>
        </Button>
        <p className="text-label text-pretty text-muted-foreground">{sampleSite ? '선택한 증상과 시간대는 한의원에 전송하지 않습니다.' : '동의한 내용만 의료진이 확인하며, 진료 완료 또는 예약 취소 시 삭제합니다.'}</p>
      </div>
    </section>
  )
}
