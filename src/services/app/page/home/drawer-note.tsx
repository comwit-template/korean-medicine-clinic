'use client'

import Link from 'next/link'
import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { DAY_NOTE, nearestTimes, TODAY, type Clinic, type Doctor } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { useVisits } from '@/services/app/_components'

const cell = 'px-5 sm:px-10 border-border md:px-8 md:not-first:border-l md:first:pl-10 lg:first:pl-14'

/** 약장 아래 한 줄. 열린 서랍에 든 약재와 진료를 적는다. */
export function DrawerNote({ clinic, doctors, open }: { clinic: Clinic; doctors: Doctor[]; open: string }) {
  const treatment = clinic.treatments.find(({ id }) => id === open)
  return (
    <div id="drawer-note" aria-live="polite" className="scroll-mb-20 border-y border-border bg-card md:min-h-28">
      {open === TODAY || !treatment ? (
        <TodayNote clinic={clinic} doctors={doctors} />
      ) : (
        <div key={open} className="grid h-full animate-in items-center md:min-h-28 gap-y-3 py-4 duration-500 fade-in md:grid-cols-[1fr_auto] xl:grid-cols-[1fr_1fr_auto]">
          <div className={cell}>
            <div className="flex items-baseline gap-3">
              <h2 className="font-serif text-[1.75rem] leading-tight md:text-[2rem]">{treatment.name}</h2>
              <span className="text-body tabular-nums">{treatment.minutes}분</span>
              <Link href="/fees" className="ml-auto text-label underline underline-offset-4">비용 안내</Link>
            </div>
            <p className="mt-1 text-body-sm text-pretty">{treatment.summary}</p>
          </div>
          <p className={cn(cell, 'order-last text-label text-pretty text-muted-foreground md:hidden xl:order-none xl:block')}><span className="font-medium text-foreground">{treatment.herb}</span> {treatment.inside}</p>
          <p className={cn(cell, 'flex gap-2')}>
            <Button asChild variant="outline" className="h-12 flex-1 px-3 md:flex-none md:px-5"><Link href={`/treatments#${treatment.id}`}>진료 안내</Link></Button>
            <Button asChild className="h-12 flex-1 px-3 md:flex-none md:px-5"><Link href={`/reserve?treatment=${treatment.id}`}>예약 가능 시간 보기</Link></Button>
          </p>
        </div>
      )}
    </div>
  )
}

/** 처음 오시는 분이 오늘 받을 수 있는 시각. 오늘이 어려우면 가장 가까운 날을 보여 준다. */
function TodayNote({ clinic, doctors }: { clinic: Clinic; doctors: Doctor[] }) {
  const { calendar, failed } = useVisits()
  const [first] = clinic.treatments
  const next = calendar ? nearestTimes(clinic, doctors, calendar, first) : null
  if (!calendar && !failed) return <div className="grid h-full items-center px-5 py-8 sm:px-10 lg:px-14"><Skeleton className="h-10 w-full max-w-xl" /></div>
  if (!next)
    return (
      <p className="grid h-full items-center px-5 py-8 text-body sm:px-10 lg:px-14">
        <span>{failed ?? '현재 예약 가능한 시간이 없습니다.'} 문의 <a href={`tel:${clinic.contact.phone}`} className="tabular-nums underline underline-offset-4">{clinic.contact.phone}</a></span>
      </p>
    )
  return (
    <div className="h-full animate-in py-5 duration-500 fade-in md:grid md:grid-cols-[auto_1fr_auto] md:items-center md:min-h-28 md:py-3 xl:grid-cols-[minmax(10rem,3fr)_9fr_auto]">
      <h2 className={cn(cell, 'font-serif text-[1.75rem] leading-tight whitespace-nowrap xl:text-[2rem]')}>{next.today ? '오늘' : dayLabel(next.day)}</h2>
      <div className={cn(cell, 'mt-1 md:mt-0')}>
        <p className="text-label text-muted-foreground">{next.today ? `${first.name} 기준 ${first.minutes}분` : `오늘 ${DAY_NOTE[next.todayState]} · ${first.name} ${first.minutes}분 기준 가장 빠른 날짜`}</p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          {next.times.slice(0, 6).map(({ start }) => (
            <li key={start}>
              <Link href={`/reserve?treatment=${first.id}&day=${next.day}&at=${clock(start)}`} aria-label={`${dayLabel(next.day)} ${clock(start)} 선택`} className="inline-flex min-h-11 items-center font-serif text-title-lg tabular-nums underline decoration-input decoration-1 underline-offset-[7px] hover:decoration-current md:min-h-8">{clock(start)}</Link>
            </li>
          ))}
        </ul>
      </div>
      <p className={cn(cell, 'mt-4 flex md:mt-0')}>
        <Button asChild variant="outline" className="h-12 flex-1 px-5"><Link href={`/reserve?treatment=${first.id}&day=${next.day}`}>다른 시간 보기</Link></Button>
      </p>
    </div>
  )
}
