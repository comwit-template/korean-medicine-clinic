'use client'

import Link from 'next/link'
import { clockLabel, dayLabel, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { nextVisits, type Clinic, type Doctor } from '@/lib/clinic'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, HoursTable, sectionTitle, textLink, useVisits } from '@/services/app/_components'

/** 첫 번째 진료(처음 오시는 분)를 받을 수 있는 가까운 세 날과 진료 시간 */
export function NearDays({ clinic, doctors }: { clinic: Clinic; doctors: Doctor[] }) {
  const { calendar, failed } = useVisits()
  const [first] = clinic.treatments
  const next = calendar ? nextVisits(clinic, doctors, calendar, first) : null
  return (
    <section className={cn(container, 'pt-14 md:pt-20')}>
      <h2 className={sectionTitle}>예약 가능한 날짜</h2>
      <p className="mt-3 text-body text-soft-foreground">처음 오시는 분 기준 · {first.name} {first.minutes}분</p>
      {failed || next?.length === 0 ? (
        <p className="mt-6 text-body text-pretty">{failed ?? '현재 예약 가능한 날짜가 없습니다.'} 문의 <a href={`tel:${clinic.contact.phone}`} className="tabular-nums underline underline-offset-4">{clinic.contact.phone}</a></p>
      ) : (
        <ul className="mt-8 grid border border-border md:mt-12 md:grid-cols-3">
          {(next ?? [null, null, null]).map((item, index) => (
            <li key={item?.day ?? index} className="border-border max-md:not-first:border-t md:not-first:border-l">
              {item ? (
                <Link
                  href={`/reserve?treatment=${first.id}&day=${item.day}`}
                  aria-label={`${dayLabel(item.day)} ${clockLabel(item.time.start)}부터 예약 가능`}
                  className={cn('flex items-baseline justify-between gap-4 bg-card px-5 py-5 transition-colors hover:bg-paper md:block md:px-8 md:py-9', focusRing)}
                >
                  <span className="font-serif text-[2.5rem] leading-none tabular-nums md:block md:text-[4.5rem]">{shortDay(item.day)}</span>
                  <span className="text-right text-body md:mt-7 md:flex md:justify-between">
                    <span className="mr-3 md:mr-0">{WEEKDAYS[weekday(item.day)]}요일</span>
                    <span className="tabular-nums">{clockLabel(item.time.start)}부터</span>
                  </span>
                </Link>
              ) : (
                <div aria-hidden="true" className="px-5 py-5 md:px-8 md:py-9"><Skeleton className="h-10 w-full md:h-30" /></div>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-16 grid gap-10 md:mt-24 md:grid-cols-2 md:gap-16">
        <div>
          <h2 className={sectionTitle}>진료 시간</h2>
          <p className="mt-5 text-body text-pretty">{clinic.location.address}</p>
          <Link href="/location" className={textLink}>오시는 길</Link>
        </div>
        <HoursTable hours={clinic.hours} />
      </div>
    </section>
  )
}
