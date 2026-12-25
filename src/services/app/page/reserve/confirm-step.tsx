'use client'

import { clockLabel, dayLabel, type Day } from '@/lib/booking'
import { markLabel, type Doctor, type Mark, type Question, type Treatment } from '@/lib/clinic'
import { sampleSite } from '@/lib/site-mode'
import { DayStrip, pageTitle } from '@/services/app/_components'
import type { Person } from './person-step'

export function ConfirmStep({ visit, person, marks, questions }: { visit: { treatment: Treatment; doctor: Doctor; day: Day; start: number }; person: Person; marks: Mark[]; questions: Question[] }) {
  const { treatment, doctor, day, start } = visit
  const rows = [
    ['진료', `${treatment.name}, ${treatment.minutes}분쯤`],
    ['담당', `${doctor.name} ${doctor.role}`],
    ['시각', `${dayLabel(day)} ${clockLabel(start)}`],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ['표시한 하루', marks.map(markLabel).join('\n') || '비워 두었어요'],
  ]
  return (
    <>
      <h1 className={pageTitle}>이대로 신청할까요?</h1>
      {marks.length ? <DayStrip marks={marks} className="mt-9" /> : null}
      <dl className="mt-8 border-t border-border">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-10 font-serif text-title-lg">신청한 다음에는</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">한의원에서 확인하고 전화나 문자로 확정을 알려 드려요. 연락에는 표시한 하루를 넣지 않아요. 비용은 진료를 본 날 내요.</p>
      <h2 className="mt-8 font-serif text-title-lg">미리 알아 두세요</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">{treatment.caution}</p>
      {sampleSite ? <p className="mt-8 border-t border-border pt-4 text-label text-muted-foreground">연결하기 전이라 신청해도 한의원에 접수되지 않아요.</p> : null}
    </>
  )
}
