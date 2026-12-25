'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { TODAY, type Cabinet, type Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { AdminSection, ImageField, PickChips, TextInput } from '@/services/admin/_components'

const SIDES = { wide: '넓은 화면', tall: '휴대폰' } as const
type Side = keyof typeof SIDES
const numbers = (value: string) => value.split(/[\s,]+/).filter(Boolean).map(Number)

/** 약장의 이름표. 붙일 것을 고르고 칸을 누르면 그 자리로 옮긴다. 금의 자리는 약장 사진을 바꿀 때만 고친다. */
export function CabinetSection({ clinic, onChange }: { clinic: Clinic; onChange(change: Partial<Cabinet>): void }) {
  const { cabinet, treatments, name } = clinic
  const [side, setSide] = useState<Side>('wide')
  const [picked, setPicked] = useState<string | null>(null)
  const { image, xs, ys } = cabinet[side]
  const choices = [...treatments.map(({ id, name: label }) => ({ id, label })), { id: TODAY, label: '오늘 빈 시간' }]
  const shown = cabinet.drawers.find(({ opens }) => opens === picked)
  const plates = [{ id: null as string | null, label: name, at: cabinet.name[side] }, ...cabinet.drawers.map(({ opens, label, ...place }) => ({ id: opens as string | null, label, at: place[side] }))]
  const taken = (which: Side) => new Set([cabinet.name, ...cabinet.drawers].map((place) => `${place[which].col}:${place[which].row}`))

  function move(col: number, row: number) {
    if (taken(side).has(`${col}:${row}`)) return
    if (picked === null) return onChange({ name: { ...cabinet.name, [side]: { col, row } } })
    onChange({ drawers: cabinet.drawers.map((drawer) => (drawer.opens === picked ? { ...drawer, [side]: { col, row } } : drawer)) })
  }
  /** 두 화면 모두에서 비어 있는 첫 칸에 이름표를 붙인다. */
  function add(id: string, label: string) {
    const free = (which: Side) => {
      const used = taken(which)
      for (let row = 0; row < cabinet[which].ys.length - 1; row += 1)
        for (let col = 0; col < cabinet[which].xs.length - 1; col += 1) if (!used.has(`${col}:${row}`)) return { col, row }
    }
    const [wide, tall] = [free('wide'), free('tall')]
    if (wide && tall) onChange({ drawers: [...cabinet.drawers, { label: label.slice(0, 10), opens: id, wide, tall }] })
    setPicked(id)
  }

  return (
    <AdminSection title="약장" description="이름표를 고르고 옮길 칸을 누르세요. 열린 서랍이 아래 칸을 덮으니 이름표를 위아래로 붙이지 않는 편이 좋아요.">
      <PickChips label="화면" options={Object.values(SIDES)} value={SIDES[side]} onChange={(label) => setSide(label === SIDES.wide ? 'wide' : 'tall')} />
      <div className={cn('relative border border-input bg-background', side === 'wide' ? 'aspect-video max-w-2xl' : 'aspect-[4/5] max-w-xs')}>
        {image ? <img src={image.url} alt="" className="absolute inset-0 size-full object-cover" /> : null}
        {ys.slice(1).flatMap((bottom, row) =>
          xs.slice(1).map((right, col) => {
            const plate = plates.find(({ at }) => at.col === col && at.row === row)
            return (
              <Button
                key={`${col}:${row}`}
                type="button"
                variant="plain"
                size="none"
                aria-label={plate ? `${plate.label} 이름표` : `${row + 1}번째 줄 ${col + 1}번째 칸`}
                aria-pressed={plate ? plate.id === picked : undefined}
                onClick={() => (plate ? setPicked(plate.id) : move(col, row))}
                style={{ left: `${xs[col]}%`, top: `${ys[row]}%`, width: `${right - xs[col]}%`, height: `${bottom - ys[row]}%` }}
                className="absolute border border-border/70 hover:bg-paper/60"
              >
                {plate ? <span className={cn('max-w-full truncate px-1.5 py-1 text-[0.6875rem]', plate.id === picked ? 'bg-primary text-primary-foreground' : 'bg-paper')}>{plate.label}</span> : null}
              </Button>
            )
          }),
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {choices.filter(({ id }) => !cabinet.drawers.some(({ opens }) => opens === id)).map(({ id, label }) => (
          <Button key={id} type="button" variant="outline" className="h-10 bg-card" onClick={() => add(id, label || '이름표')}>{label || '이름 없는 진료'} 이름표 붙이기</Button>
        ))}
      </div>
      {shown ? (
        <div className="grid items-end gap-4 sm:grid-cols-2">
          <TextInput label="이름표 글자" value={shown.label} onChange={(label) => onChange({ drawers: cabinet.drawers.map((drawer) => (drawer === shown ? { ...drawer, label } : drawer)) })} />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="h-11 bg-card" disabled={cabinet.open === shown.opens} onClick={() => onChange({ open: shown.opens })}>{cabinet.open === shown.opens ? '처음부터 열려 있어요' : '처음부터 열어 두기'}</Button>
            <Button type="button" variant="ghost" className="h-11" disabled={cabinet.open === shown.opens || cabinet.drawers.length < 2} onClick={() => onChange({ drawers: cabinet.drawers.filter((drawer) => drawer !== shown) })}>이름표 떼기</Button>
          </div>
        </div>
      ) : null}
      <div className="flex flex-wrap gap-8">
        <ImageField label="약장 사진, 넓은 화면 (가로 16:9)" image={cabinet.wide.image} removable onChange={(next) => onChange({ wide: { ...cabinet.wide, image: next } })} />
        <ImageField label="약장 사진, 휴대폰 (세로 4:5)" image={cabinet.tall.image} removable onChange={(next) => onChange({ tall: { ...cabinet.tall, image: next } })} />
      </div>
      <div key={side} className="grid gap-4 sm:grid-cols-2">
        <Lines label="세로 금의 자리 (%)" value={xs} onChange={(next) => onChange({ [side]: { ...cabinet[side], xs: next } })} />
        <Lines label="가로 금의 자리 (%)" value={ys} onChange={(next) => onChange({ [side]: { ...cabinet[side], ys: next } })} />
      </div>
      <div className="flex flex-wrap gap-8">
        <ImageField label="빈 시각 서랍 (정사각형 1:1)" image={cabinet.todayImage} onChange={(todayImage) => todayImage && onChange({ todayImage })} />
        <ImageField label="빈 서랍 (정사각형 1:1)" image={cabinet.emptyImage} onChange={(emptyImage) => emptyImage && onChange({ emptyImage })} />
      </div>
    </AdminSection>
  )
}

/** 쓰는 중에는 글자를 그대로 두고, 숫자로 읽히면 넘긴다. */
function Lines({ label, value, onChange }: { label: string; value: number[]; onChange(value: number[]): void }) {
  const [text, setText] = useState(value.join(', '))
  return (
    <TextInput
      label={label}
      value={text}
      helperText="약장 사진을 바꿨을 때만 고쳐요. 왼쪽(위) 끝부터 서랍 사이 금이 있는 자리를 차례로 적어요."
      onChange={(next) => {
        setText(next)
        const read = numbers(next)
        if (read.length > 1 && read.every(Number.isFinite)) onChange(read)
      }}
    />
  )
}
