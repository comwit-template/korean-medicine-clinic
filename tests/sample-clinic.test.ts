import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/clinic'
import { addDays, dayOf, momentOf } from '@/lib/booking'
import { clinicSchema, DAY_HOURS, DAY_NOTE, doctorSchema, groupTimes, hourLabel, MARK_MAX, nearestTimes, nextVisits, partOf, placeOf, questionSchema, sortMarks, toggleMark, visitDays, visitTimes, type VisitPick } from '@/lib/clinic'
import { keptBookings, sampleBooking, sampleCalendar, sampleClinicApi, sampleData } from '@/lib/sample-clinic'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

const { clinic, doctors, questions } = sampleData
/** 한 해 동안 며칠 간격으로 여러 시각에 열어 본다. */
const openings = Array.from({ length: 53 }, (_, index) => new Date(Date.parse('2026-12-24T00:30:00Z') + index * 7.13 * 86_400_000))

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(clinicSchema.safeParse(clinic).error).toBeUndefined()
    for (const { slug, ...doctor } of doctors) expect(doctorSchema.safeParse(doctor).error, slug).toBeUndefined()
    for (const { id, ...question } of questions) expect(questionSchema.safeParse(question).error, id).toBeUndefined()
  })
  it('쓰는 사진이 모두 있다', () => {
    expect(sampleFiles().filter((file) => !existsSync(`public${file}`))).toEqual([])
  })
  it('진료마다 맡는 의사가 있고, 의사는 있는 진료만 맡는다', () => {
    const ids = clinic.treatments.map(({ id }) => id)
    for (const id of ids) expect(doctors.some(({ treatmentIds }) => treatmentIds.includes(id)), id).toBe(true)
    for (const { slug, treatmentIds } of doctors) expect(treatmentIds.filter((id) => !ids.includes(id)), slug).toEqual([])
  })
  it('의료광고에서 쓰면 안 되는 말이 없고, 진료마다 주의할 점이 있다', () => {
    const words = JSON.stringify([clinic, doctors])
    // 치료 후기, 전후 사진, 할인, 효과 보장, 최고·유일, 확인하지 않은 전문의 표시(의료법 제56조)
    expect(words.match(/후기|전후|할인|이벤트|무료|최고|최초|유일|1위|완치|특효|만족|보장|확실|부작용 없|통증 없|전문의/g)).toBeNull()
    for (const { name, caution } of clinic.treatments) expect(caution.length, name).toBeGreaterThan(20)
  })
  it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    for (const file of ['README.md', 'AGENTS.md'])
      expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
    expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
    const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
    expect(blanks).toBeGreaterThanOrEqual(5)
    expect(blanks).toBeLessThanOrEqual(8)
  })
})

describe('견본 예약 현황', () => {
  it('언제 열어도 두 주 안에 가능한 날과 마감인 날이 함께 있다', async () => {
    const { doctors: views } = await sampleClinicApi.find()
    for (const now of openings) {
      const states = visitDays(clinic, views, sampleCalendar(now)).slice(0, 14).map(({ state }) => state)
      expect(states.filter((state) => state === 'open').length, now.toISOString()).toBeGreaterThan(5)
      expect(states, now.toISOString()).toContain('full')
      expect(states, now.toISOString()).toContain('closed')
    }
  })
  it('같은 날은 언제 봐도 같은 모습이다', () => {
    const [early, late] = [sampleCalendar(new Date('2026-12-24T00:00:00Z')), sampleCalendar(new Date('2026-12-30T00:00:00Z'))]
    for (const [id, sheets] of Object.entries(late.doctors))
      for (const sheet of sheets.slice(0, 40)) expect(sheet).toEqual(early.doctors[id].find(({ day }) => day === sheet.day))
  })
})

