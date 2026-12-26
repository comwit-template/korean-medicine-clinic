'use client'

import { clockLabel, dayLabel, type Day } from '@/lib/booking'
import { markLabel, type Doctor, type Mark, type Question, type Treatment } from '@/lib/clinic'
import { sampleSite } from '@/lib/site-mode'
import { DayStrip, pageTitle } from '@/services/app/_components'
import type { Person } from './person-step'

export function ConfirmStep({ visit, person, marks, questions }: { visit: { treatment: Treatment; doctor: Doctor; day: Day; start: number }; person: Person; marks: Mark[]; questions: Question[] }) {
  const { treatment, doctor, day, start } = visit
  const rows = [
    ['진료', `${treatment.name}, ${treatment.minutes}분`],
    ['담당', `${doctor.name} ${doctor.role}`],
    ['희망 일시', `${dayLabel(day)} ${clockLabel(start)}`],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ['사전 문진', marks.map(markLabel).join('\n') || '건너뜀'],
  ]
  return (
    <>
      <h1 className={pageTitle}>신청 내용 확인</h1>
      {sampleSite ? <p className="mt-3 text-body text-pretty">예약 체험용입니다. 한의원에 전송하지 않으며 실제 예약을 접수하거나 확정하지 않습니다.</p> : null}
      {marks.length ? <DayStrip marks={marks} className="mt-9" /> : null}
      <dl className="mt-8 border-t border-border">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-10 font-serif text-title-lg">예약 확정과 결제</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">{sampleSite ? '체험 중에는 확정 연락이나 결제가 없습니다.' : '한의원에서 일정을 확인한 후 전화나 문자로 예약 확정을 안내합니다. 안내 시 문진 내용은 포함하지 않습니다. 진료비는 진료 당일 한의원에서 결제합니다.'}</p>
      <h2 className="mt-8 font-serif text-title-lg">주의사항과 부작용</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">{treatment.caution}</p>
    </>
  )
}
