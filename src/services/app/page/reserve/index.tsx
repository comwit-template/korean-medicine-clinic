'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { phoneSchema, readAnswers, type ClinicView } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { container, useVisits } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useClinic } from '@/services/app/state/clinic'
import { useMarks } from '@/services/app/state/marks'
import { ConfirmStep } from './confirm-step'
import { MarksStep } from './marks-step'
import { NextBar } from './next-bar'
import { emptyPerson, PersonStep, type Person, type PersonErrors } from './person-step'
import { Steps } from './steps'
import { Summary } from './summary'
import { TimeStep } from './time-step'
import { TreatmentStep } from './treatment-step'
import { STEPS, useDraft } from './use-draft'

export default function Reserve() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  return clinic.view.data ? <ReserveSteps view={clinic.view.data as ClinicView} /> : null
}

/** 진료 → 담당과 시각 → 하루 → 예약자 → 확인. 고른 것은 주소에, 예약자 정보와 표시한 하루는 이 창에만 둔다. */
function ReserveSteps({ view }: { view: ClinicView }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const { marks, actions } = useMarks((state) => ({ marks: state.marks, actions: state.actions }))
  const router = useRouter()
  const { calendar, failed } = useVisits()
  const draft = useDraft(view, calendar)
  const [person, setPerson] = useState<Person>(emptyPerson)
  const [errors, setErrors] = useState<PersonErrors>({})
  const [marksAgreed, setMarksAgreed] = useState(false)
  const [marksError, setMarksError] = useState<string>()
  const { treatment, day, time, step, go } = draft

  function checkPerson(): boolean {
    const phone = phoneSchema.safeParse(person.phone)
    const read = readAnswers(view.questions, person.answers)
    const found: PersonErrors = {
      name: person.name.trim() ? undefined : '이름을 적어 주세요.',
      phone: phone.success ? undefined : '전화번호를 확인해 주세요.',
      answers: 'error' in read ? read.error : undefined,
      agreed: person.agreed ? undefined : '신청하려면 개인정보 수집·이용에 동의해 주세요.',
    }
    setErrors(found)
    const first = (['name', 'phone', 'answers', 'agreed'] as const).find((key) => found[key])
    if (first) document.getElementById(`person-${first}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return !first
  }

  /** 표시한 것이 있으면 동의를 받아야 다음으로 간다. */
  function checkMarks(): boolean {
    const good = !marks.length || marksAgreed
    setMarksError(good ? undefined : '민감정보 수집·이용에 동의하거나 표시를 지워 주세요.')
    if (!good) document.getElementById('marks-agreed')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return good
  }

  function skipMarks() {
    actions.clear()
    setMarksAgreed(false)
    setMarksError(undefined)
    go({ step: 'person' }, 'push')
  }

  async function next() {
    if (step === 'marks' && !checkMarks()) return
    if (step === 'person' && !checkPerson()) return
    if (step !== 'confirm') return go({ step: STEPS[STEPS.indexOf(step) + 1] }, 'push')
    if (!treatment || !day || !time) return
    // 새로 고치면 적은 것과 표시만 비므로 그 단계로 돌려보낸다.
    if (marks.length && !marksAgreed) return go({ step: 'marks' }, 'push')
    if (!person.agreed || !checkPerson()) return go({ step: 'person' }, 'push')
    const sent = await booking.actions.request({
      ...person, doctorId: time.doctor.id, treatmentId: treatment.id, day, start: time.start, minutes: treatment.minutes, agreed: true, marks, sensitiveAgreed: marksAgreed,
    })
    if (!sent) return
    actions.clear()
    router.push('/booking')
  }

  const bar = { step, ready: step === 'treatment' ? treatment !== null : step === 'time' ? time !== null : true, busy: booking.busy, draft, onNext: next }
  return (
    <div className={cn(container, 'pt-3 pb-36 md:pt-8 lg:pb-28')}>
      <Steps draft={draft} />
      <div className={cn('mt-6 grid gap-10 md:mt-9 lg:gap-16', step !== 'treatment' && 'lg:grid-cols-[1fr_18rem]')}>
        <div className="min-w-0">
          {failed ? <p role="alert" className="mb-5 text-body text-destructive">{failed}</p> : null}
          {step === 'treatment' ? <TreatmentStep clinic={view.clinic} draft={draft} /> : null}
          {step === 'time' ? <TimeStep draft={draft} /> : null}
          {step === 'marks' ? (
            <MarksStep
              day={view.clinic.day}
              marked={marks.length > 0}
              agreed={marksAgreed}
              error={marksError}
              onAgree={(on) => {
                setMarksError(undefined)
                setMarksAgreed(on)
              }}
              onSkip={skipMarks}
            />
          ) : null}
          {step === 'person' ? (
            <PersonStep
              person={person}
              questions={view.questions}
              errors={errors}
              onChange={(change) => {
                setErrors({})
                setPerson((now) => ({ ...now, ...change }))
              }}
            />
          ) : null}
          {step === 'confirm' && treatment && day && time ? (
            <ConfirmStep visit={{ treatment, doctor: time.doctor, day, start: time.start }} person={person} marks={marks} questions={view.questions} />
          ) : null}
        </div>
        {step === 'treatment' ? null : <Summary {...bar} />}
      </div>
      <NextBar {...bar} />
    </div>
  )
}