describe('첫 화면과 예약 달력은 같은 날을 같은 말로 보여 준다', () => {
  it('무엇을 고르든 마감과 휴진은 첫 화면과 같고, 가능한 날에는 고를 시각이 반드시 있다', async () => {
    const { doctors: views } = await sampleClinicApi.find()
    const picks: VisitPick[] = [null, ...clinic.treatments].flatMap((treatment) => [null, ...views].map((doctor) => ({ treatment, doctor })))
    for (const now of openings.slice(0, 12)) {
      const calendar = sampleCalendar(now)
      const home = visitDays(clinic, views, calendar)
      for (const pick of picks) {
        const page = visitDays(clinic, views, calendar, pick)
        expect(page.map(({ day }) => day)).toEqual(home.map(({ day }) => day))
        page.forEach(({ day, state }, index) => {
          const seen = home[index].state
          if (seen !== 'open' || state !== 'away') expect(DAY_NOTE[state], day).toBe(DAY_NOTE[seen])
          expect(visitTimes(clinic, views, calendar, pick, day).length > 0, `${day} ${state}`).toBe(state === 'open')
        })
      }
    }
  })
  it('하루의 상태를 visitDays 로만 정한다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    expect(read('page/reserve/use-draft.ts')).toContain('visitDays(clinic, doctors, calendar')
    expect(read('page/home/near-days.tsx')).toContain('nextVisits(clinic, doctors, calendar')
    for (const file of ['page/home/near-days.tsx', 'page/reserve/use-draft.ts', '_components/visit-calendar.tsx', 'page/reserve/time-step.tsx'])
      expect(read(file), file).not.toMatch(/dayState|startsOn|'마감'|'휴진'/)
  })
})

describe('가장 가까운 날', () => {
  it('언제 열어도 처음 오시는 분의 세 날이 차례로 나오고, 예약에서 그대로 고를 수 있다', async () => {
    const { doctors: views } = await sampleClinicApi.find()
    const [first] = clinic.treatments
    for (const now of openings.flatMap((at) => [0, 6, 12].map((hours) => new Date(at.getTime() + hours * 3_600_000)))) {
      const calendar = sampleCalendar(now)
      const next = nextVisits(clinic, views, calendar, first)
      expect(next, now.toISOString()).toHaveLength(3)
      expect(next.map(({ day }) => day)).toEqual(next.map(({ day }) => day).toSorted())
      for (const { day, time } of next) expect(visitTimes(clinic, views, calendar, { treatment: first, doctor: null }, day)[0]).toEqual(time)
    }
  })
  it('시각을 빠뜨리거나 두 번 넣지 않고 오전, 오후, 저녁으로 묶는다', () => {
    const doctor = { ...doctors[0], id: 'a' }
    const groups = groupTimes([600, 710, 720, 1070, 1080, 1230].map((start) => ({ start, doctor })))
    expect(groups.map(({ name, times }) => [name, times.map(({ start }) => start)])).toEqual([['오전', [600, 710]], ['오후', [720, 1070]], ['저녁', [1080, 1230]]])
    expect(groupTimes([{ start: 1100, doctor }]).map(({ name }) => name)).toEqual(['저녁'])
  })
})

describe('빈 시각 서랍', () => {
  it('오늘 빈 시각이 없으면 가장 가까운 날을 주고, 있으면 오늘을 준다', async () => {
    const { doctors: views } = await sampleClinicApi.find()
    const [first] = clinic.treatments
    const seen = new Set<boolean>()
    for (const now of openings.flatMap((at) => [0, 6, 12].map((hours) => new Date(at.getTime() + hours * 3_600_000)))) {
      const calendar = sampleCalendar(now)
      const near = nearestTimes(clinic, views, calendar, first)!
      expect(near.today).toBe(near.todayState === 'open')
      expect(near.times.length).toBeGreaterThan(0)
      expect(near.day).toBe(nextVisits(clinic, views, calendar, first)[0].day)
      seen.add(near.today)
    }
    expect(seen.size).toBe(2)
  })
})

