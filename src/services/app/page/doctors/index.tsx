'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { clock, WEEKDAYS, weekday, workSpans, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { weekRates, type Clinic, type Doctor } from '@/lib/clinic'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, nameplate, pageTitle, DoctorPhoto, sectionTitle } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

export default function Doctors() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  // 홈에서 이동할 때 진료실 목록이 그려진 뒤 해당 사진과 예약 버튼을 함께 보여 준다.
  useEffect(() => {
    if (!location.hash) return
    const frame = requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView())
    return () => cancelAnimationFrame(frame)
  }, [])
  if (!clinic.view.data) return null
  const { clinic: info, doctors } = clinic.view.data
  const profiles = sampleSite ? doctors : doctors.filter((doctor) => doctor.photo || doctor.line || doctor.intro || doctor.career.length || doctor.role)
  return (
    <div className="pt-10 pb-24 md:pt-20 md:pb-40">
      <h1 className={cn(container, pageTitle)}>{profiles.length ? '의료진' : '진료 시간표'}</h1>
      {profiles.length ? <div className="mt-8 border-t border-border md:mt-14">
        {profiles.map((doctor, index) => (
          <section key={doctor.id} id={doctor.slug} className="scroll-mt-13 border-b border-border md:scroll-mt-25 lg:scroll-mt-18">
            <div className={cn('grid', sampleSite
              ? [container, 'grid-cols-[5rem_1fr] items-start gap-4 py-6 sm:grid-cols-[10rem_1fr] md:grid-cols-[15rem_1fr] md:gap-12 md:py-10']
              : ['mx-auto max-w-[1440px]', doctor.photo && 'md:grid-cols-2'])}>
              <DoctorPhoto doctor={doctor} eager={index === 0} sizes={sampleSite ? '(min-width: 768px) 240px, 160px' : '(min-width: 768px) 50vw, 100vw'} className={cn('aspect-[4/5] w-full', !sampleSite && 'md:border-r md:border-border')} />
              <div className={cn('flex flex-col', !sampleSite && 'px-5 pt-7 pb-12 sm:px-10 md:py-14 lg:px-16 lg:py-20')}>
                {doctor.role ? <p className="text-label text-muted-foreground">{doctor.role}</p> : null}
                <h2 className="mt-1 font-serif text-[2.25rem] leading-tight tracking-[-0.02em] lg:text-[3.25rem]">{doctor.name}</h2>
                {doctor.line ? <p className="mt-5 font-serif text-title-lg text-pretty">{doctor.line}</p> : null}
                {doctor.intro ? <p className="mt-3 max-w-md text-body text-pretty text-soft-foreground">{doctor.intro}</p> : null}
                {doctor.career.length ? (
                  <ul className="mt-8 border-t border-border text-label text-soft-foreground">
                    {doctor.career.map((line) => <li key={line} className="border-b border-border py-3">{line}</li>)}
                  </ul>
                ) : null}
                <ul aria-label="보는 진료" className={cn('flex flex-wrap gap-2.5', sampleSite ? 'mt-4 md:mt-8' : 'mt-8 md:mt-auto md:pt-10')}>
                  {info.treatments.filter(({ id }) => doctor.treatmentIds.includes(id)).map(({ id, name }) => <li key={id} className={cn(nameplate, 'px-4 py-3 text-label')}>{name}</li>)}
                </ul>
                <Button asChild className={cn('h-13 self-start px-8 text-body font-medium', sampleSite ? 'mt-5 md:mt-8' : 'mt-8')}><Link href={`/reserve?doctor=${doctor.slug}`}>{doctor.name} 예약</Link></Button>
              </div>
            </div>
          </section>
        ))}
      </div> : null}
      <Timetable showTitle={!!profiles.length} clinic={info} doctors={doctors} />
    </div>
  )
}

/** 의료진마다의 한 주. 점심시간과 한의원이 쉬는 요일은 이미 뺀 시간이다. */
function Timetable({ clinic, doctors, showTitle }: { clinic: Clinic; doctors: Doctor[]; showTitle: boolean }) {
  // 2028-01-03 은 월요일이다. 공휴일을 빼고 요일의 시간만 보려고 정해 둔 한 주를 쓴다.
  const week: Day[] = Array.from({ length: 6 }, (_, index) => `2028-01-0${index + 3}`)
  const hours = { ...clinic.hours, closures: [] }
  return (
    <section className={cn(container, showTitle && 'pt-20 md:pt-32')}>
      {showTitle ? <h2 className={sectionTitle}>진료 시간표</h2> : null}
      <div className="-mx-5 mt-6 no-scrollbar overflow-x-auto px-5 sm:-mx-10 sm:px-10 md:mt-8 lg:mx-0 lg:px-0">
        <table className="w-full min-w-[47rem] border-t border-border text-body tabular-nums">
          <thead>
            <tr className="border-b border-border text-label text-muted-foreground">
              <th scope="col" className="sticky left-0 z-raised w-24 bg-background py-3 text-left font-normal">담당</th>
              {week.map((day) => <th key={day} scope="col" className="py-3 text-left font-normal">{WEEKDAYS[weekday(day)]}</th>)}
            </tr>
          </thead>
          <tbody>
            {doctors.map((doctor) => (
              <tr key={doctor.id} className="border-b border-border align-top">
                <th scope="row" className="sticky left-0 z-raised bg-background py-4 text-left font-serif text-title-md font-normal"><Link className="underline underline-offset-4" href={`/reserve?doctor=${doctor.slug}`}>{doctor.name}</Link></th>
                {week.map((day) => {
                  const spans = workSpans(hours, weekRates(doctor.week), day)
                  return (
                    <td key={day} className="py-4 text-label leading-6 text-soft-foreground">
                      {spans.length ? spans.map(([from, to]) => <span key={from} className="block whitespace-nowrap">{clock(from)}–{clock(to)}</span>) : <span className="text-subtle-foreground">–</span>}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
