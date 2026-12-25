import { MARK_MAX } from './schema'
import type { Booking, Clinic, Mark } from './types'

/** 하루 줄의 차례. 아침 여섯 시에 시작해 다음 날 새벽에 끝난다. */
export const DAY_HOURS = Array.from({ length: 24 }, (_, index) => (index + 6) % 24)
/** 고를 말을 묶는 네 때. `clinic.day.words` 와 차례가 같다. */
export const DAY_PARTS = ['아침', '낮', '저녁', '새벽'] as const

/** 하루 줄에서 몇 번째 칸인지 */
export const placeOf = (hour: number): number => (hour + 18) % 24
export const partOf = (hour: number): number => Math.floor(placeOf(hour) / 6)

/** 3 → 새벽 3시, 13 → 오후 1시, 0 → 밤 12시 */
export function hourLabel(hour: number): string {
  if (hour === 0) return '밤 12시'
  if (hour === 12) return '낮 12시'
  const name = hour < 6 ? '새벽' : hour < 9 ? '아침' : hour < 12 ? '오전' : hour < 18 ? '오후' : hour < 21 ? '저녁' : '밤'
  return `${name} ${hour > 12 ? hour - 12 : hour}시`
}

const same = (a: Mark, b: Mark) => a.hour === b.hour && a.word === b.word
export const isMarked = (marks: Mark[], mark: Mark): boolean => marks.some((other) => same(other, mark))
/** 하루의 차례대로 놓는다. 같은 시각은 고른 차례를 지킨다. */
export const sortMarks = (marks: Mark[]): Mark[] => [...marks].sort((a, b) => placeOf(a.hour) - placeOf(b.hour))
/** 누르면 넣고, 다시 누르면 뺀다. 가득 차면 그대로 둔다. */
export function toggleMark(marks: Mark[], mark: Mark): Mark[] {
  if (isMarked(marks, mark)) return marks.filter((other) => !same(other, mark))
  return marks.length < MARK_MAX ? sortMarks([...marks, mark]) : marks
}
export const markLabel = ({ hour, word }: Mark): string => (word ? `${hourLabel(hour)}, ${word}` : hourLabel(hour))

/**
 * 받은 표시에 우리가 고르라고 준 말만 있는지 본다. 화면이 보낸 글을 그대로 저장하지 않으려고 서버와 견본이 함께 쓴다.
 * 병 이름이나 진단으로 바꾸지 않고 고른 말 그대로 둔다.
 */
export function readMarks({ day }: Clinic, marks: Mark[]): { error: string } | { marks: Mark[] } {
  const known = marks.every(({ hour, word }) => !word || day.words[partOf(hour)].includes(word))
  if (!known) return { error: '고를 수 있는 말이 바뀌었어요. 하루 표시를 다시 골라 주세요.' }
  return { marks: sortMarks(marks.filter((mark, index) => marks.findIndex((other) => same(other, mark)) === index)) }
}

/**
 * 손님 화면으로 나가거나 브라우저에 남는 예약에서 표시한 하루를 비운다. 표시했다는 것만 알린다.
 * 예약번호를 아는 다른 사람이 열어도 내용이 보이지 않는다. 읽는 곳은 관리자뿐이다.
 */
export const sealMarks = (booking: Booking): Booking => ({ ...booking, marks: [], marked: booking.marked || booking.marks.length > 0 })