describe('약장', () => {
  const save = (change: Partial<typeof clinic.cabinet>) => clinicSchema.safeParse({ ...clinic, cabinet: { ...clinic.cabinet, ...change } }).success
  it('이름표가 없는 진료를 열거나 한 칸에 겹치거나 약장 밖에 있으면 저장하지 않는다', () => {
    const [one, two, ...rest] = clinic.cabinet.drawers
    expect(save({})).toBe(true)
    expect(save({ drawers: [{ ...one, opens: '없는 진료' }, two, ...rest] })).toBe(false)
    expect(save({ drawers: [{ ...one, wide: two.wide }, two, ...rest] })).toBe(false)
    expect(save({ drawers: [{ ...one, tall: { col: 9, row: 0 } }, two, ...rest] })).toBe(false)
    expect(save({ open: '없는 진료' })).toBe(false)
  })
  it('열린 서랍이 덮는 바로 아래 칸에는 이름표가 없다', () => {
    const { name, drawers } = clinic.cabinet
    for (const side of ['wide', 'tall'] as const) {
      const taken = new Set([name, ...drawers].map((place) => `${place[side].col}:${place[side].row}`))
      for (const drawer of drawers) expect(taken.has(`${drawer[side].col}:${drawer[side].row + 1}`), `${side} ${drawer.label}`).toBe(false)
    }
  })
})

describe('하루 위에 표시하기', () => {
  it('고를 말에 병 이름과 점수가 없다', () => {
    expect(clinic.day.words.flat().join(' ').match(/디스크|협착|관절염|위염|역류|불면증|우울|갱년기|중풍|당뇨|고혈압|장애|증후군|진단|점수|\d/g)).toBeNull()
  })
  it('하루는 아침 여섯 시에 시작해 새벽에 끝나고, 시각마다 고를 말이 있다', () => {
    expect(DAY_HOURS.map(placeOf)).toEqual(Array.from({ length: 24 }, (_, index) => index))
    expect([6, 11, 12, 17, 18, 23, 0, 5].map(partOf)).toEqual([0, 0, 1, 1, 2, 2, 3, 3])
    expect([0, 3, 7, 10, 12, 15, 19, 22].map(hourLabel)).toEqual(['밤 12시', '새벽 3시', '아침 7시', '오전 10시', '낮 12시', '오후 3시', '저녁 7시', '밤 10시'])
    for (const hour of DAY_HOURS) expect(clinic.day.words[partOf(hour)].length).toBeGreaterThan(0)
  })
  it('누르면 들어가고 다시 누르면 빠지며, 하루의 차례로 놓이고 한도를 넘지 않는다', () => {
    const night = { hour: 3, word: '자다가 깨요' }
    const morning = { hour: 7, word: '' }
    expect(toggleMark([night], morning)).toEqual([morning, night])
    expect(toggleMark([morning, night], night)).toEqual([morning])
    const full = sortMarks(Array.from({ length: MARK_MAX }, (_, hour) => ({ hour, word: '' })))
    expect(toggleMark(full, night)).toEqual(full)
    expect(toggleMark(full, full[0])).toHaveLength(MARK_MAX - 1)
  })
  it('주소와 브라우저 저장소에 표시를 넣지 않는다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    for (const file of ['state/marks/model.ts', 'state/marks/actions/mark.ts', '_components/day-marker.tsx', '_components/day-strip.tsx', 'page/home/day-section.tsx', 'page/reserve/marks-step.tsx'])
      expect(read(file), file).not.toMatch(/localStorage|sessionStorage|URLSearchParams|console\./)
    expect(read('page/home/day-section.tsx')).toContain('href="/reserve"')
  })
})

