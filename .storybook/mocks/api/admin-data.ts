import { addDays, daysFrom, joinSlots, kstNow, weekday, workSpans, type Day, type Minute } from '../../../src/lib/booking'
import { weekRates, type BookingStatus, type Mark } from '../../../src/lib/clinic'
import { sampleData, sampleVisits } from '../../../src/lib/sample-clinic'
import type { AdminBooking } from '../../../src/services/admin/api/booking'
import type { AdminSheet } from '../../../src/services/admin/api/calendar'
import type { AdminClinicAPI } from '../../../src/services/admin/api/clinic'
import type { AdminDoctor } from '../../../src/services/admin/api/doctor'

type ClinicContent = Awaited<ReturnType<AdminClinicAPI['find']>>
type Block = { id: string; doctorId: string; day: Day; from: Minute; to: Minute; reason: string }

const NAMES = ['김서윤', '이도현', '박하린', '최은재', '정우진', '한지안', '오지안', '윤가온', '강다온', '임세아', '조하율', '서이든', '문채원', '배리안']
/** 손님이 표시한 하루. 견본의 고를 말에서 가져온다. */
const [MORNING, NOON, , NIGHT] = sampleData.clinic.day.words
const MARKS: Mark[][] = [[{ hour: 7, word: MORNING[0] }, { hour: 14, word: NOON[0] }, { hour: 3, word: NIGHT[0] }], [], [], [{ hour: 13, word: NOON[1] }], [], []]

/** 견본 예약 현황에 이름을 붙인 관리자 화면. 시각은 손님 화면과 같다. */
function make() {
  const now = kstNow()
  const doctors: AdminDoctor[] = sampleData.doctors.map(({ slug, ...doctor }) => ({ ...structuredClone(doctor), id: slug }))
  const { treatments, hours } = sampleData.clinic
  const bookings: AdminBooking[] = []
  doctors.forEach((doctor, index) => {
    for (const day of daysFrom(addDays(now.day, -10), addDays(now.day, 45)))
      for (const { start, minutes } of sampleVisits(hours, index, day, workSpans(hours, weekRates(doctor.week), day))) {
        const count = bookings.length
        const fits = treatments.filter((item) => doctor.treatmentIds.includes(item.id) && item.minutes <= minutes)
        const treatment = fits.at(count % 2 ? -1 : count % Math.max(1, fits.length))
        if (!treatment) continue
        const passed = day < now.day || (day === now.day && start + minutes < now.minute)
        const status: BookingStatus = passed ? 'done' : count % 4 === 0 ? 'requested' : 'confirmed'
        bookings.push({
          id: `b${count}`, code: `A${String(count % 90 + 10)}W-RMW${2 + (count % 8)}`, doctorId: doctor.id, doctorName: doctor.name, treatment: treatment.name,
          day, start, minutes: treatment.minutes, name: NAMES[count % NAMES.length], phone: '010-0000-0000', marks: MARKS[count % MARKS.length], marked: MARKS[count % MARKS.length].length > 0,
          answers: [{ label: '어떻게 연락드릴까요?', value: count % 3 ? '문자로 주세요' : '전화도 괜찮아요' }],
          status, note: '', createdLabel: `${addDays(day < now.day ? day : now.day, -1 - (weekday(day) % 3)).replaceAll('-', '. ')}. 14:2${count % 10}`,
        })
      }
  })
  const clinic: ClinicContent = structuredClone({ clinic: sampleData.clinic, questions: sampleData.questions })
  return { now, doctors, blocks: [] as Block[], bookings, clinic }
}

/** 이야기마다 새로 만드는 관리자 자료. 화면에서 고치면 여기 남는다. */
export let data = make()
export const resetData = () => {
  data = make()
}

export function sheetOf(doctor: AdminDoctor, day: Day): AdminSheet {
  const { hours, booking } = data.clinic.clinic
  const visits = data.bookings
    .filter((item) => item.doctorId === doctor.id && item.day === day && item.status !== 'cancelled')
    .map(({ id, start, minutes, name, status, treatment }) => ({ id, from: start, to: start + minutes + booking.buffer, name, status, treatment }))
  const blocks = data.blocks.filter((item) => item.doctorId === doctor.id && item.day === day).map(({ id, from, to, reason }) => ({ id, from, to, reason }))
  const slots = [...visits, ...blocks].flatMap(({ from, to }) => Array.from({ length: (to - from) / 10 }, (_, index) => from + index * 10))
  return { day, windows: workSpans(hours, weekRates(doctor.week), day), busy: joinSlots(slots), visits, blocks }
}
