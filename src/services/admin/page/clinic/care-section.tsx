'use client'

import type { Clinic } from '@/lib/clinic'
import { AdminSection, ImageField, NumberInput, RowsEditor, TextInput } from '@/services/admin/_components'

const newId = () => crypto.randomUUID().slice(0, 8)
const lines = (value: string) => value.split('\n')

/** 진료(서랍)와 비용. 첫 화면, 진료 안내, 예약이 모두 이 목록을 쓴다. */
export function CareSection({ clinic, onChange }: { clinic: Clinic; onChange(change: Partial<Clinic>): void }) {
  const { treatments, fees, feeText, cabinet } = clinic
  return (
    <>
      <AdminSection title="진료" description="걸리는 시간만큼 예약표를 비워요. 맨 앞은 처음 오시는 분의 진료로 두세요. 효과를 약속하는 말, 후기, 할인은 의료법에 걸려요.">
        <RowsEditor
          rows={treatments}
          noun="진료"
          blank={() => ({ id: newId(), name: '', summary: '', minutes: 30, herb: '', inside: '', image: cabinet.emptyImage, when: '', steps: [''], caution: '' })}
          onChange={(rows) => {
            // 없앤 진료의 이름표도 약장에서 뗀다.
            const ids = new Set(rows.map(({ id }) => id))
            const drawers = cabinet.drawers.filter(({ opens }) => ids.has(opens) || !treatments.some(({ id }) => id === opens))
            onChange({ treatments: rows, cabinet: { ...cabinet, drawers, open: drawers.some(({ opens }) => opens === cabinet.open) ? cabinet.open : (drawers[0]?.opens ?? '') } })
          }}
        >
          {(row, change) => (
            <>
              <TextInput label="진료 이름" value={row.name} onChange={(name) => change({ name })} />
              <NumberInput label="걸리는 시간" unit="분, 10분 단위" value={row.minutes} onChange={(minutes) => change({ minutes })} />
              <TextInput label="한 줄 설명" value={row.summary} onChange={(summary) => change({ summary })} />
              <TextInput label="어떤 때" multiline value={row.when} onChange={(when) => change({ when })} />
              <TextInput label="순서" multiline helperText="한 줄에 하나씩 적어 주세요." value={row.steps.join('\n')} onChange={(value) => change({ steps: lines(value) })} />
              <div className="sm:col-span-2"><TextInput label="부작용과 주의할 점" multiline value={row.caution} onChange={(caution) => change({ caution })} /></div>
              <TextInput label="서랍에 든 약재" value={row.herb} onChange={(herb) => change({ herb })} />
              <TextInput label="약재 설명" value={row.inside} helperText="무엇인지만 적어 주세요. 어디에 좋다는 말은 넣지 않아요." onChange={(inside) => change({ inside })} />
              <ImageField label="서랍 속 사진 (정사각형 1:1)" image={row.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="비용 안내" description="건강보험이 되지 않는 진료의 비용은 홈페이지에 알려야 해요.">
        <TextInput label="건강보험이 되는 진료" multiline value={feeText} onChange={(value) => onChange({ feeText: value })} />
        <RowsEditor rows={fees} noun="비용" blank={() => ({ name: '', price: '', note: '' })} onChange={(rows) => onChange({ fees: rows })}>
          {(row, change) => (
            <>
              <TextInput label="항목" value={row.name} onChange={(name) => change({ name })} />
              <TextInput label="비용" value={row.price} placeholder="50,000원" onChange={(price) => change({ price })} />
              <div className="sm:col-span-2"><TextInput label="덧붙일 말" value={row.note} onChange={(note) => change({ note })} /></div>
            </>
          )}
        </RowsEditor>
      </AdminSection>
    </>
  )
}
