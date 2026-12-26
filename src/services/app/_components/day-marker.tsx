'use client'

import { ChevronLeftIcon, ChevronRightIcon, XIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { DAY_HOURS, hourLabel, isMarked, MARK_MAX, markLabel, partOf, placeOf, type Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { useMarks } from '@/services/app/state/marks'
import { DayStrip } from './day-strip'

/**
 * 하루 위에 표시하기. 줄에서 시각을 누르고 그때의 평소 말을 고른다. 시간만 남겨도 된다.
 * 고른 말로 병을 짐작하거나 점수를 매기지 않는다.
 */
export function DayMarker({ day }: { day: Clinic['day'] }) {
  const { marks, hour, actions } = useMarks((state) => ({ marks: state.marks, hour: state.hour, actions: state.actions }))
  const full = marks.length >= MARK_MAX
  const step = (by: number) => hour !== null && actions.point(DAY_HOURS[Math.min(23, Math.max(0, placeOf(hour) + by))])
  return (
    <div>
      <DayStrip marks={marks} hour={hour} onPoint={actions.point} />
      <div className="mt-8 grid gap-x-16 gap-y-8 md:mt-10 lg:grid-cols-[2fr_1fr]">
        <div>
          {hour === null ? (
            <p className="font-serif text-title-lg text-muted-foreground">불편한 시간대를 선택해 주세요.</p>
          ) : (
            <>
              <div className="flex items-center gap-1">
                <p aria-live="polite" className="min-w-34 font-serif text-[2rem] leading-none md:min-w-44 md:text-[2.5rem]">{hourLabel(hour)}</p>
                <Button type="button" variant="ghost" className="size-11 p-0" disabled={placeOf(hour) === 0} onClick={() => step(-1)} aria-label="한 시간 앞으로"><ChevronLeftIcon className="size-5" /></Button>
                <Button type="button" variant="ghost" className="size-11 p-0" disabled={placeOf(hour) === 23} onClick={() => step(1)} aria-label="한 시간 뒤로"><ChevronRightIcon className="size-5" /></Button>
              </div>
              <ul aria-label={`${hourLabel(hour)}에 불편한 것`} className="mt-5 grid grid-cols-2 border-t border-l border-border sm:grid-cols-3">
                {[...day.words[partOf(hour)], ''].map((word) => {
                  const on = isMarked(marks, { hour, word })
                  return (
                    <li key={word} className="border-r border-b border-border last:col-span-full">
                      <Button
                        type="button"
                        variant="plain"
                        size="none"
                        aria-pressed={on}
                        disabled={full && !on}
                        onClick={() => actions.toggle(word)}
                        className={cn('flex h-13 w-full items-center justify-between gap-2 px-4 text-left text-body whitespace-normal', on ? 'bg-paper font-medium' : 'hover:bg-secondary', !word && !on && 'text-muted-foreground')}
                      >
                        {word || '시간만 표시'}
                        <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-full', on ? 'bg-peel' : 'bg-transparent')} />
                      </Button>
                    </li>
                  )
                })}
              </ul>
              {full ? <p className="mt-3 text-label text-muted-foreground">최대 {MARK_MAX}개까지 표시할 수 있습니다.</p> : null}
            </>
          )}
        </div>
        {marks.length ? (
          <div>
            <h3 className="text-label font-medium">선택한 시간과 증상</h3>
            <ul className="mt-3 border-t border-border">
              {marks.map((mark) => (
                <li key={`${mark.hour}${mark.word}`} className="flex items-center justify-between border-b border-border text-body">
                  <Button type="button" variant="plain" size="none" onClick={() => actions.point(mark.hour)} className="min-h-12 flex-1 justify-start text-left whitespace-normal">
                    <span className="w-22 shrink-0 font-serif">{hourLabel(mark.hour)}</span>
                    <span>{mark.word || '시간만'}</span>
                  </Button>
                  <Button type="button" variant="ghost" className="-mr-3 size-11 p-0 text-muted-foreground" onClick={() => actions.remove(mark)} aria-label={`${markLabel(mark)} 빼기`}><XIcon className="size-4" /></Button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  )
}