describe('견본 예약', () => {
  it('브라우저 저장이 막혀도 신청, 찾기, 취소가 이어지고 신청한 시각이 찬다', async () => {
    const { clinic: info, doctors: views, questions: asked } = await sampleClinicApi.find()
    const treatment = info.treatments.at(-1)!
    const times = async () => {
      const calendar = await sampleBooking.calendar()
      const { day } = visitDays(info, views, calendar, { treatment, doctor: null }).slice(1).find(({ state }) => state === 'open')!
      return { day, times: visitTimes(info, views, calendar, { treatment, doctor: null }, day) }
    }
    const before = await times()
    const [{ start, doctor }] = before.times
    const input = {
      doctorId: doctor.id, treatmentId: treatment.id, day: before.day, start, minutes: treatment.minutes, name: '김결', phone: '01000000000', marks: [],
      answers: Object.fromEntries(asked.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])), agreed: true as const, sensitiveAgreed: false,
    }
    const made = await sampleBooking.create(input)
    expect(made).toMatchObject({ doctorName: doctor.name, treatment: treatment.name, status: 'requested', phone: '010-0000-0000', minutes: treatment.minutes })
    await expect(sampleBooking.create(input)).rejects.toThrow('선택한 시간은 이미 마감')
    // 진료와 정리 시간이 끝나는 시각까지 그 의사의 칸이 찬다.
    const sheet = (await sampleBooking.calendar()).doctors[doctor.id].find(({ day }) => day === before.day)!
    const until = start + treatment.minutes + info.booking.buffer
    expect(dayOf(momentOf(before.day, until))).toBe(before.day)
    expect(sheet.busy.some(([from, to]) => from <= start && until <= to)).toBe(true)
    expect(await sampleBooking.find(made.code, '010-0000-0000')).toEqual(made)
    expect(await sampleBooking.cancel(made.code, made.phone)).toMatchObject({ status: 'cancelled' })
    await expect(sampleBooking.create(input)).resolves.toBeTruthy()
  })
  it('맡지 않는 진료, 바뀐 시간, 동의하지 않은 신청과 표시를 받지 않는다', async () => {
    const [doctor] = doctors
    const [treatment] = clinic.treatments
    const other = clinic.treatments.find(({ id }) => !doctor.treatmentIds.includes(id))!
    const input = {
      doctorId: doctor.slug, treatmentId: treatment.id, day: addDays('2026-12-24', 3), start: 600, minutes: treatment.minutes, name: '김결', phone: '01000000000', marks: [],
      answers: {}, agreed: true as const, sensitiveAgreed: false,
    }
    await expect(sampleBooking.create({ ...input, treatmentId: other.id, minutes: other.minutes })).rejects.toThrow('받지 않는 진료')
    await expect(sampleBooking.create({ ...input, minutes: 10 })).rejects.toThrow('진료 소요 시간이 바뀌었습니다')
    await expect(sampleBooking.create({ ...input, agreed: false as true })).rejects.toThrow('개인정보')
    await expect(sampleBooking.create({ ...input, marks: [{ hour: 3, word: '' }] })).rejects.toThrow('동의')
  })
  it('표시한 하루는 견본 어디에도 남지 않고, 표시했다는 것만 남는다', async () => {
    const { clinic: info, doctors: views } = await sampleClinicApi.find()
    const [treatment] = info.treatments
    const [{ day, time }] = nextVisits(info, views, await sampleBooking.calendar(), treatment)
    const word = info.day.words[partOf(3)][0]
    const made = await sampleBooking.create({
      doctorId: time.doctor.id, treatmentId: treatment.id, day, start: time.start, minutes: treatment.minutes, name: '김결', phone: '01000000000',
      marks: [{ hour: 3, word }], answers: {}, agreed: true, sensitiveAgreed: true,
    })
    expect(made).toMatchObject({ marks: [], marked: true })
    expect(await sampleBooking.find(made.code, made.phone)).toMatchObject({ marks: [], marked: true })
    expect(JSON.stringify(keptBookings())).not.toContain(word)
  })
  it('아무 데도 요청을 보내지 않는다', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    await sampleClinicApi.find()
    await sampleBooking.calendar()
    expect(fetch).not.toHaveBeenCalled()
  })
})
