'use client'

import { useRef } from 'react'
import { DAY_HOURS, DAY_PARTS, hourLabel, placeOf, type Mark } from '@/lib/clinic'
import { cn } from '@/lib/utils'

/** 낮은 밝고 새벽은 어둡다. 오후 한 시가 가장 밝다. */
const tone = (hour: number) => `color-mix(in oklab, var(--canvas-raised) ${Math.round(50 + 50 * Math.cos(((hour - 13) / 12) * Math.PI))}%, var(--line-strong))`
const RULER = [6, 12, 18, 0]

/**
 * 하루를 스물네 칸의 가는 서랍으로 늘어놓은 줄. 표시한 때는 서랍이 열리듯 내려오며 귤껍질색이 된다.
 * onPoint 가 없으면 보기만 한다. 손가락으로는 누르거나 옆으로 밀고, 자판으로는 화살표로 옮긴다.
 */
export function DayStrip({ marks, hour = null, onPoint, className }: { marks: Mark[]; hour?: number | null; onPoint?(hour: number): void; className?: string }) {
  const down = useRef(false)
  const marked = new Set(marks.map((mark) => mark.hour))

  function point(event: React.PointerEvent<HTMLElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    const index = Math.floor(((event.clientX - left) / width) * 24)
    onPoint?.(DAY_HOURS[Math.min(23, Math.max(0, index))])
  }
  function key(event: React.KeyboardEvent) {
    const now = hour === null ? -1 : placeOf(hour)
    const next = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, Home: 0, End: 23 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    onPoint?.(DAY_HOURS[Math.min(23, Math.max(0, next))])
  }

  const cells = DAY_HOURS.map((at) => {
    const on = marked.has(at)
    return (
      <span key={at} className="relative border-foreground/15 not-first:border-l" style={{ backgroundColor: tone(at) }}>
        <span className={cn('absolute inset-x-0 top-0 bg-peel transition-[height] duration-300 ease-out', on ? 'h-[calc(100%+0.625rem)] shadow-[0_6px_8px_-4px_rgb(60_40_20/0.5)]' : 'h-0')} />
        {at === hour ? <span className="absolute -inset-x-px -inset-y-1.5 border-2 border-foreground" /> : null}
      </span>
    )
  })
  const strip = 'grid h-18 grid-cols-[repeat(24,1fr)] border border-foreground/25 md:h-24'
  return (
    <div className={className}>
      <div aria-hidden="true" className="mb-3 grid grid-cols-4 text-label text-muted-foreground">
        {DAY_PARTS.map((name) => <span key={name}>{name}</span>)}
      </div>
      {onPoint ? (
        <div
          role="slider"
          tabIndex={0}
          aria-label="불편한 때"
          aria-valuemin={0}
          aria-valuemax={23}
          aria-valuenow={hour === null ? 0 : placeOf(hour)}
          aria-valuetext={hour === null ? '아직 고르지 않음' : hourLabel(hour)}
          onKeyDown={key}
          onPointerDown={(event) => {
            down.current = true
            event.currentTarget.setPointerCapture(event.pointerId)
            point(event)
          }}
          onPointerMove={(event) => down.current && point(event)}
          onPointerUp={() => (down.current = false)}
          onPointerCancel={() => (down.current = false)}
          className={cn(strip, 'cursor-pointer touch-pan-y outline-none select-none focus-visible:ring-focus focus-visible:ring-ring focus-visible:ring-offset-8 focus-visible:ring-offset-background')}
        >
          {cells}
        </div>
      ) : (
        <div role="img" aria-label={marks.length ? `표시한 때 ${[...marked].map(hourLabel).join(', ')}` : '표시한 때가 없음'} className={strip}>{cells}</div>
      )}
      <div aria-hidden="true" className="mt-4 flex justify-between text-caption text-muted-foreground tabular-nums">
        {[...RULER, 6].map((at, index) => <span key={index} className="w-0 whitespace-nowrap first:text-left last:w-auto [&:not(:first-child):not(:last-child)]:-translate-x-4">{index === 4 ? '6시' : hourLabel(at)}</span>)}
      </div>
    </div>
  )
}
