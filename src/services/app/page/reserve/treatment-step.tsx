'use client'

import { Button } from '@/lib/components/ui/button'
import type { Clinic } from '@/lib/clinic'
import { pageTitle, Photo } from '@/services/app/_components'
import { useMarks } from '@/services/app/state/marks'
import type { Draft } from './use-draft'

/** 서랍을 누르면 바로 다음으로 간다. 앞에서 표시한 하루가 있으면 함께 가고 있다고 알린다. */
export function TreatmentStep({ clinic, draft: { treatment: picked, go } }: { clinic: Clinic; draft: Draft }) {
  const count = useMarks((state) => ({ count: state.marks.length })).count
  return (
    <>
      <h1 className={pageTitle}>진료 선택</h1>
      <p className="mt-3 text-body text-pretty text-soft-foreground">첫 방문이거나 진료 선택이 어려우면 {clinic.treatments[0].name}({clinic.treatments[0].minutes}분)을 선택해 주세요.</p>
      {count ? <p className="mt-2 text-label text-muted-foreground">문진 단계에서 표시한 내용 {count}개를 확인할 수 있습니다.</p> : null}
      <ul className="mt-8 grid border-t border-border sm:grid-cols-2 sm:border-l md:mt-12 lg:grid-cols-3">
        {clinic.treatments.map((treatment) => (
          <li key={treatment.id} className="border-b border-border sm:border-r">
            <Button
              type="button"
              variant="plain"
              size="none"
              aria-pressed={picked?.id === treatment.id}
              onClick={() => go({ treatment: treatment.id, at: null, step: 'time' }, 'push')}
              className="flex h-full w-full items-center justify-start gap-4 py-4 text-left whitespace-normal hover:bg-paper sm:gap-0 sm:p-0"
            >
              <Photo image={treatment.image} alt="" sizes="(min-width: 640px) 200px, 96px" className="aspect-square w-22 shrink-0 sm:w-2/5" />
              <span className="min-w-0 flex-1 sm:p-6">
                <span className="block font-serif text-[1.375rem] leading-tight font-normal sm:text-[1.625rem]">{treatment.name}</span>
                <span className="mt-1.5 block text-label text-pretty text-soft-foreground">{treatment.summary}</span>
                <span className="mt-1.5 block text-label text-muted-foreground tabular-nums">{treatment.minutes}분</span>
              </span>
            </Button>
          </li>
        ))}
      </ul>
    </>
  )
}
