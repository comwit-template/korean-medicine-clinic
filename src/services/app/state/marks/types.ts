import type { Mark } from '@/lib/clinic'

export type MarksState = {
  /** 하루 위에 표시한 것 */
  marks: Mark[]
  /** 지금 가리키는 시각. 아직 누르지 않았으면 null */
  hour: number | null
}

export type MarksActions = {
  point(hour: number): void
  /** 가리키는 시각에 말을 넣거나 뺀다. 빈 글자면 시각만 남긴다. */
  toggle(word: string): void
  remove(mark: Mark): void
  clear(): void
}
